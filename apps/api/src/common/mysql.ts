import { Prisma } from "@prisma/client";

const MAX_ATTEMPTS = 3;
const BASE_DELAY_MS = 25;

function isRetryableTransactionError(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034") {
    return true;
  }
  const message = error instanceof Error ? error.message : String(error);
  return /1213|1205|Deadlock found|Lock wait timeout/i.test(message);
}

/**
 * Run an InnoDB transaction with bounded retry on deadlock (1213) and
 * lock-wait timeout (1205). Callers must reuse the same idempotency key.
 */
export async function withTransactionRetry<T>(fn: () => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await fn();
    } catch (error) {
      if (attempt >= MAX_ATTEMPTS || !isRetryableTransactionError(error)) throw error;
      const jitter = Math.floor(Math.random() * BASE_DELAY_MS);
      await new Promise((resolve) => setTimeout(resolve, BASE_DELAY_MS * attempt + jitter));
    }
  }
}
