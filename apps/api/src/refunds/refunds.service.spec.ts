import { RefundsService } from "./refunds.service";
import { PrismaService } from "../prisma/prisma.service";
import { WalletService } from "../wallet/wallet.service";
import { OrdersService } from "../orders/orders.service";
import { AuditService } from "../audit/audit.service";

describe("RefundsService", () => {
  it("auto-approves and credits wallet for eligible failed orders", async () => {
    const refundUpdate = jest.fn().mockResolvedValue({});
    const prisma = {
      order: {
        findUnique: jest.fn().mockResolvedValue({
          id: "ord_1",
          userId: "u1",
          status: "failed",
          priceSnapshot: { price_minor: 10000, fee_minor: 500 },
        }),
      },
      refund: {
        create: jest.fn().mockResolvedValue({ id: "ref_1", status: "approved" }),
        update: refundUpdate,
      },
    } as unknown as PrismaService;
    const wallet = { refundOrder: jest.fn().mockResolvedValue(undefined) } as unknown as WalletService;
    const orders = { transition: jest.fn().mockResolvedValue(undefined) } as unknown as OrdersService;
    const audit = { write: jest.fn().mockResolvedValue(undefined) } as unknown as AuditService;

    const service = new RefundsService(prisma, wallet, orders, audit);
    const result = await service.request("ord_1", "u1", "provider_failed");

    expect(result.status).toBe("approved");
    expect(wallet.refundOrder).toHaveBeenCalledWith("u1", "ord_1", 10500n, "ref_1");
    expect(refundUpdate).toHaveBeenCalledWith({ where: { id: "ref_1" }, data: { status: "posted" } });
  });

  it("keeps ineligible orders pending manual review without auto-crediting", async () => {
    const prisma = {
      order: {
        findUnique: jest.fn().mockResolvedValue({
          id: "ord_2",
          userId: "u1",
          status: "fulfilled",
          priceSnapshot: { price_minor: 10000, fee_minor: 500 },
        }),
      },
      refund: {
        create: jest.fn().mockResolvedValue({ id: "ref_2", status: "pending" }),
      },
    } as unknown as PrismaService;
    const wallet = { refundOrder: jest.fn() } as unknown as WalletService;
    const orders = { transition: jest.fn() } as unknown as OrdersService;
    const audit = { write: jest.fn().mockResolvedValue(undefined) } as unknown as AuditService;

    const service = new RefundsService(prisma, wallet, orders, audit);
    const result = await service.request("ord_2", "u1", "customer_dispute");

    expect(result.status).toBe("pending");
    expect(wallet.refundOrder).not.toHaveBeenCalled();
    expect(orders.transition).not.toHaveBeenCalled();
  });
});
