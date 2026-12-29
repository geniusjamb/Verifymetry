export interface ServiceProviderAdapter {
  readonly adapterKey: string;
  submitOrder(orderPayload: Record<string, unknown>, idempotencyReference: string): Promise<{ providerReference: string; status: "accepted" | "fulfilled" | "failed" }>;
  getOrderStatus(providerReference: string): Promise<{ status: "processing" | "fulfilled" | "failed" }>;
  requestCancellation(providerReference: string): Promise<{ accepted: boolean }>;
}

export class FirstPartySandboxAdapter implements ServiceProviderAdapter {
  readonly adapterKey = "first_party_sandbox";

  async submitOrder(_orderPayload: Record<string, unknown>, idempotencyReference: string) {
    return { providerReference: `fp_${idempotencyReference}`, status: "fulfilled" as const };
  }

  async getOrderStatus(_providerReference: string) {
    return { status: "fulfilled" as const };
  }

  async requestCancellation(_providerReference: string) {
    return { accepted: true };
  }
}

export class DisabledGatedAdapter implements ServiceProviderAdapter {
  constructor(readonly adapterKey: string) {}

  async submitOrder(): Promise<never> {
    throw new Error("Provider is gated and must not fulfil live orders.");
  }

  async getOrderStatus() {
    return { status: "failed" as const };
  }

  async requestCancellation() {
    return { accepted: false };
  }
}

export function adapterFor(key: string): ServiceProviderAdapter {
  if (key === "first_party_sandbox") return new FirstPartySandboxAdapter();
  return new DisabledGatedAdapter(key);
}
