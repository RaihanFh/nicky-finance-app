/**
 * Balance helpers. These mirror the PostgreSQL aggregate queries so the numbers
 * can be verified in unit tests; the app always reads the totals from the database.
 * Pure functions only: no I/O, no framework imports.
 */

export type TransactionCategory =
  | "INCOME"
  | "EXPENSE"
  | "INVESTMENT"
  | "INVESTMENT_WITHDRAWAL";

export interface AmountEntry {
  category: TransactionCategory;
  amount: number;
}

/** Income and Investment Withdrawal increase the balance; Expense and Investment decrease it. */
export function signedAmount(category: TransactionCategory, amount: number): number {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new RangeError("Transaction amount must be a non-negative number");
  }

  switch (category) {
    case "INCOME":
      return amount;
    case "INVESTMENT_WITHDRAWAL":
      return amount;
    case "EXPENSE":
      return -amount;
    case "INVESTMENT":
      return -amount;
    default:
      throw new RangeError(`Unknown category: ${String(category)}`);
  }
}

/** Balance = Income + Investment Withdrawal - Expense - Investment. */
export function computeBalance(entries: readonly AmountEntry[]): number {
  return entries.reduce((total, entry) => total + signedAmount(entry.category, entry.amount), 0);
}

/** Invested = Investment - Investment Withdrawal. */
export function computeInvested(entries: readonly AmountEntry[]): number {
  return entries.reduce((total, entry) => {
    signedAmount(entry.category, entry.amount);

    if (entry.category === "INVESTMENT") return total + entry.amount;
    if (entry.category === "INVESTMENT_WITHDRAWAL") return total - entry.amount;
    return total;
  }, 0);
}
