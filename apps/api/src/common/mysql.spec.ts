import { withTransactionRetry } from "./mysql";
import { stringArray } from "./json";

describe("MySQL transaction retry and JSON helpers", () => {
  it("retries deadlock (1213) and lock-wait timeout (1205) errors", async () => {
    let attempts = 0;
    const result = await withTransactionRetry(async () => {
      attempts += 1;
      if (attempts === 1) throw new Error("Deadlock found when trying to get lock (1213)");
      if (attempts === 2) throw new Error("Lock wait timeout exceeded (1205)");
      return "committed";
    });
    expect(result).toBe("committed");
    expect(attempts).toBe(3);
  });

  it("does not retry non-transaction errors", async () => {
    let attempts = 0;
    await expect(
      withTransactionRetry(async () => {
        attempts += 1;
        throw new Error("INSUFFICIENT_AVAILABLE_BALANCE");
      }),
    ).rejects.toThrow("INSUFFICIENT_AVAILABLE_BALANCE");
    expect(attempts).toBe(1);
  });

  it("normalises JSON scope arrays safely", () => {
    expect(stringArray(["orders:write", "wallet:read"])).toEqual(["orders:write", "wallet:read"]);
    expect(stringArray(null)).toEqual([]);
    expect(stringArray(["orders:write", 7, null])).toEqual(["orders:write"]);
  });
});
