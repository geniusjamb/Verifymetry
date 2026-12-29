import { canTransition } from "@verifyme/shared";

describe("order state machine", () => {
  it("allows queued to submitted", () => {
    expect(canTransition("queued", "submitted")).toBe(true);
  });

  it("rejects fulfilled back to queued", () => {
    expect(canTransition("fulfilled", "queued")).toBe(false);
  });

  it("treats closed as terminal", () => {
    expect(canTransition("closed", "refunded")).toBe(false);
  });
});
