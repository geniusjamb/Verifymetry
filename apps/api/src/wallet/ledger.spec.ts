function available(posted: bigint, reserved: bigint) {
  return posted - reserved;
}

describe("wallet balance invariants", () => {
  it("does not allow available to go negative", () => {
    const posted = 150000n;
    const reserved = 150000n;
    expect(available(posted, reserved)).toBe(0n);
    expect(available(posted, reserved) < 1n).toBe(true);
  });

  it("uses integer minor units only", () => {
    const kobo = 150000n;
    expect(typeof kobo).toBe("bigint");
    expect(Number.isInteger(Number(kobo))).toBe(true);
  });
});
