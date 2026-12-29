import { Injectable, Logger } from "@nestjs/common";
import { Queue } from "bullmq";
import IORedis from "ioredis";
import { PrismaService } from "../prisma/prisma.service";
import { adapterFor } from "../providers/provider-adapter";
import { OrdersService } from "../orders/orders.service";
import { WalletService } from "../wallet/wallet.service";

@Injectable()
export class OutboxProcessor {
  private readonly log = new Logger(OutboxProcessor.name);
  private readonly queue: Queue;
  private timer?: NodeJS.Timeout;

  constructor(
    private readonly prisma: PrismaService,
    private readonly orders: OrdersService,
    private readonly wallet: WalletService,
  ) {
    const connection = new IORedis(process.env.REDIS_URL || "redis://localhost:6379", { maxRetriesPerRequest: null });
    this.queue = new Queue("verifyme-jobs", { connection });
  }

  start() {
    this.timer = setInterval(() => {
      this.publish().catch((err) => this.log.error(err));
    }, 1000);
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
  }

  async publish() {
    const events = await this.prisma.outboxEvent.findMany({
      where: { publishedAt: null },
      take: 20,
      orderBy: { createdAt: "asc" },
    });
    for (const event of events) {
      await this.queue.add(event.eventType, event.payload, {
        jobId: event.id,
        attempts: 5,
        backoff: { type: "exponential", delay: 2000 },
      });
      await this.prisma.outboxEvent.update({
        where: { id: event.id },
        data: { publishedAt: new Date() },
      });
    }
  }

  async processOrderQueued(payload: { orderId: string; adapterKey: string }) {
    const order = await this.prisma.order.findUniqueOrThrow({
      where: { id: payload.orderId },
      include: { product: true },
    });
    if (order.status !== "queued") return;
    const adapter = adapterFor(payload.adapterKey);
    const snapshot = order.priceSnapshot as { price_minor: number; fee_minor: number };
    const amount = BigInt(snapshot.price_minor + snapshot.fee_minor);
    try {
      const result = await adapter.submitOrder(
        { orderId: order.id, input: order.inputPayload },
        order.id,
      );
      await this.prisma.order.update({
        where: { id: order.id },
        data: { providerRef: result.providerReference },
      });
      await this.orders.transition(order.id, "submitted", "worker", "provider_accepted");
      if (result.status === "fulfilled") {
        await this.orders.transition(order.id, "fulfilled", "provider", "sandbox_complete");
        await this.wallet.captureOrder(order.userId, order.id, amount);
        await this.orders.transition(order.id, "closed", "system", "fulfilled");
      }
    } catch (error) {
      this.log.warn(`Order ${order.id} failed: ${String(error)}`);
      await this.orders.transition(order.id, "failed", "worker", "provider_error");
      await this.prisma.$transaction(async (tx) => {
        await this.wallet.releaseReservation(order.id, tx);
      });
      await this.orders.transition(order.id, "closed", "system", "failed_released");
    }
  }
}
