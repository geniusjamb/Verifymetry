import { Injectable } from "@nestjs/common";
import { OrderStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { WalletService } from "../wallet/wallet.service";
import { OrdersService } from "../orders/orders.service";
import { Errors } from "../common/errors";
import { AuditService } from "../audit/audit.service";

const AUTO_REFUND_STATES: OrderStatus[] = ["cancelled", "failed", "expired"];

@Injectable()
export class RefundsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly wallet: WalletService,
    private readonly orders: OrdersService,
    private readonly audit: AuditService,
  ) {}

  eligible(status: OrderStatus) {
    return AUTO_REFUND_STATES.includes(status);
  }

  async request(orderId: string, actorId: string, reasonCode: string, approvedBy?: string) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw Errors.notFound();
    const snapshot = order.priceSnapshot as { price_minor: number; fee_minor: number };
    const amount = BigInt(snapshot.price_minor + snapshot.fee_minor);
    const refund = await this.prisma.refund.create({
      data: {
        orderId,
        amountMinor: amount,
        reasonCode,
        status: this.eligible(order.status) ? "approved" : "pending",
        approvedBy: this.eligible(order.status) ? "system" : approvedBy,
        calculationBasis: { version: 1, amount_minor: Number(amount), rule: "full_eligible" },
      },
    });
    if (refund.status === "approved") {
      await this.wallet.refundOrder(order.userId, order.id, amount, refund.id);
      await this.prisma.refund.update({ where: { id: refund.id }, data: { status: "posted" } });
      if (order.status !== "refund_pending" && order.status !== "refunded") {
        if (["cancelled", "failed", "expired"].includes(order.status)) {
          await this.orders.transition(order.id, "refund_pending", "system", "auto_refund");
        }
      }
      await this.orders.transition(order.id, "refunded", "system", "wallet_credited");
    }
    await this.audit.write({
      actorType: "user",
      actorId,
      action: "refund.request",
      targetType: "refund",
      targetId: refund.id,
      reason: reasonCode,
    });
    return refund;
  }
}
