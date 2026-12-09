import { describe, expect, it } from "vitest";

import { formatMoney, isValidAmount, parseAmount } from "@/src/domain/money";

describe("parseAmount", () => {
  it("accepts every format the PRD lists", () => {
    expect(parseAmount("50000")).toBe(50000);
    expect(parseAmount("50,000")).toBe(50000);
    expect(parseAmount("Rp50.000")).toBe(50000);
  });

  it("ignores surrounding whitespace and the Rp prefix spacing", () => {
    expect(parseAmount("  Rp 50.000  ")).toBe(50000);
    expect(parseAmount("Rp. 50.000")).toBe(50000);
    expect(parseAmount("1 234 567")).toBe(1234567);
  });

  it("rejects zero, negatives, fractions and garbage", () => {
    expect(() => parseAmount("0")).toThrow(RangeError);
    expect(() => parseAmount("-5000")).toThrow(TypeError);
    expect(() => parseAmount("abc")).toThrow(TypeError);
    expect(() => parseAmount("")).toThrow(TypeError);
    expect(() => parseAmount("Rp")).toThrow(TypeError);
    expect(() => parseAmount("Rp50ribu")).toThrow(TypeError);
  });

  it("rejects values beyond the safe integer range", () => {
    expect(() => parseAmount("99999999999999999999")).toThrow(RangeError);
  });
});

describe("isValidAmount", () => {
  it("mirrors parseAmount without throwing", () => {
    expect(isValidAmount("Rp50.000")).toBe(true);
    expect(isValidAmount("0")).toBe(false);
    expect(isValidAmount("nope")).toBe(false);
  });
});

describe("formatMoney", () => {
  it("formats as Rp50.000 per the PRD", () => {
    expect(formatMoney(50000)).toBe("Rp50.000");
    expect(formatMoney(1234567)).toBe("Rp1.234.567");
    expect(formatMoney(0)).toBe("Rp0");
  });

  it("prefixes negative balances with a minus sign", () => {
    expect(formatMoney(-5000)).toBe("-Rp5.000");
  });

  it("round-trips through parseAmount", () => {
    for (const value of [1, 50000, 1234567]) {
      expect(parseAmount(formatMoney(value))).toBe(value);
    }
  });
});
