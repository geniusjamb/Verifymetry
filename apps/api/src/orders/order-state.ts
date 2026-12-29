import { OrderStatus } from "@prisma/client";
import { ORDER_TRANSITIONS, OrderState } from "@verifyme/shared";

export function assertTransition(from: OrderStatus, to: OrderStatus) {
  const allowed = ORDER_TRANSITIONS[from as OrderState] || [];
  if (!allowed.includes(to as OrderState)) {
    throw new Error(`Invalid order transition ${from} -> ${to}`);
  }
}
