import { Request } from "express";

export function requestIdOf(req: Request): string {
  return (req.headers["x-request-id"] as string) || (req as Request & { requestId?: string }).requestId || "";
}

export function envelope<T>(data: T, requestId: string) {
  return { data, meta: { request_id: requestId } };
}

export function serializeMoney(amount: bigint | number) {
  return Number(amount);
}
