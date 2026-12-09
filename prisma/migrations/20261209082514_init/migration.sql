-- CreateEnum
CREATE TYPE "Person" AS ENUM ('A', 'B');

-- CreateEnum
CREATE TYPE "Category" AS ENUM ('INCOME', 'EXPENSE', 'INVESTMENT', 'INVESTMENT_WITHDRAWAL');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "googleSub" TEXT,
    "person" "Person" NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Transaction" (
    "id" TEXT NOT NULL,
    "occurredAt" TIMESTAMP(3) NOT NULL,
    "person" "Person" NOT NULL,
    "category" "Category" NOT NULL,
    "amount" BIGINT NOT NULL,
    "note" TEXT NOT NULL DEFAULT '',
    "proofUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Transaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Debt" (
    "id" TEXT NOT NULL,
    "seq" SERIAL NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lender" "Person" NOT NULL,
    "debtor" TEXT NOT NULL,
    "amount" BIGINT NOT NULL,
    "paid" BIGINT NOT NULL DEFAULT 0,
    "dueDate" DATE,
    "note" TEXT NOT NULL DEFAULT '',
    "paidOffAt" TIMESTAMP(3),

    CONSTRAINT "Debt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DebtPayment" (
    "id" TEXT NOT NULL,
    "debtId" TEXT NOT NULL,
    "amount" BIGINT NOT NULL,
    "paidAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "proofUrl" TEXT,
    "createdBy" "Person" NOT NULL,

    CONSTRAINT "DebtPayment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_googleSub_key" ON "User"("googleSub");

-- CreateIndex
CREATE UNIQUE INDEX "User_person_key" ON "User"("person");

-- CreateIndex
CREATE INDEX "Transaction_occurredAt_idx" ON "Transaction"("occurredAt");

-- CreateIndex
CREATE UNIQUE INDEX "Debt_seq_key" ON "Debt"("seq");

-- CreateIndex
CREATE INDEX "Debt_lender_idx" ON "Debt"("lender");

-- CreateIndex
CREATE INDEX "DebtPayment_debtId_idx" ON "DebtPayment"("debtId");

-- AddForeignKey
ALTER TABLE "DebtPayment" ADD CONSTRAINT "DebtPayment_debtId_fkey" FOREIGN KEY ("debtId") REFERENCES "Debt"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- CHECK constraints: business rules that the Prisma schema cannot express (PRD 8.4).
-- Amounts are whole rupiah greater than zero.
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_amount_positive" CHECK ("amount" > 0);

ALTER TABLE "Debt" ADD CONSTRAINT "Debt_amount_positive" CHECK ("amount" > 0);
ALTER TABLE "Debt" ADD CONSTRAINT "Debt_paid_within_amount" CHECK ("paid" >= 0 AND "paid" <= "amount");
ALTER TABLE "Debt" ADD CONSTRAINT "Debt_debtor_name_length" CHECK (char_length("debtor") BETWEEN 1 AND 40);

ALTER TABLE "DebtPayment" ADD CONSTRAINT "DebtPayment_amount_positive" CHECK ("amount" > 0);
