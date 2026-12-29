import { Injectable } from "@nestjs/common";
import { randomUUID } from "crypto";
import { PrismaService } from "../prisma/prisma.service";
import { WalletService } from "../wallet/wallet.service";
import { Errors } from "../common/errors";
import { hashRequest } from "../common/crypto";
import { PaymentAdapter, SandboxPaymentAdapter } from "./payment-adapter";

const MIN_TOPUP = 10000n;
const MAX_TOPUP = 500000000n;

@Injectable()
export class PaymentsService {
  private readonly adapter: PaymentAdapter;

  constructor(
    private readonly prisma: PrismaService,
    private readonly wallet: WalletService,
  ) {
    this.adapter = new SandboxPaymentAdapter(process.env.PAYMENT_WEBHOOK_SECRET || "dev-payment-webhook-secret");
  }

  async createIntent(userId: string, amountMinor: number, idempotencyKey: string) {
    if (amountMinor < Number(MIN_TOPUP) || amountMinor > Number(MAX_TOPUP)) {
      throw Errors.validation("Top-up amount is outside configured limits.", [
        { field: "amount_minor", message: "Amount must be between ₦100 and ₦5,000,000." },
      ]);
    }
    const requestHash = hashRequest({ amountMinor });
    const existing = await this.prisma.idempotencyRecord.findUnique({
      where: { scope_key: { scope: `payments:${userId}`, key: idempotencyKey } },
    });
    if (existing) {
      if (existing.requestHash !== requestHash) throw Errors.idempotencyConflict();
      return existing.responseRef;
    }
    const intent = await this.prisma.paymentIntent.create({
      data: {
        userId,
        provider: this.adapter.provider,
        amountMinor: BigInt(amountMinor),
        currencyCode: "NGN",
        status: "pending",
        idempotencyKey,
      },
    });
    const session = await this.adapter.createPaymentIntent({
      amountMinor: BigInt(amountMinor),
      currency: "NGN",
      customerReference: intent.id,
      callbackUrl: `${process.env.API_URL}/api/v1/webhooks/payments/${this.adapter.provider}`,
      metadata: { intentId: intent.id },
    });
    const updated = await this.prisma.paymentIntent.update({
      where: { id: intent.id },
      data: { providerReference: session.providerReference, checkoutUrl: session.checkoutUrl },
    });
    const response = {
      id: updated.id,
      status: updated.status,
      amount_minor: Number(updated.amountMinor),
      currency_code: updated.currencyCode,
      checkout_url: updated.checkoutUrl,
      provider: updated.provider,
    };
    await this.prisma.idempotencyRecord.create({
      data: {
        scope: `payments:${userId}`,
        key: idempotencyKey,
        requestHash,
        responseRef: response,
        status: "completed",
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });
    return response;
  }

  async getIntent(id: string, userId: string, isStaff: boolean) {
    const intent = await this.prisma.paymentIntent.findUnique({ where: { id } });
    if (!intent || (!isStaff && intent.userId !== userId)) throw Errors.notFound();
    return {
      id: intent.id,
      status: intent.status,
      amount_minor: Number(intent.amountMinor),
      currency_code: intent.currencyCode,
      provider: intent.provider,
    };
  }

  async handleWebhook(headers: Record<string, string | string[] | undefined>, rawBody: string) {
    const valid = this.adapter.verifyWebhook(headers, rawBody);
    if (!valid) throw Errors.forbidden("Invalid webhook signature.");
    const event = this.adapter.normaliseWebhook(rawBody);
    const stored = await this.prisma.paymentEvent.upsert({
      where: { provider_providerEventId: { provider: event.provider, providerEventId: event.eventId } },
      create: {
        provider: event.provider,
        providerEventId: event.eventId,
        signatureValid: true,
        payloadRef: "minimised",
      },
      update: {},
    });
    if (stored.processedAt) return { duplicate: true };
    const intent = await this.prisma.paymentIntent.findUnique({
      where: { providerReference: event.providerReference },
    });
    if (!intent) return { unmatched: true };
    if (event.status === "succeeded") {
      if (event.amountMinor !== intent.amountMinor || event.currencyCode !== intent.currencyCode) {
        throw Errors.validation("Payment amount or currency mismatch.");
      }
      if (intent.status === "succeeded") {
        await this.prisma.paymentEvent.update({
          where: { id: stored.id },
          data: { processedAt: new Date() },
        });
        return { duplicate: true };
      }
      await this.prisma.$transaction(async (tx) => {
        await this.wallet.creditTopUp(
          intent.userId,
          intent.amountMinor,
          `payment:${intent.id}`,
          `PAY-${intent.id.slice(0, 8)}`,
          tx,
        );
        await tx.paymentIntent.update({
          where: { id: intent.id },
          data: { status: "succeeded" },
        });
        await tx.paymentEvent.update({
          where: { id: stored.id },
          data: { processedAt: new Date() },
        });
      });
    } else if (event.status === "failed") {
      await this.prisma.$transaction(async (tx) => {
        if (intent.status !== "succeeded") {
          await tx.paymentIntent.update({
            where: { id: intent.id },
            data: { status: "failed" },
          });
        }
        await tx.paymentEvent.update({
          where: { id: stored.id },
          data: { processedAt: new Date() },
        });
      });
    } else {
      await this.prisma.paymentEvent.update({
        where: { id: stored.id },
        data: { processedAt: new Date() },
      });
    }
    return { processed: true };
  }

  async completeSandbox(intentId: string, userId: string) {
    if (process.env.NODE_ENV === "production") throw Errors.forbidden();
    const intent = await this.prisma.paymentIntent.findUnique({ where: { id: intentId } });
    if (!intent || intent.userId !== userId) throw Errors.notFound();
    const raw = JSON.stringify({
      event_id: randomUUID(),
      provider_reference: intent.providerReference,
      status: "succeeded",
      amount_minor: Number(intent.amountMinor),
      currency_code: intent.currencyCode,
    });
    return this.handleWebhook({ "x-sandbox-signature": process.env.PAYMENT_WEBHOOK_SECRET || "dev-payment-webhook-secret" }, raw);
  }
}
