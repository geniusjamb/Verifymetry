import { Injectable } from "@nestjs/common";
import { OrderStatus, Prisma } from "@prisma/client";
import { CUSTOMER_STATUS_COPY } from "@verifyme/shared";
import { PrismaService } from "../prisma/prisma.service";
import { CatalogueService } from "../catalogue/catalogue.service";
import { WalletService } from "../wallet/wallet.service";
import { Errors } from "../common/errors";
import { hashRequest } from "../common/crypto";
import { withTransactionRetry } from "../common/mysql";
import { assertTransition } from "./order-state";

const ALLOWED_PURPOSES = ["first_party_account_verification", "controlled_qa_test", "sandbox_self_test"];

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly catalogue: CatalogueService,
    private readonly wallet: WalletService,
  ) {}

  async create(userId: string, productId: string, input: Record<string, unknown>, idempotencyKey: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (user.status !== "active") throw Errors.restricted();
    if (!user.emailVerifiedAt) throw Errors.emailUnverified();

    const requestHash = hashRequest({ productId, input });
    const existing = await this.prisma.idempotencyRecord.findUnique({
      where: { scope_key: { scope: `orders:${userId}`, key: idempotencyKey } },
    });
    if (existing) {
      if (existing.requestHash !== requestHash) throw Errors.idempotencyConflict();
      return existing.responseRef;
    }

    this.validateInput(input);
    const { product, price } = await this.catalogue.assertPurchasable(productId);
    const amountMinor = price.priceMinor + price.feeMinor;
    const publicReference = await this.nextReference();

    const result = await withTransactionRetry(() => this.prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          publicReference,
          userId,
          productId: product.id,
          providerId: product.providerId,
          status: "queued",
          priceSnapshot: {
            price_minor: Number(price.priceMinor),
            fee_minor: Number(price.feeMinor),
            currency_code: product.currencyCode,
            pricing_version: price.version,
            policy_version: product.policyVersion,
          },
          inputPayload: input as Prisma.InputJsonValue,
          idempotencyKey,
          events: {
            create: {
              fromStatus: "created",
              toStatus: "queued",
              source: "customer",
              reasonCode: "accepted",
            },
          },
        },
      });
      await this.wallet.reserve({ userId, orderId: order.id, amountMinor, tx });
      await tx.outboxEvent.create({
        data: {
          aggregateType: "order",
          aggregateId: order.id,
          eventType: "order.queued",
          payload: { orderId: order.id, adapterKey: product.provider.adapterKey },
        },
      });
      const response = {
        order_id: order.id,
        reference: order.publicReference,
        status: order.status,
        amount_minor: Number(amountMinor),
        currency_code: product.currencyCode,
        created_at: order.createdAt.toISOString(),
      };
      await tx.idempotencyRecord.create({
        data: {
          scope: `orders:${userId}`,
          key: idempotencyKey,
          requestHash,
          responseRef: response,
          status: "completed",
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });
      return response;
    }));
    return result;
  }

  async list(userId: string) {
    const orders = await this.prisma.order.findMany({
      where: { userId },
      include: { product: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return orders.map((o) => this.summary(o));
  }

  async get(orderId: string, userId: string, isStaff: boolean) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { product: true, events: { orderBy: { createdAt: "asc" } } },
    });
    if (!order || (!isStaff && order.userId !== userId)) throw Errors.notFound();
    return {
      ...this.summary(order),
      timeline: order.events.map((e) => ({
        from: e.fromStatus,
        to: e.toStatus,
        source: e.source,
        reason: e.reasonCode,
        at: e.createdAt.toISOString(),
        customer_message: CUSTOMER_STATUS_COPY[e.toStatus],
      })),
    };
  }

  async requestCancel(orderId: string, userId: string) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order || order.userId !== userId) throw Errors.notFound();
    if (!["queued", "submitted", "processing"].includes(order.status)) throw Errors.notCancellable();
    if (order.status === "queued") {
      await this.transition(order.id, "cancelled", "customer", "customer_cancel");
      await this.prisma.$transaction(async (tx) => {
        await this.wallet.releaseReservation(order.id, tx);
      });
      await this.transition(order.id, "closed", "system", "cancelled_before_submit");
      return { status: "cancelled" };
    }
    await this.transition(order.id, "cancellation_requested", "customer", "customer_cancel");
    return { status: "cancellation_requested" };
  }

  async transition(
    orderId: string,
    to: OrderStatus,
    source: string,
    reasonCode: string,
    tx?: Prisma.TransactionClient,
  ) {
    const run = async (client: Prisma.TransactionClient | PrismaService) => {
      const order = await client.order.findUniqueOrThrow({ where: { id: orderId } });
      assertTransition(order.status, to);
      await client.order.update({ where: { id: orderId }, data: { status: to } });
      await client.orderEvent.create({
        data: { orderId, fromStatus: order.status, toStatus: to, source, reasonCode },
      });
    };
    if (tx) await run(tx);
    else await this.prisma.$transaction((inner) => run(inner));
  }

  async adminList(status?: OrderStatus) {
    return this.prisma.order.findMany({
      where: status ? { status } : {},
      include: { product: true, user: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  }

  private validateInput(input: Record<string, unknown>) {
    const purpose = input.purpose;
    if (typeof purpose !== "string" || !ALLOWED_PURPOSES.includes(purpose)) {
      throw Errors.validation("Unsupported purpose value.", [
        { field: "input.purpose", message: "Purpose is not permitted." },
      ]);
    }
    const allowed = new Set(["purpose", "recipient_reference", "notes"]);
    const unknown = Object.keys(input).filter((k) => !allowed.has(k));
    if (unknown.length) {
      throw Errors.validation("Unknown fields are not allowed.", unknown.map((field) => ({ field, message: "Unexpected field." })));
    }
  }

  private summary(order: {
    id: string;
    publicReference: string;
    status: OrderStatus;
    createdAt: Date;
    priceSnapshot: Prisma.JsonValue;
    product: { name: string };
  }) {
    const snapshot = order.priceSnapshot as { price_minor: number; fee_minor: number; currency_code: string };
    return {
      order_id: order.id,
      reference: order.publicReference,
      status: order.status,
      product_name: order.product.name,
      amount_minor: snapshot.price_minor + snapshot.fee_minor,
      currency_code: snapshot.currency_code,
      customer_message: CUSTOMER_STATUS_COPY[order.status],
      created_at: order.createdAt.toISOString(),
    };
  }

  private async nextReference() {
    const count = await this.prisma.order.count();
    return `VM-${new Date().getUTCFullYear()}-${String(count + 1).padStart(8, "0")}`;
  }
}
