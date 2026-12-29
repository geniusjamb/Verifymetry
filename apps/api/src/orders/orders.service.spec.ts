import { OrdersService } from "./orders.service";
import { PrismaService } from "../prisma/prisma.service";
import { CatalogueService } from "../catalogue/catalogue.service";
import { WalletService } from "../wallet/wallet.service";
import { hashRequest } from "../common/crypto";

describe("OrdersService", () => {
  it("replays original response for matching idempotency key and payload", async () => {
    const input = { purpose: "sandbox_self_test", target: "test@example.com" };
    const cached = { order_id: "ord_1", reference: "VM-0001", status: "queued" };
    const prisma = {
      user: {
        findUniqueOrThrow: jest.fn().mockResolvedValue({
          id: "u1",
          status: "active",
          emailVerifiedAt: new Date(),
        }),
      },
      idempotencyRecord: {
        findUnique: jest.fn().mockResolvedValue({
          requestHash: hashRequest({ productId: "prod_1", input }),
          responseRef: cached,
        }),
      },
    } as unknown as PrismaService;
    const service = new OrdersService(prisma, {} as CatalogueService, {} as WalletService);
    await expect(service.create("u1", "prod_1", input, "idem_1")).resolves.toEqual(cached);
  });

  it("throws 409 IDEMPOTENCY_CONFLICT when same key is reused with different body", async () => {
    const prisma = {
      user: {
        findUniqueOrThrow: jest.fn().mockResolvedValue({
          id: "u1",
          status: "active",
          emailVerifiedAt: new Date(),
        }),
      },
      idempotencyRecord: {
        findUnique: jest.fn().mockResolvedValue({
          requestHash: hashRequest({ productId: "prod_1", input: { purpose: "sandbox_self_test" } }),
          responseRef: { order_id: "ord_1" },
        }),
      },
    } as unknown as PrismaService;
    const service = new OrdersService(prisma, {} as CatalogueService, {} as WalletService);
    await expect(
      service.create("u1", "prod_2", { purpose: "sandbox_self_test" }, "idem_1"),
    ).rejects.toMatchObject({ status: 409 });
  });

  it("blocks restricted accounts from creating orders", async () => {
    const prisma = {
      user: {
        findUniqueOrThrow: jest.fn().mockResolvedValue({
          id: "u1",
          status: "restricted",
          emailVerifiedAt: new Date(),
        }),
      },
    } as unknown as PrismaService;
    const service = new OrdersService(prisma, {} as CatalogueService, {} as WalletService);
    await expect(
      service.create("u1", "prod_1", { purpose: "sandbox_self_test" }, "idem_1"),
    ).rejects.toMatchObject({ status: 403 });
  });

  it("blocks customer from reading another customer's order (IDOR)", async () => {
    const prisma = {
      order: {
        findUnique: jest.fn().mockResolvedValue({
          id: "ord_1",
          userId: "other_user",
          product: { name: "Test" },
          events: [],
        }),
      },
    } as unknown as PrismaService;
    const service = new OrdersService(prisma, {} as CatalogueService, {} as WalletService);
    await expect(service.get("ord_1", "u1", false)).rejects.toMatchObject({ status: 404 });
  });
});
