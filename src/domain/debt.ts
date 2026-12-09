/**
 * Debt helpers: status, remaining amount, due dates and codes.
 * Pure functions only: no I/O, no framework imports.
 */

export type DebtStatus = "UNPAID" | "PARTIAL" | "PAID";

const JAKARTA_TIME_ZONE = "Asia/Jakarta";
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function assertDebtAmounts(paid: number, amount: number): void {
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new RangeError("Debt amount must be a positive whole rupiah value");
  }
  if (!Number.isSafeInteger(paid) || paid < 0) {
    throw new RangeError("Paid amount must be a non-negative whole rupiah value");
  }
  if (paid > amount) {
    throw new RangeError("Paid amount cannot exceed the debt amount");
  }
}

/** Status is always derived: 0 paid = UNPAID, full = PAID, anything between = PARTIAL. */
export function computeStatus(paid: number, amount: number): DebtStatus {
  assertDebtAmounts(paid, amount);

  if (paid === 0) return "UNPAID";
  if (paid === amount) return "PAID";
  return "PARTIAL";
}

/** Remaining debt is never stored; it is always amount - paid. */
export function remaining(paid: number, amount: number): number {
  assertDebtAmounts(paid, amount);
  return amount - paid;
}

export function formatDebtCode(seq: number): string {
  if (!Number.isSafeInteger(seq) || seq <= 0) {
    throw new RangeError("Debt sequence number must be a positive integer");
  }
  return `D-${String(seq).padStart(4, "0")}`;
}

/** Formats a Date as the calendar date in Asia/Jakarta, e.g. "2026-12-08". */
export function toIsoDate(date: Date): string {
  if (Number.isNaN(date.getTime())) {
    throw new RangeError("Invalid date");
  }

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: JAKARTA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const lookup = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${lookup("year")}-${lookup("month")}-${lookup("day")}`;
}

/**
 * Parses an ISO date ("YYYY-MM-DD") into a Date at UTC midnight for that calendar
 * day, which is what a Postgres `date` column round-trips. Returns null when the
 * value is not a real calendar date.
 */
export function parseDueDate(value: string): Date | null {
  const match = ISO_DATE.exec(value.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(Date.UTC(year, month - 1, day));

  const isRealDate =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;

  return isRealDate ? date : null;
}

/**
 * A debt is overdue when it has a due date earlier than today (both as ISO dates
 * in Asia/Jakarta). Paid debts are not overdue; callers pass status to decide.
 */
export function isOverdue(dueDate: string | null, today: string): boolean {
  if (dueDate === null) return false;
  return dueDate < today;
}
