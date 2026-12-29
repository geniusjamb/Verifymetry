import { PaymentsService } from "./payments.service";
import { PrismaService } from "../prisma/prisma.service";
import { WalletService } from "../wallet/wallet.service";

describe("PaymentsService", () => {
  const secret = "dev-payment-webhook-secret";

  function makeService(overrides: {
    paymentEvent?: Record<string, unknown>;
    paymentIntent?: Record<string, unknown> | null;
  } = {}) {
    const creditTopUp = jest.fn().mockResolvedValue(undefined);
    const paymentIntentUpdate = jest.fn().mockResolvedValue({});
    const paymentEventUpdate = jest.fn().mockResolvedValue({});
    const prisma = {
      paymentEvent: {
        upsert: jest.fn().mockResolvedValue(
          overrides.paymentEvent ?? { id: "evt_1", processedAt: null },
        ),
        update: paymentEventUpdate,
      },
      paymentIntent: {
        findUnique: jest.fn().mockResolvedValue(
          overrides.paymentIntent === undefined
            ? {
                id: "intent_1",
                userId: "user_1",
                amountMinor: 500000n,
                currencyCode: "NGN",
                status: "pending",
                providerReference: "sandbox_intent_1",
              }
            : overrides.paymentIntent,
        ),
        update: paymentIntentUpdate,
      },
      $transaction: jest.fn(async (fn: (tx: unknown) => Promise<unknown>) =>
        fn({
          paymentIntent: { update: paymentIntentUpdate },
          paymentEvent: { update: paymentEventUpdate },
        }),
      ),
    } as unknown as PrismaService;
    const wallet = { creditTopUp } as unknown as WalletService;
    const service = new PaymentsService(prisma, wallet);
    return { service, creditTopUp, paymentIntentUpdate, paymentEventUpdate };
  }

  it("rejects forged webhook signatures", async () => {
    const { service, creditTopUp } = makeService();
    const raw = JSON.stringify({
      event_id: "e1",
      provider_reference: "sandbox_intent_1",
      status: "succeeded",
      amount_minor: 500000,
      currency_code: "NGN",
    });
    await expect(service.handleWebhook({ "x-sandbox-signature": "wrong" }, raw)).rejects.toMatchObject({
      status: 403,
    });
    expect(creditTopUp).not.toHaveBeenCalled();
  });

  it("credits wallet once and ignores replayed webhook events", async () => {
    const { service, creditTopUp } = makeService({
      paymentEvent: { id: "evt_1", processedAt: new Date() },
    });
    const raw = JSON.stringify({
      event_id: "e1",
      provider_reference: "sandbox_intent_1",
      status: "succeeded",
      amount_minor: 500000,
      currency_code: "NGN",
    });
    const res = await service.handleWebhook({ "x-sandbox-signature": secret }, raw);
    expect(res).toEqual({ duplicate: true });
    expect(creditTopUp).not.toHaveBeenCalled();
  });

  it("prevents double-crediting an already succeeded intent even with a new event_id", async () => {
    const { service, creditTopUp } = makeService({
      paymentIntent: {
        id: "intent_1",
        userId: "user_1",
        amountMinor: 500000n,
        currencyCode: "NGN",
        status: "succeeded",
        providerReference: "sandbox_intent_1",
      },
    });
    const raw = JSON.stringify({
      event_id: "e2",
      provider_reference: "sandbox_intent_1",
      status: "succeeded",
      amount_minor: 500000,
      currency_code: "NGN",
    });
    const res = await service.handleWebhook({ "x-sandbox-signature": secret }, raw);
    expect(res).toEqual({ duplicate: true });
    expect(creditTopUp).not.toHaveBeenCalled();
  });

  it("rejects webhooks with mismatched amount or currency", async () => {
    const { service, creditTopUp } = makeService();
    const raw = JSON.stringify({
      event_id: "e1",
      provider_reference: "sandbox_intent_1",
      status: "succeeded",
      amount_minor: 100,
      currency_code: "NGN",
    });
    await expect(service.handleWebhook({ "x-sandbox-signature": secret }, raw)).rejects.toMatchObject({
      status: 400,
    });
    expect(creditTopUp).not.toHaveBeenCalled();
  });

  it("credits wallet atomically on valid webhook", async () => {
    const { service, creditTopUp, paymentIntentUpdate, paymentEventUpdate } = makeService();
    const raw = JSON.stringify({
      event_id: "e1",
      provider_reference: "sandbox_intent_1",
      status: "succeeded",
      amount_minor: 500000,
      currency_code: "NGN",
    });
    const res = await service.handleWebhook({ "x-sandbox-signature": secret }, raw);
    expect(res).toEqual({ processed: true });
    expect(creditTopUp).toHaveBeenCalledTimes(1);
    expect(paymentIntentUpdate).toHaveBeenCalledWith({
      where: { id: "intent_1" },
      data: { status: "succeeded" },
    });
    expect(paymentEventUpdate).toHaveBeenCalled();
  });
});
