/**
 * Money helpers. Amounts are whole rupiah (IDR) integers greater than zero.
 * Pure functions only: no I/O, no framework imports.
 */

const RUPIAH_PREFIX = /^rp\.?\s*/i;
const SEPARATORS = /[\s.,]/g;

/**
 * Parses a user-typed amount into a whole-rupiah integer.
 * Accepts "Rp50.000", "Rp 50.000", "50,000", "50000".
 * Throws TypeError for non-numeric input and RangeError for values that are not
 * a positive safe integer.
 */
export function parseAmount(input: string): number {
  if (typeof input !== "string") {
    throw new TypeError("Amount must be a string");
  }

  const cleaned = input.trim().replace(RUPIAH_PREFIX, "").replace(SEPARATORS, "");

  if (cleaned === "" || !/^\d+$/.test(cleaned)) {
    throw new TypeError(`Cannot parse amount: ${JSON.stringify(input)}`);
  }

  const value = Number(cleaned);

  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new RangeError(`Amount must be a positive whole rupiah value: ${JSON.stringify(input)}`);
  }

  return value;
}

/** Returns true when parseAmount would accept the input. */
export function isValidAmount(input: string): boolean {
  try {
    parseAmount(input);
    return true;
  } catch {
    return false;
  }
}

/**
 * Formats a rupiah amount the way the PRD shows it: "Rp50.000".
 * Negative values (balances) become "-Rp50.000".
 */
export function formatMoney(amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new TypeError(`Cannot format amount: ${String(amount)}`);
  }

  const rounded = Math.trunc(amount);
  const formatted = new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(Math.abs(rounded));

  return `${rounded < 0 ? "-" : ""}Rp${formatted}`;
}
