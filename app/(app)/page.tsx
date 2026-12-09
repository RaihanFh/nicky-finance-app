import { Suspense } from "react";

import { formatMoney } from "@/src/domain/money";
import { getDashboardTotals, getLatestTransactions } from "@/src/db/queries";
import { formatDateId } from "@/src/lib/format";
import { categoryLabels, personLabels } from "@/src/lib/labels";
import { requireSession } from "@/src/server/session";

const positiveCategories = new Set(["INCOME", "INVESTMENT_WITHDRAWAL"]);

function SummaryCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-md border bg-card p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
      <p className="mt-2 font-heading text-2xl font-bold text-primary tabular-nums">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

async function DashboardContent() {
  const user = await requireSession();
  const [totals, latest] = await Promise.all([getDashboardTotals(), getLatestTransactions(5)]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-heading text-2xl font-bold text-primary">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Halo {user.name}, ini ringkasan keuangan kalian berdua.
        </p>
      </header>

      <section aria-label="Ringkasan" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard label="Saldo" value={formatMoney(totals.balance)} />
        <SummaryCard label="Diinvestasikan" value={formatMoney(totals.invested)} />
        <SummaryCard
          label="Piutang Belum Lunas"
          value={formatMoney(totals.unpaidReceivables)}
          hint="Tidak memengaruhi saldo"
        />
      </section>

      <section aria-labelledby="transaksi-terbaru">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 id="transaksi-terbaru" className="font-heading text-lg font-semibold text-primary">
            Transaksi Terbaru
          </h2>
        </div>

        {latest.length === 0 ? (
          <div className="rounded-md border border-dashed bg-card px-4 py-10 text-center">
            <p className="text-sm font-medium text-foreground">Belum ada transaksi</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Transaksi yang kalian catat akan muncul di sini.
            </p>
          </div>
        ) : (
          <ul className="divide-y overflow-hidden rounded-md border bg-card">
            {latest.map((transaction) => {
              const isPositive = positiveCategories.has(transaction.category);
              return (
                <li
                  key={transaction.id}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {categoryLabels[transaction.category]}
                      {transaction.note ? (
                        <span className="font-normal text-muted-foreground">
                          {" "}
                          · {transaction.note}
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatDateId(transaction.occurredAt)} ·{" "}
                      {personLabels[transaction.person as "A" | "B"]}
                    </p>
                  </div>
                  <p
                    className={`shrink-0 text-sm font-semibold tabular-nums ${
                      isPositive ? "text-success" : "text-foreground"
                    }`}
                  >
                    {isPositive ? "+" : "−"}
                    {formatMoney(transaction.amount)}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-hidden>
      <div className="h-8 w-40 animate-pulse rounded bg-muted" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div key={index} className="h-24 animate-pulse rounded-md border bg-card" />
        ))}
      </div>
      <div className="h-40 animate-pulse rounded-md border bg-card" />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
