import { describe, expect, it } from "vitest";

import { computeBalance, computeInvested, signedAmount } from "@/src/domain/balance";

describe("signedAmount", () => {
  it("adds income and investment withdrawal", () => {
    expect(signedAmount("INCOME", 1000)).toBe(1000);
    expect(signedAmount("INVESTMENT_WITHDRAWAL", 1000)).toBe(1000);
  });

  it("subtracts expense and investment", () => {
    expect(signedAmount("EXPENSE", 1000)).toBe(-1000);
    expect(signedAmount("INVESTMENT", 1000)).toBe(-1000);
  });

  it("rejects unknown categories and negative amounts", () => {
    expect(() => signedAmount("TRANSFER" as Parameters<typeof signedAmount>[0], 1000)).toThrow(
      RangeError,
    );
    expect(() => signedAmount("INCOME", -1)).toThrow(RangeError);
  });
});

describe("computeBalance", () => {
  it("is Income + Investment Withdrawal - Expense - Investment", () => {
    const entries = [
      { category: "INCOME" as const, amount: 1000 },
      { category: "EXPENSE" as const, amount: 200 },
      { category: "INVESTMENT" as const, amount: 300 },
      { category: "INVESTMENT_WITHDRAWAL" as const, amount: 100 },
    ];

    expect(computeBalance(entries)).toBe(600);
  });

  it("is zero for an empty ledger", () => {
    expect(computeBalance([])).toBe(0);
  });
});

describe("computeInvested", () => {
  it("is Investment - Investment Withdrawal and ignores other categories", () => {
    const entries = [
      { category: "INCOME" as const, amount: 5000 },
      { category: "EXPENSE" as const, amount: 500 },
      { category: "INVESTMENT" as const, amount: 300 },
      { category: "INVESTMENT_WITHDRAWAL" as const, amount: 100 },
    ];

    expect(computeInvested(entries)).toBe(200);
  });

  it("is zero for an empty ledger", () => {
    expect(computeInvested([])).toBe(0);
  });
});
