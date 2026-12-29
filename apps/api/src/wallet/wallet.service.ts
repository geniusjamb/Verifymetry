import { Injectable } from "@nestjs/common";
import { LedgerSide, Prisma } from "@prisma/client";
import { CURRENCY_CODE, LEDGER_ACCOUNTS } from "@verifyme/shared";
import { PrismaService } from "../prisma/prisma.service";
import { Errors } from "../common/errors";

type Tx = Prisma.TransactionClient;

@Injectable()
export class WalletService {
  constructor(private readonly prisma: PrismaService) {}

  async provisionAccounts(userId: string, tx: Tx) {
    await tx.wallet.create({
      data: { userId, currencyCode: CURRENCY_CODE },
    });
    await tx.ledgerAccount.create({
      data: {
        uniqueKey: `${LEDGER_ACCOUNTS.WALLET_LIABILITY}:${userId}:${CURRENCY_CODE}`,
        accountCode: LEDGER_ACCOUNTS.WALLET_LIABILITY,
        accountType: "liability",
        ownerUserId: userId,
        currencyCode: CURRENCY_CODE,
      },
    });
  }

  async getBalance(userId: string) {
    const wallet = await this.prisma.wallet.findUnique({
      where: { userId_currencyCode: { userId, currencyCode: CURRENCY_CODE } },
    });
    if (!wallet) throw Errors.notFound("Wallet not found.");
    const derived = await this.derivePostedBalance(userId);
    const reserved = await this.activeReserved(wallet.id);
    return {
      currency_code: CURRENCY_CODE,
      posted_minor: Number(derived),
      reserved_minor: Number(reserved),
      available_minor: Number(derived - reserved),
      cache_minor: Number(wallet.balanceCacheMinor),
      status: wallet.status,
    };
  }

  async listTransactions(userId: string, cursor?: string) {
    const account = await this.prisma.ledgerAccount.findUnique({
      where: { uniqueKey: `${LEDGER_ACCOUNTS.WALLET_LIABILITY}:${userId}:${CURRENCY_CODE}` },
    });
    if (!account) return { items: [], next_cursor: null };
    const entries = await this.prisma.ledgerEntry.findMany({
      where: { accountId: account.id, ...(cursor ? { id: { lt: cursor } } : {}) },
      include: { transaction: true },
      orderBy: { createdAt: "desc" },
      take: 21,
    });
    const page = entries.slice(0, 20);
    return {
      items: page.map((e) => ({
        id: e.id,
        reference: e.transaction.reference,
        type: e.transaction.type,
        side: e.side,
        amount_minor: Number(e.amountMinor),
        currency_code: CURRENCY_CODE,
        created_at: e.createdAt.toISOString(),
      })),
      next_cursor: entries.length > 20 ? page[page.length - 1].id : null,
    };
  }

  async reserve(params: { userId: string; orderId: string; amountMinor: bigint; tx: Tx }) {
    if (params.amountMinor <= 0n) throw Errors.validation("Amount must be greater than zero.");
    const wallet = await params.tx.wallet.findUnique({
      where: { userId_currencyCode: { userId: params.userId, currencyCode: CURRENCY_CODE } },
    });
    if (!wallet || wallet.status !== "active") throw Errors.restricted();
    await params.tx.$queryRaw`SELECT id FROM wallets WHERE id = ${wallet.id} FOR UPDATE`;
    const posted = await this.derivePostedBalance(params.userId, params.tx);
    const reserved = await this.activeReserved(wallet.id, params.tx);
    if (posted - reserved < params.amountMinor) throw Errors.insufficientBalance();
    await params.tx.walletReservation.create({
      data: {
        walletId: wallet.id,
        orderId: params.orderId,
        amountMinor: params.amountMinor,
        status: "active",
      },
    });
  }

  async captureReservation(orderId: string, tx: Tx) {
    const reservation = await tx.walletReservation.findUnique({ where: { orderId } });
    if (!reservation || reservation.status !== "active") return;
    await tx.walletReservation.update({
      where: { id: reservation.id },
      data: { status: "captured" },
    });
  }

  async releaseReservation(orderId: string, tx: Tx) {
    const reservation = await tx.walletReservation.findUnique({ where: { orderId } });
    if (!reservation || reservation.status !== "active") return;
    await tx.walletReservation.update({
      where: { id: reservation.id },
      data: { status: "released" },
    });
  }

  async postBalanced(
    params: {
      type: "top_up" | "order_capture" | "refund" | "adjustment";
      reference: string;
      idempotencyKey: string;
      relatedOrderId?: string;
      entries: { accountUniqueKey: string; side: LedgerSide; amountMinor: bigint }[];
      walletUserId?: string;
      walletDelta?: bigint;
    },
    tx: Tx,
  ) {
    const debit = params.entries.filter((e) => e.side === "debit").reduce((s, e) => s + e.amountMinor, 0n);
    const credit = params.entries.filter((e) => e.side === "credit").reduce((s, e) => s + e.amountMinor, 0n);
    if (debit !== credit) {
      throw new Error("Ledger transaction is not balanced.");
    }
    if (params.entries.some((e) => e.amountMinor <= 0n)) {
      throw new Error("Ledger amounts must be positive.");
    }
    const existing = await tx.ledgerTransaction.findUnique({
      where: { type_idempotencyKey: { type: params.type, idempotencyKey: params.idempotencyKey } },
    });
    if (existing) return existing;
    const txn = await tx.ledgerTransaction.create({
      data: {
        reference: params.reference,
        type: params.type,
        idempotencyKey: params.idempotencyKey,
        relatedOrderId: params.relatedOrderId,
        entries: {
          create: await Promise.all(
            params.entries.map(async (entry) => {
              const account = await tx.ledgerAccount.findUniqueOrThrow({
                where: { uniqueKey: entry.accountUniqueKey },
              });
              return { accountId: account.id, side: entry.side, amountMinor: entry.amountMinor };
            }),
          ),
        },
      },
    });
    if (params.walletUserId && params.walletDelta !== undefined) {
      await tx.wallet.update({
        where: { userId_currencyCode: { userId: params.walletUserId, currencyCode: CURRENCY_CODE } },
        data: { balanceCacheMinor: { increment: params.walletDelta }, version: { increment: 1 } },
      });
    }
    return txn;
  }

  async creditTopUp(
    userId: string,
    amountMinor: bigint,
    idempotencyKey: string,
    reference: string,
    tx?: Tx,
  ) {
    const run = (client: Tx) =>
      this.postBalanced(
        {
          type: "top_up",
          reference,
          idempotencyKey,
          walletUserId: userId,
          walletDelta: amountMinor,
          entries: [
            {
              accountUniqueKey: `${LEDGER_ACCOUNTS.PAYMENT_CLEARING}::${CURRENCY_CODE}`,
              side: "debit",
              amountMinor,
            },
            {
              accountUniqueKey: `${LEDGER_ACCOUNTS.WALLET_LIABILITY}:${userId}:${CURRENCY_CODE}`,
              side: "credit",
              amountMinor,
            },
          ],
        },
        client,
      );
    return tx ? run(tx) : this.prisma.$transaction(run);
  }

  async captureOrder(userId: string, orderId: string, amountMinor: bigint) {
    await this.prisma.$transaction(async (tx) => {
      await this.captureReservation(orderId, tx);
      await this.postBalanced(
        {
          type: "order_capture",
          reference: `CAP-${orderId}`,
          idempotencyKey: `capture:${orderId}`,
          relatedOrderId: orderId,
          walletUserId: userId,
          walletDelta: -amountMinor,
          entries: [
            {
              accountUniqueKey: `${LEDGER_ACCOUNTS.WALLET_LIABILITY}:${userId}:${CURRENCY_CODE}`,
              side: "debit",
              amountMinor,
            },
            {
              accountUniqueKey: `${LEDGER_ACCOUNTS.SERVICE_REVENUE}::${CURRENCY_CODE}`,
              side: "credit",
              amountMinor,
            },
          ],
        },
        tx,
      );
    });
  }

  async refundOrder(userId: string, orderId: string, amountMinor: bigint, refundId: string) {
    await this.prisma.$transaction(async (tx) => {
      await this.postBalanced(
        {
          type: "refund",
          reference: `REF-${refundId}`,
          idempotencyKey: `refund:${refundId}`,
          relatedOrderId: orderId,
          walletUserId: userId,
          walletDelta: amountMinor,
          entries: [
            {
              accountUniqueKey: `${LEDGER_ACCOUNTS.SERVICE_REVENUE}::${CURRENCY_CODE}`,
              side: "debit",
              amountMinor,
            },
            {
              accountUniqueKey: `${LEDGER_ACCOUNTS.WALLET_LIABILITY}:${userId}:${CURRENCY_CODE}`,
              side: "credit",
              amountMinor,
            },
          ],
        },
        tx,
      );
    });
  }

  async reconcileWallet(userId: string) {
    const wallet = await this.prisma.wallet.findUniqueOrThrow({
      where: { userId_currencyCode: { userId, currencyCode: CURRENCY_CODE } },
    });
    const posted = await this.derivePostedBalance(userId);
    return {
      ledger_posted_minor: Number(posted),
      cache_minor: Number(wallet.balanceCacheMinor),
      matched: posted === wallet.balanceCacheMinor,
    };
  }

  private async derivePostedBalance(userId: string, tx: Tx | PrismaService = this.prisma) {
    const account = await tx.ledgerAccount.findUnique({
      where: { uniqueKey: `${LEDGER_ACCOUNTS.WALLET_LIABILITY}:${userId}:${CURRENCY_CODE}` },
    });
    if (!account) return 0n;
    const grouped = await tx.ledgerEntry.groupBy({
      by: ["side"],
      where: { accountId: account.id, transaction: { status: "posted" } },
      _sum: { amountMinor: true },
    });
    const credit = grouped.find((g) => g.side === "credit")?._sum.amountMinor ?? 0n;
    const debit = grouped.find((g) => g.side === "debit")?._sum.amountMinor ?? 0n;
    return credit - debit;
  }

  private async activeReserved(walletId: string, tx: Tx | PrismaService = this.prisma) {
    const agg = await tx.walletReservation.aggregate({
      where: { walletId, status: "active" },
      _sum: { amountMinor: true },
    });
    return agg._sum.amountMinor ?? 0n;
  }
}
