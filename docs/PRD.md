# PRD: Nicky Finance Web

**A mobile-first savings and receivables tracker for couples (Next.js + TypeScript)**

Version 1.3 · Draft for review

## 1. Summary

Nicky Finance Web is a **mobile-first** website for a couple to track shared savings (income, expenses, investments) and receivables, meaning money that other people borrowed from one of them. Data lives in PostgreSQL, the app is hosted on Vercel, and every service runs on a free plan with no credit card.

This PRD defines a website built with **Next.js (App Router) + TypeScript**, deliberately narrow: only the essential features for recording transactions and debts. **Product documents are written in English, but the app itself is entirely in Indonesian** (labels, messages, dates, and currency formats). Indonesian UI labels appear in italics in this document.

> Terminology: "Next.ts" is read as Next.js with TypeScript.

### Decisions already made

| Topic | Decision | Impact on this PRD |
| --- | --- | --- |
| Scope | Essential features only | Edit and delete, reminders, dark mode, and PWA are not built |
| Platform | Mobile-first, desktop-ready | The phone layout is designed first; desktop is fully supported (section 7) |
| Design system | CorpScale | The UI follows its colors, type, radii, and components; the file is saved as `docs/DESIGN.md` |
| App language | Indonesian | All user-facing text is Indonesian; documents and code identifiers are English |
| Cost | Rp0: every service on a free plan, no credit card | Free-plan limits are a design requirement (section 8.6) |
| Login | Google (OAuth), limited to two accounts | Allowlist of two Google emails (section 8.3) |
| Display names | Set manually in the `users` table | Names are not taken from the Google profile |
| Hosting | Vercel (Hobby plan) | Serverless; database connections must be pooled (section 8.1) |
| Domain | Default `*.vercel.app` domain | The Google login redirect URI uses that address |
| Database | Free PostgreSQL (Neon Free) | The only data store (section 8.4) |
| ORM | Prisma | Schema and migrations through Prisma (appendix) |
| Proof photos | Vercel Blob (Hobby plan, free) | Photos are compressed on the phone to fit in 1 GB |
| Initial data | Start empty, no import of old data | No migration needed |
| Export and backup | Manual CSV export, no scheduled backup | CSV export doubles as the backup (TRX-6, section 8.4) |
| First-release core | Transactions, debts with payment history, charts, filter and search | Sections 6.2 to 6.4 |

## 2. Business Rules

### 2.1 Business rules

- **Transaction categories (4)**: Income (*Pemasukan*), Expense (*Pengeluaran*), Investment (*Investasi*), Investment Withdrawal (*Pencairan Investasi*).
- **Balance** (*Saldo*): Income and Investment Withdrawal increase it; Expense and Investment decrease it.
- **Invested amount** (*Diinvestasikan*): Investment adds, Investment Withdrawal subtracts, other categories do not change it.
- **Debts are a separate ledger**: recording a debt or its payment does not change the balance.
- **Debt status** is derived from `paid` and `amount`: 0 = Unpaid (*Belum Lunas*), partial = Partial (*Sebagian*), full = Paid (*Lunas*). `paid` can never exceed `amount`.
- **Remaining debt is not stored**; it is always `amount − paid`.
- **Debt code** is shown sequentially as `D-0001`, `D-0002`, and so on.
- **Access**: only the two registered Google accounts can use the system. Both can see all debts, but only the lender can record payments.
- **Validation**: the amount is a whole number of rupiah greater than 0 and accepts typed input such as `Rp50.000`, `50,000`, `50000`; a due date cannot be in the past; the borrower name is 1 to 40 characters.
- **UI language**: Indonesian, casual and friendly.
- **Proof of payment**: an optional photo on transactions and on debt payments.

## 3. Goals and Non-Goals

### 3.1 Goals

1. Track shared savings and receivables on the web, following all business rules in section 2.
2. A dashboard that answers "how much do we have, how much is invested, and who owes how much" on one screen.
3. Fast entry: one transaction in under 15 seconds, on a phone, with one hand.
4. **Mobile-first**: designed for a 390 px phone screen first; it also works well on desktop.
5. **Cost of Rp0**: the whole stack runs on free plans with no credit card, on the `*.vercel.app` domain.
6. Simple and maintainable: no features beyond the core.

### 3.2 Non-Goals

- Not a public multi-user app or SaaS; it stays for one couple.
- No import of old data; the app starts from an empty database.
- No bank or e-wallet integration, and no automatic statement import.
- No currency other than IDR, no native app, and no custom domain.
- Not built: edit and delete, due-date reminders, dark mode, and PWA.

## 4. Users

| Persona | Google account | Main needs |
| --- | --- | --- |
| Person A | `raihanfh305@gmail.com` | Record transactions, watch the balance, manage the receivables they lent |
| Person B | `putrisakti32@gmail.com` | Same as Person A; sees all debts but manages only the debts they recorded |

There is no separate admin role. User identity is determined by an allowlist of two Google accounts.

## 5. Scope

### 5.1 Pages and navigation

| Page (UI label) | Contents |
| --- | --- |
| Login | A *Masuk dengan Google* button; a clear message if the account is not registered |
| Dashboard | Balance, invested amount, total unpaid receivables, latest transactions, charts |
| Transactions (*Transaksi*) | List with filters, search, and pagination; add-transaction form |
| Debts (*Hutang*) | Unpaid / All / Paid tabs grouped by borrower; add-debt form; record payment |
| Debt detail | Debt summary and payment history |

**Navigation:** on phones, a bottom tab bar (*Dashboard*, *Transaksi*, *Hutang*) with a floating add button; forms open as full-screen sheets. From 768 px up, the tab bar becomes a navy left sidebar, lists become compact data tables, and a header add button replaces the floating one.

## 6. Functional Requirements

Priority: **P0** is required for the first release, **P1** should be in the first release.

### 6.1 Authentication

| ID | Requirement | Priority |
| --- | --- | --- |
| AUTH-1 | Users must sign in with a Google account before reaching any page or API, except the login page | P0 |
| AUTH-2 | Only the two Google accounts on the allowlist are allowed; other accounts are rejected with a clear message | P0 |
| AUTH-3 | Each Google account maps to Person A or Person B through the `users` table; internal identity uses the key `A` / `B` | P0 |
| AUTH-4 | Secure session (httpOnly, secure, SameSite cookie) | P0 |
| AUTH-5 | All access checks run on the server (Route Handler / Server Action), not only in the UI | P0 |
| AUTH-6 | Sign out | P0 |

Google login details are in section 8.3.

### 6.2 Dashboard

| ID | Requirement | Priority |
| --- | --- | --- |
| DASH-1 | Show the balance, total invested, and total unpaid receivables | P0 |
| DASH-2 | Show the latest 5 to 10 transactions with a link to the full list | P0 |
| DASH-3 | Two charts: balance over time, and income vs expenses per month | P0 |
| DASH-4 | Data refreshes automatically after a change (cache revalidation) | P0 |

### 6.3 Transactions

| ID | Requirement | Priority |
| --- | --- | --- |
| TRX-1 | Add-transaction form: category (4 choices), amount, optional note, date (defaults to today, can be changed), optional proof photo | P0 |
| TRX-2 | The person who made the transaction is taken automatically from the signed-in Google account | P0 |
| TRX-3 | Amount validation > 0 (whole rupiah) with a parser that accepts `Rp50.000`, `50,000`, `50000`; the amount field opens the numeric keypad on phones | P0 |
| TRX-4 | Transaction list with pagination, newest first, showing date, person, category, amount, note, and proof link; with filters (category, person, date range) and search on the note; on phones, rows appear as cards | P0 |
| TRX-5 | Balance and total invested are computed from all transactions with PostgreSQL queries, with no formula columns | P0 |
| TRX-6 | CSV export for transactions and debts (one file per data type), triggered manually by a signed-in user; serves as a data backup | P1 |

### 6.4 Debts

| ID | Requirement | Priority |
| --- | --- | --- |
| DEBT-1 | Add-debt form: borrower name (1 to 40 characters), amount > 0, optional due date (cannot be in the past), optional note | P0 |
| DEBT-2 | The lender is the signed-in Google account | P0 |
| DEBT-3 | Debt codes run in sequence (`D-0001`, `D-0002`, ...), derived from a unique sequence number in the database | P0 |
| DEBT-4 | Debt list with Unpaid / All / Paid tabs, grouped by borrower (case-insensitive), with a subtotal per borrower and a grand total; on phones, each debt is a card | P0 |
| DEBT-5 | A visual marker for debts past their due date | P0 |
| DEBT-6 | Record a partial or full payment (a *Lunasi penuh* button fills in the remaining amount) in one database transaction: insert a payment row and increase the paid amount; amount > 0 and ≤ remaining; at 0 remaining, status becomes Paid and the paid-off date is set | P0 |
| DEBT-7 | Only the lender can record payments; the other partner sees a disabled button with an explanation | P0 |
| DEBT-8 | Debt detail page: debt summary and payment history (date, amount, recorded by, proof) | P0 |
| DEBT-9 | Optional proof photo on each payment | P1 |

### 6.5 Proof Photos

| ID | Requirement | Priority |
| --- | --- | --- |
| PROOF-1 | Upload a photo (JPEG/PNG/WebP/HEIC), taken with the phone camera or picked from the gallery; 8 MB limit before compression; compressed on the device to about 500 KB; stored in Vercel Blob | P0 |
| PROOF-2 | Proof can be viewed directly in the web app (preview) by signed-in users | P1 |
| PROOF-3 | A failed upload, or a full Blob quota, does not block saving the transaction; the user can continue without proof | P0 |

Storage is covered in section 8.4.

### 6.6 Validation Rules

The following pure functions live in a shared domain module, each with unit tests: `computeStatus`, `remaining`, `isOverdue`, `parseDueDate`, `toIsoDate`, `parseAmount`, `formatMoney`. Validation runs three times: on the client for quick feedback, on the server as the source of truth (a shared Zod schema), and in the database through constraints.

## 7. Non-Functional Requirements

| Category | Requirement |
| --- | --- |
| **Responsive (mobile-first)** | The phone layout (390 × 844) is designed first and is the primary experience: bottom tab bar, touch targets of at least 44 px, full-screen form sheets, card lists instead of tables, and a numeric keypad on amount fields. From 768 px the same pages switch to a left sidebar, compact data tables, and a content width of up to 1120 px. Tested from 360 px wide up to a 1440 px desktop |
| **Cost** | Rp0 per month: every service on a free plan, no credit card (section 8.6) |
| **Performance** | The home page appears in under 2 seconds on 4G. The database sleeps after 5 minutes without activity, so the first query after that can take a few hundred milliseconds longer |
| **Reliability** | Database connections go through connection pooling (suited to serverless); failures are handled with a friendly message and a retry option |
| **Data backup** | Manual CSV export on a regular basis (TRX-6). Neon Free keeps only 6 hours of restore history, so without exports data is not protected beyond that |
| **Data consistency** | Transactional writes (ACID); database constraints (`amount > 0`, `0 <= paid <= amount`) |
| **Security** | See section 8.5 |
| **Language and formats** | The app is in Indonesian; numbers and dates use `id-ID`; time is stored as UTC and shown in Asia/Jakarta |
| **Testability** | Pure domain logic with unit tests |

## 8. Architecture and Technical Decisions

### 8.1 Proposed Stack

| Layer | Choice | Reason |
| --- | --- | --- |
| Framework | Next.js (App Router) + TypeScript strict | As requested; Server Components suit a data-driven dashboard |
| UI | Tailwind CSS (mobile-first breakpoints) + shadcn/ui | Fast, accessible, and themed with the CorpScale design system (docs/DESIGN.md); styles are written for phones first, then widened with `md:` and `lg:` |
| Validation | Zod | The same schema is used on client and server |
| Database | PostgreSQL on Neon, Free plan | Free with no credit card and not paused when idle; 1 GB is plenty for text data from two users |
| ORM and migrations | Prisma | Typed schema and client for TypeScript, managed migrations |
| Authentication | Auth.js with the Google provider | Matches the Google login decision |
| Data fetching | Server Components for reads, Server Actions for writes | Keeps the code simple |
| Charts | Recharts | Lightweight, enough for two dashboard charts |
| Proof photos | Vercel Blob (Hobby) | Free up to 1 GB; same platform as hosting |
| Testing | Vitest | Enough for domain-logic unit tests |
| Hosting | Vercel (Hobby) | Free, preview deployments per branch; personal non-commercial use only |

### 8.2 Project Structure

```
app/
  (auth)/login/
  (app)/
    page.tsx                 # Dashboard + charts
    transactions/page.tsx    # List (filter, search) + add form
    debts/page.tsx           # Debt list + add form
    debts/[id]/page.tsx      # Detail + payment history + record payment
  api/
    auth/[...nextauth]/route.ts
    export/route.ts          # CSV export
    proof/[id]/route.ts      # Serves proof images (session check)
src/
  domain/                    # Pure logic, no I/O
    money.ts  debt.ts  balance.ts
  db/
    client.ts                # Prisma Client (pooled connection)
    queries.ts               # Transaction, debt, and chart queries
  server/
    actions.ts               # addTransaction, addDebt, recordPayment
    auth.ts  config.ts       # Env validated with Zod
  components/
prisma/
  schema.prisma
  migrations/                # Includes CHECK constraints (SQL)
  seed.ts                    # Registers the two Google accounts
tests/
```

The principle: **pure domain in the middle, database at the edge.** Business logic does not import the ORM or Next.js, so it is easy to test and the UI does not need to know how data is stored. Route paths are in English, while page titles and labels shown to users are Indonesian.

### 8.3 Authentication

Login uses **Google OAuth through Auth.js**, limited to two registered Google accounts.

1. The two Google accounts are registered in the `users` table through `prisma/seed.ts`: `raihanfh305@gmail.com` as Person A and `putrisakti32@gmail.com` as Person B. Internal identity uses the stable key `A` / `B`, not the display name or email; display names are filled in manually in the `name` column of the seed, not taken from the Google profile.
2. In the `signIn` callback, the server rejects an account if `email_verified` is not true or its email is not in the `users` table; other users see a message that the account is not registered.
3. The session uses an httpOnly, secure, SameSite=Lax cookie.
4. The Google Cloud OAuth client is a web application with fixed redirect URIs: `https://<project-name>.vercel.app/api/auth/callback/google` for production and `http://localhost:3000/api/auth/callback/google` for development. The OAuth consent screen is External, with both emails registered as test users. Google does not accept pattern-based redirect URIs, so login on Vercel preview deployments is not supported.
5. If one partner changes Google accounts, the email in the `users` table is changed through Prisma Studio or a script; there is no admin page.

### 8.4 Data Storage

**PostgreSQL on Neon (Free plan) is the only data store.** The app starts from an empty database; there is no import of old data.

**Schema (proposed; the full Prisma schema is in the appendix):**

| Model | Main columns | Rules |
| --- | --- | --- |
| `User` | `id`, `email` (unique), `googleSub` (unique), `person` (`A` or `B`, unique), `name` | Two rows, filled by the seed |
| `Transaction` | `id`, `occurredAt`, `person`, `category`, `amount`, `note`, `proofUrl` | `amount > 0`; the balance is not stored |
| `Debt` | `id`, `seq` (unique sequence number, shown as `D-0001`), `lender`, `debtor`, `amount`, `paid`, `dueDate`, `note`, `paidOffAt` | `amount > 0`; `0 <= paid <= amount`; status is derived from `paid` and `amount` |
| `DebtPayment` | `id`, `debtId` (relation to `Debt`), `amount`, `paidAt`, `proofUrl`, `createdBy` | `amount > 0`; one row per payment, forming the history |

**Calculation and writes:**

- Balance = Income + Investment Withdrawal − Expense − Investment. Invested = Investment − Investment Withdrawal. Both come from aggregate queries and are not stored. The charts use per-month aggregate queries and a running balance from the same transactions.
- A debt payment runs in one `prisma.$transaction`: insert a `DebtPayment`, then increase `Debt.paid` with a conditional update (only if `paid + amount <= debt amount`) and set `paidOffAt` when fully paid. The conditional update prevents overpayment even if two requests arrive at once.
- Constraints that Prisma schemas cannot express (`amount > 0`, `0 <= paid <= amount`) are written as SQL in the migration file.
- Connections use Neon's pooled connection string so Vercel functions do not exhaust connections. Amounts are stored as `BigInt` and converted to `number` at the domain boundary.
- Backup: run the manual CSV export (TRX-6) regularly, for example monthly, and keep the files outside Neon. The proof column contains URLs, not the photo files. Neon Free keeps only 6 hours of restore history.

**Proof photos: Vercel Blob (Hobby plan, free).** Photos are compressed on the phone to about 500 KB and uploaded straight from the browser to Blob; the URL is saved in `proofUrl`. The 1 GB quota holds roughly 2,000 photos. The store is private and images are served through a Route Handler that checks the session. If the quota runs out, the transaction is still saved without proof (PROOF-3).

### 8.5 Security

- All secrets (`DATABASE_URL`, the Google OAuth client secret, `BLOB_READ_WRITE_TOKEN`, `AUTH_SECRET`) live only in Vercel environment variables; none starts with `NEXT_PUBLIC_`. `.env` is in `.gitignore` and never enters the repository. Env is validated at boot with Zod.
- All mutations go through a Server Action or Route Handler with session and ownership checks (the lender-only rule) on the server.
- All queries go through Prisma with bound parameters. User text (borrower names, notes) is rendered as plain text; avoid `dangerouslySetInnerHTML`.
- Upload type and size are validated on the server.

### 8.6 Cost and Free-Plan Limits

The whole stack runs on free plans with no credit card. When a limit is exceeded, the service is paused or blocked for a while instead of being billed. Expected usage by two people is far below these limits.

| Service | Plan | Relevant limits | If exceeded |
| --- | --- | --- | --- |
| [Neon](https://neon.com/pricing) (PostgreSQL) | Free | 1 GB storage per project; 100 CU-hours of compute per month; compute sleeps after 5 minutes idle; 6-hour restore history | Writes are blocked (storage) or compute is paused until the next period; no charge |
| [Vercel Blob](https://vercel.com/docs/vercel-blob/usage-and-pricing) | Hobby | 1 GB storage; 10 GB data transfer; 10,000 simple and 2,000 advanced operations per month | Blob is inaccessible until 30 days pass; no charge |
| [Vercel](https://vercel.com/docs/plans/hobby) (hosting) | Hobby | Personal, non-commercial use only | The project is paused when the free quota is exceeded; no charge |

## 9. Implementation Plan

Each phase ends with a green `typecheck`, `lint`, and `test`, plus a short demo on a phone-sized screen.

| Phase | Scope | What you can try |
| --- | --- | --- |
| **0. Setup** (1–2 days) | Next.js repo; Vercel project (Hobby); Neon database (Free); Google OAuth client; Vercel Blob store; tooling (ESLint, Prettier, Vitest); env validation; the `src/domain` module with tests | Repo ready, empty deploy on Vercel, domain tests green |
| **1. Data and auth foundation** (3–5 days) | Prisma schema and migration (including CHECK constraints); seed of two accounts with display names; balance query; Google login with allowlist; mobile-first layout (bottom tab bar on phones, sidebar on desktop) following CorpScale | Login works, Dashboard shows numbers from test data |
| **2. Transactions** (3–4 days) | Add form (full-screen sheet), list with pagination, filter and search, proof upload from camera or gallery | Record, search, and filter transactions |
| **3. Debts** (4–5 days) | Add form, grouped list, partial and full payments, lender-only rule, detail page with payment history | Record a debt and its payments until paid |
| **4. Charts and release** (2–3 days) | Dashboard charts, CSV export, manual test of the main flows on a real phone, production deploy | Release v1.0 |

Estimated total for v1.0: about **3–4 weeks** of one developer's work, assuming the UI follows ready-made components.

## 10. Success Metrics

| Metric | Target |
| --- | --- |
| Feature completeness | All P0 requirements in section 6 work in release v1.0 |
| Data accuracy | Balance, invested amount, and remaining debt match a manual calculation on test data (difference 0) |
| Entry speed | Median time to record one transaction on a phone is under 15 seconds |
| Adoption | Both users record all transactions and debts through the web within 4 weeks of release |
| Cost | Rp0 per month, without exceeding free-plan limits |

## 11. Risks and Mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Free-plan quotas exceeded (Blob 1 GB; Neon 1 GB or 100 CU-hours) | Proof upload or data writes are blocked for a while | Compress photos, keep proof optional, show a clear message in the app |
| The database sleeps after 5 minutes idle | The first query is a few hundred milliseconds slower | Skeleton loading; acceptable for two users |
| Data loss because restore history is only 6 hours | Financial data is lost | Regular manual CSV export, stored outside Neon |
| Database connections run out in a serverless environment | Pages fail to load | Pooled connection string |
| Google login fails (wrong redirect URI, test user not registered, account changed) | Cannot sign in | Test login in production before release; the email in the `users` table can be changed |
| Vercel Hobby is for non-commercial use only | The account could be restricted if used commercially | The app stays for the couple's personal use |

## 12. Additional Decisions

There are no open questions. Final decisions that complete section 1:

1. **Display names** of Person A and Person B are set manually in the `name` column of the `users` table through the seed, not taken from the Google profile.
2. **Manual CSV export** is in the first release (P1) as a data backup; there is no scheduled backup.
3. **Essential features** include charts, filter and search, the debt detail page, and payment history. Edit and delete, due-date reminders, dark mode, and PWA are out of scope.
4. **Language:** documents and code are in English; the app's user-facing text is entirely in Indonesian.
5. **Mobile-first, desktop-ready:** screens are designed on a 390 px phone frame first and also adapted to desktop (sidebar and data tables from 768 px).
6. **Design system:** the UI follows CorpScale (`docs/DESIGN.md`): navy primary, Noto Serif headings, Inter body, and a 4 px radius on components. Status text colors are slightly darker than the palette values so they stay readable. The system's bulk actions are not built because this PRD does not list them.
7. **Git:** AI coding agents never commit; the owner reviews the code and makes every commit.

## 13. Appendix: Data Schema

**Prisma schema (proposed):**

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL") // pooled connection string from Neon
}

enum Person {
  A
  B
}

enum Category {
  INCOME
  EXPENSE
  INVESTMENT
  INVESTMENT_WITHDRAWAL
}

model User {
  id        String  @id @default(uuid())
  email     String  @unique
  googleSub String? @unique
  person    Person  @unique
  name      String
}

model Transaction {
  id         String   @id @default(uuid())
  occurredAt DateTime
  person     Person
  category   Category
  amount     BigInt   // > 0, CHECK in the SQL migration
  note       String   @default("")
  proofUrl   String?
  createdAt  DateTime @default(now())

  @@index([occurredAt])
}

model Debt {
  id        String        @id @default(uuid())
  seq       Int           @unique @default(autoincrement()) // shown as D-0001
  createdAt DateTime      @default(now())
  lender    Person
  debtor    String        // 1-40 characters
  amount    BigInt        // > 0, CHECK in the SQL migration
  paid      BigInt        @default(0) // 0 <= paid <= amount, CHECK in the SQL migration
  dueDate   DateTime?     @db.Date
  note      String        @default("")
  paidOffAt DateTime?
  payments  DebtPayment[]
}

model DebtPayment {
  id        String   @id @default(uuid())
  debt      Debt     @relation(fields: [debtId], references: [id])
  debtId    String
  amount    BigInt   // > 0, CHECK in the SQL migration
  paidAt    DateTime @default(now())
  proofUrl  String?
  createdBy Person

  @@index([debtId])
}
```

**Domain model in code (TypeScript):**

```ts
type PersonKey = "A" | "B";
type Category = "INCOME" | "EXPENSE" | "INVESTMENT" | "INVESTMENT_WITHDRAWAL";
type DebtStatus = "UNPAID" | "PARTIAL" | "PAID"; // shown as Belum Lunas / Sebagian / Lunas

interface Transaction {
  id: string;              // uuid
  occurredAt: string;      // ISO timestamp
  person: PersonKey;
  category: Category;
  amount: number;          // IDR, integer > 0
  note: string;
  proofUrl: string | null;
}

interface Debt {
  id: string;
  code: string;            // "D-0007", derived from seq
  createdAt: string;
  lender: PersonKey;
  debtor: string;
  amount: number;
  paid: number;
  status: DebtStatus;      // derived from paid and amount
  dueDate: string | null;  // ISO date
  note: string;
  paidOffAt: string | null;
}

interface DebtPayment {
  id: string;
  debtId: string;
  amount: number;
  paidAt: string;
  proofUrl: string | null;
  createdBy: PersonKey;
}
```

## 14. Sources

Accessed on November 7, 2026:

- [Neon: plans, free limits, and FAQ](https://neon.com/pricing)
- [Vercel Blob: pricing and limits](https://vercel.com/docs/vercel-blob/usage-and-pricing)
- [Vercel Hobby plan](https://vercel.com/docs/plans/hobby)
