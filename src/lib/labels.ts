/**
 * The one place English enum values become Indonesian UI text (PRD: the app is
 * entirely in Indonesian, the code and enums stay English).
 */

export const categoryLabels = {
  INCOME: "Pemasukan",
  EXPENSE: "Pengeluaran",
  INVESTMENT: "Investasi",
  INVESTMENT_WITHDRAWAL: "Pencairan Investasi",
} as const;

export const personLabels = {
  A: "Afiizh",
  B: "Uti",
} as const;

export const debtStatusLabels = {
  UNPAID: "Belum Lunas",
  PARTIAL: "Sebagian",
  PAID: "Lunas",
} as const;
