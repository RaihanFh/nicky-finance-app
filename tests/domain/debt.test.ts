import { describe, expect, it } from "vitest";

import {
  computeStatus,
  formatDebtCode,
  isOverdue,
  parseDueDate,
  remaining,
  toIsoDate,
} from "@/src/domain/debt";

describe("computeStatus", () => {
  it("derives UNPAID, PARTIAL and PAID from paid and amount", () => {
    expect(computeStatus(0, 1000)).toBe("UNPAID");
    expect(computeStatus(1, 1000)).toBe("PARTIAL");
    expect(computeStatus(999, 1000)).toBe("PARTIAL");
    expect(computeStatus(1000, 1000)).toBe("PAID");
  });

  it("enforces 0 <= paid <= amount and amount > 0", () => {
    expect(() => computeStatus(0, 0)).toThrow(RangeError);
    expect(() => computeStatus(-1, 1000)).toThrow(RangeError);
    expect(() => computeStatus(1001, 1000)).toThrow(RangeError);
  });
});

describe("remaining", () => {
  it("is always amount - paid", () => {
    expect(remaining(0, 1000)).toBe(1000);
    expect(remaining(400, 1000)).toBe(600);
    expect(remaining(1000, 1000)).toBe(0);
  });
});

describe("formatDebtCode", () => {
  it("pads the sequence to four digits", () => {
    expect(formatDebtCode(1)).toBe("D-0001");
    expect(formatDebtCode(42)).toBe("D-0042");
    expect(formatDebtCode(9999)).toBe("D-9999");
    expect(formatDebtCode(12345)).toBe("D-12345");
  });

  it("rejects non-positive sequences", () => {
    expect(() => formatDebtCode(0)).toThrow(RangeError);
    expect(() => formatDebtCode(-3)).toThrow(RangeError);
  });
});

describe("parseDueDate", () => {
  it("parses YYYY-MM-DD into UTC midnight", () => {
    const date = parseDueDate("2026-12-31");
    expect(date?.toISOString()).toBe("2026-12-31T00:00:00.000Z");
  });

  it("rejects impossible or differently formatted dates", () => {
    expect(parseDueDate("2026-02-30")).toBeNull();
    expect(parseDueDate("2026-13-01")).toBeNull();
    expect(parseDueDate("31-12-2026")).toBeNull();
    expect(parseDueDate("2026-12-31T00:00:00Z")).toBeNull();
    expect(parseDueDate("")).toBeNull();
  });
});

describe("toIsoDate", () => {
  it("uses the Asia/Jakarta calendar day", () => {
    // 23:30 WIB on the 8th
    expect(toIsoDate(new Date("2026-12-08T16:30:00.000Z"))).toBe("2026-12-08");
    // 00:30 WIB on the 9th
    expect(toIsoDate(new Date("2026-12-08T17:30:00.000Z"))).toBe("2026-12-09");
  });

  it("round-trips a parsed due date", () => {
    const parsed = parseDueDate("2026-12-31");
    expect(parsed).not.toBeNull();
    expect(toIsoDate(parsed as Date)).toBe("2026-12-31");
  });

  it("rejects invalid dates", () => {
    expect(() => toIsoDate(new Date("nope"))).toThrow(RangeError);
  });
});

describe("isOverdue", () => {
  it("is true only for a due date before today", () => {
    expect(isOverdue("2026-12-07", "2026-12-08")).toBe(true);
    expect(isOverdue("2026-12-08", "2026-12-08")).toBe(false);
    expect(isOverdue("2026-12-09", "2026-12-08")).toBe(false);
  });

  it("is false when there is no due date", () => {
    expect(isOverdue(null, "2026-12-08")).toBe(false);
  });
});
