export const CURRENCY_CODE = "NGN" as const;
export const DISPLAY_TIMEZONE = "Africa/Lagos";

export const ERROR_CODES = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  UNAUTHENTICATED: "UNAUTHENTICATED",
  FORBIDDEN: "FORBIDDEN",
  RESOURCE_NOT_FOUND: "RESOURCE_NOT_FOUND",
  IDEMPOTENCY_CONFLICT: "IDEMPOTENCY_CONFLICT",
  INSUFFICIENT_AVAILABLE_BALANCE: "INSUFFICIENT_AVAILABLE_BALANCE",
  PRODUCT_UNAVAILABLE: "PRODUCT_UNAVAILABLE",
  ORDER_NOT_CANCELLABLE: "ORDER_NOT_CANCELLABLE",
  RATE_LIMITED: "RATE_LIMITED",
  INTERNAL_ERROR: "INTERNAL_ERROR",
  DEPENDENCY_UNAVAILABLE: "DEPENDENCY_UNAVAILABLE",
  ACCOUNT_RESTRICTED: "ACCOUNT_RESTRICTED",
  EMAIL_NOT_VERIFIED: "EMAIL_NOT_VERIFIED",
  MFA_REQUIRED: "MFA_REQUIRED",
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

export const ORDER_STATES = [
  "created",
  "queued",
  "submitted",
  "processing",
  "partially_fulfilled",
  "fulfilled",
  "cancellation_requested",
  "cancelled",
  "failed",
  "expired",
  "refund_pending",
  "refunded",
  "partially_refunded",
  "manual_review",
  "closed",
] as const;

export type OrderState = (typeof ORDER_STATES)[number];

export const ORDER_TRANSITIONS: Record<OrderState, OrderState[]> = {
  created: ["queued", "failed"],
  queued: ["submitted", "failed", "cancelled"],
  submitted: [
    "processing",
    "fulfilled",
    "failed",
    "cancellation_requested",
    "expired",
    "manual_review",
  ],
  processing: [
    "fulfilled",
    "partially_fulfilled",
    "failed",
    "cancellation_requested",
    "expired",
    "manual_review",
  ],
  partially_fulfilled: ["fulfilled", "refund_pending", "manual_review"],
  fulfilled: ["closed"],
  cancellation_requested: [
    "cancelled",
    "processing",
    "fulfilled",
    "manual_review",
  ],
  cancelled: ["refund_pending", "closed"],
  failed: ["refund_pending", "manual_review", "closed"],
  expired: ["refund_pending", "manual_review", "closed"],
  refund_pending: ["refunded", "partially_refunded", "manual_review"],
  refunded: ["closed"],
  partially_refunded: ["closed", "manual_review"],
  manual_review: [
    "queued",
    "submitted",
    "processing",
    "fulfilled",
    "cancelled",
    "failed",
    "expired",
    "refund_pending",
    "refunded",
    "partially_refunded",
    "closed",
  ],
  closed: [],
};

export function canTransition(from: OrderState, to: OrderState): boolean {
  return ORDER_TRANSITIONS[from].includes(to);
}

export const ROLES = {
  CUSTOMER: "customer",
  SUPPORT: "support",
  OPERATIONS: "operations",
  FINANCE: "finance",
  ADMIN: "admin",
} as const;

export const PERMISSIONS = {
  USERS_READ: "users:read",
  USERS_RESTRICT: "users:restrict",
  PRODUCTS_READ: "products:read",
  PRODUCTS_WRITE: "products:write",
  PROVIDERS_READ: "providers:read",
  PROVIDERS_WRITE: "providers:write",
  ORDERS_READ: "orders:read",
  ORDERS_MANAGE: "orders:manage",
  PAYMENTS_READ: "payments:read",
  LEDGER_READ: "ledger:read",
  LEDGER_ADJUST: "ledger:adjust",
  REFUNDS_READ: "refunds:read",
  REFUNDS_APPROVE: "refunds:approve",
  SUPPORT_READ: "support:read",
  SUPPORT_WRITE: "support:write",
  AUDIT_READ: "audit:read",
  REPORTS_READ: "reports:read",
  SETTINGS_WRITE: "settings:write",
} as const;

export const ROLE_PERMISSIONS: Record<string, string[]> = {
  [ROLES.CUSTOMER]: [],
  [ROLES.SUPPORT]: [
    PERMISSIONS.USERS_READ,
    PERMISSIONS.ORDERS_READ,
    PERMISSIONS.SUPPORT_READ,
    PERMISSIONS.SUPPORT_WRITE,
    PERMISSIONS.PAYMENTS_READ,
  ],
  [ROLES.OPERATIONS]: [
    PERMISSIONS.USERS_READ,
    PERMISSIONS.PRODUCTS_READ,
    PERMISSIONS.PRODUCTS_WRITE,
    PERMISSIONS.PROVIDERS_READ,
    PERMISSIONS.PROVIDERS_WRITE,
    PERMISSIONS.ORDERS_READ,
    PERMISSIONS.ORDERS_MANAGE,
    PERMISSIONS.SUPPORT_READ,
  ],
  [ROLES.FINANCE]: [
    PERMISSIONS.USERS_READ,
    PERMISSIONS.PAYMENTS_READ,
    PERMISSIONS.LEDGER_READ,
    PERMISSIONS.LEDGER_ADJUST,
    PERMISSIONS.REFUNDS_READ,
    PERMISSIONS.REFUNDS_APPROVE,
    PERMISSIONS.REPORTS_READ,
    PERMISSIONS.ORDERS_READ,
  ],
  [ROLES.ADMIN]: Object.values(PERMISSIONS),
};

export const LEDGER_ACCOUNTS = {
  WALLET_LIABILITY: "WALLET_LIABILITY",
  PAYMENT_CLEARING: "PAYMENT_CLEARING",
  SERVICE_REVENUE: "SERVICE_REVENUE",
  PLATFORM_ADJUSTMENT: "PLATFORM_ADJUSTMENT",
} as const;

export function formatNgnFromKobo(amountMinor: number | bigint): string {
  const value = Number(amountMinor);
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
  }).format(value / 100);
}

export const CUSTOMER_STATUS_COPY: Record<OrderState, string> = {
  created: "Order accepted",
  queued: "Queued for fulfilment",
  submitted: "Sent to provider",
  processing: "In progress",
  partially_fulfilled: "Partially completed",
  fulfilled: "Completed",
  cancellation_requested: "Cancellation requested",
  cancelled: "Cancelled",
  failed: "Could not be completed",
  expired: "Expired",
  refund_pending: "Refund in progress",
  refunded: "Refunded",
  partially_refunded: "Partially refunded",
  manual_review: "Under review",
  closed: "Closed",
};
