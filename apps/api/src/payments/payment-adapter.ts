export type NormalisedPayment = {
  provider: string;
  providerReference: string;
  eventId: string;
  status: "succeeded" | "failed" | "pending";
  amountMinor: bigint;
  currencyCode: string;
};

export interface PaymentAdapter {
  readonly provider: string;
  createPaymentIntent(input: {
    amountMinor: bigint;
    currency: string;
    customerReference: string;
    callbackUrl: string;
    metadata: Record<string, string>;
  }): Promise<{ providerReference: string; checkoutUrl: string }>;
  verifyPayment(providerReference: string): Promise<NormalisedPayment>;
  verifyWebhook(headers: Record<string, string | string[] | undefined>, rawBody: string): boolean;
  normaliseWebhook(rawBody: string): NormalisedPayment;
}

export class SandboxPaymentAdapter implements PaymentAdapter {
  readonly provider = "sandbox";
  constructor(private readonly webhookSecret: string) {}

  async createPaymentIntent(input: {
    amountMinor: bigint;
    currency: string;
    customerReference: string;
    callbackUrl: string;
    metadata: Record<string, string>;
  }) {
    const providerReference = `sandbox_${input.customerReference}`;
    const checkoutUrl = `${process.env.APP_URL}/wallet/top-up?intent=${input.metadata.intentId}&sandbox=1`;
    return { providerReference, checkoutUrl };
  }

  async verifyPayment(providerReference: string): Promise<NormalisedPayment> {
    return {
      provider: this.provider,
      providerReference,
      eventId: `verify_${providerReference}`,
      status: "succeeded",
      amountMinor: 0n,
      currencyCode: "NGN",
    };
  }

  verifyWebhook(headers: Record<string, string | string[] | undefined>, _rawBody: string) {
    const signature = headers["x-sandbox-signature"];
    return signature === this.webhookSecret;
  }

  normaliseWebhook(rawBody: string): NormalisedPayment {
    const body = JSON.parse(rawBody) as {
      event_id: string;
      provider_reference: string;
      status: "succeeded" | "failed" | "pending";
      amount_minor: number;
      currency_code: string;
    };
    return {
      provider: this.provider,
      providerReference: body.provider_reference,
      eventId: body.event_id,
      status: body.status,
      amountMinor: BigInt(body.amount_minor),
      currencyCode: body.currency_code,
    };
  }
}
