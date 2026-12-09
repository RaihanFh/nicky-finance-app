import { computeBalance, computeInvested, type TransactionCategory } from "../domain/balance";
import { prisma } from "./client";

/** Amounts are stored as BigInt; they become numbers only at this boundary. */
function toAmount(value: bigint | null | undefined): number {
  return value === null || value === undefined ? 0 : Number(value);
}

export interface DashboardTotals {
  balance: number;
  invested: number;
  unpaidReceivables: number;
}

export interface LatestTransaction {
  id: string;
  occurredAt: string;
  person: string;
  category: TransactionCategory;
  amount: number;
  note: string;
}

/**
 * Balance and invested come from aggregate queries, never from stored totals
 * (TRX-5). Receivables are a separate ledger and never affect the balance.
 */
export async function getDashboardTotals(): Promise<DashboardTotals> {
  const [grouped, debts] = await Promise.all([
    prisma.transaction.groupBy({
      by: ["category"],
      _sum: { amount: true },
    }),
    prisma.debt.aggregate({
      _sum: { amount: true, paid: true },
    }),
  ]);

  const entries = grouped.map((row) => ({
    category: row.category,
    amount: toAmount(row._sum.amount),
  }));

  return {
    balance: computeBalance(entries),
    invested: computeInvested(entries),
    unpaidReceivables: toAmount(debts._sum.amount) - toAmount(debts._sum.paid),
  };
}

export async function getLatestTransactions(limit = 5): Promise<LatestTransaction[]> {
  const rows = await prisma.transaction.findMany({
    orderBy: { occurredAt: "desc" },
    take: limit,
    select: {
      id: true,
      occurredAt: true,
      person: true,
      category: true,
      amount: true,
      note: true,
    },
  });

  return rows.map((row) => ({
    id: row.id,
    occurredAt: row.occurredAt.toISOString(),
    person: row.person,
    category: row.category,
    amount: toAmount(row.amount),
    note: row.note,
  }));
}
