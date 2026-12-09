# Guide: Building Nicky Finance Web with OpenCode

A step-by-step guide based on the Nicky Finance Web PRD

## 1. Overview

You set up the accounts and service keys (things an agent cannot do). OpenCode writes the code phase by phase and **never commits**; you review every change and commit it yourself. **One phase = one OpenCode session = one commit made by you.**

The documents and code are in English, but **the app itself is in Indonesian** and **mobile-first**: every screen is built for a 390 px phone first, then widened for desktop.

## 2. Prerequisites

You need:

- Node.js LTS and Git
- A GitHub, Vercel (Hobby), Neon (Free), and Google Cloud account (for OAuth)
- Access to an AI model: an API key from the provider you choose, or OpenCode's own model service

Install OpenCode:

```bash
curl -fsSL https://opencode.ai/install | bash
# or
npm install -g opencode-ai
```

Note: on Windows, OpenCode recommends using WSL. OpenCode currently has two versions (V1 and V2) that use the same `opencode` command and cannot be installed side by side, so follow the install page at opencode.ai/docs for the version you choose.

## 3. Create the Base Project

Create the Next.js skeleton yourself first, then hand the rest to OpenCode. Answer any extra questions with the defaults.

```bash
npx create-next-app@latest nicky-finance --typescript --tailwind --eslint --app
cd nicky-finance
mkdir docs
```

`create-next-app` already runs `git init`. Export the PRD as Markdown and save it as `docs/PRD.md`. Also connect the project to an empty GitHub repo so Vercel can import it.

Also save the CorpScale design system file you were given as `docs/DESIGN.md`. The UI follows it.

## 4. Start OpenCode

```bash
opencode
```

Inside OpenCode:

- `/connect` to connect a model provider
- `/models` to pick a model; use the strongest one you have for planning
- `/init` so OpenCode creates `AGENTS.md`; then replace or extend its contents with the version below, and commit the file

## 5. AGENTS.md (Ready to Paste)

`AGENTS.md` holds the project rules the agent reads in every session. It is short on purpose and points to the PRD.

```md
# Nicky Finance Web

A mobile-first website for tracking savings and receivables for two users.
Main reference: @docs/PRD.md. Do not add features outside the PRD.
Design system: @docs/DESIGN.md (CorpScale).

## Git (important)
- Never run git commit, git push, git add, git stash, git reset, or any command
  that changes git state or history. Leave all changes uncommitted in the working
  tree; the owner reviews the code and makes every commit.
- You may run git status and git diff to inspect changes.
- After finishing a phase, stop, summarize what changed, and wait for review.

## Language
- Code, comments, and docs: English.
- Everything the user sees in the app (labels, buttons, messages, dates,
  currency): Indonesian. Dates and numbers use the id-ID locale.
- Enum values are English; map them to Indonesian labels in one place
  (INCOME = Pemasukan, EXPENSE = Pengeluaran, INVESTMENT = Investasi,
  INVESTMENT_WITHDRAWAL = Pencairan Investasi; UNPAID = Belum Lunas,
  PARTIAL = Sebagian, PAID = Lunas).

## Design
- Follow @docs/DESIGN.md: navy #1E3A5F primary, Noto Serif headings, Inter body,
  JetBrains Mono for codes, 4 px radius on buttons, inputs, and cards (never above
  8 px), subtle shadows, compact data tables on desktop.
- Mobile-first, but every page must also work well on desktop (768 px and up).
- Phones: bottom tab bar, full-screen sheets for forms, cards instead of tables,
  touch targets at least 44 px, amount inputs use inputmode numeric.
- Desktop (768 px and up): left sidebar, data tables, max content width 1120 px.
- Do not build bulk actions or other features the PRD does not list.

## Stack
Next.js (App Router) + TypeScript strict, Tailwind CSS + shadcn/ui, Zod,
Prisma + PostgreSQL (Neon), Auth.js (Google), Vercel Blob, Recharts, Vitest.

## Structure
- app/ : pages and route handlers
- src/domain/ : pure logic with no I/O (money, debt, balance) + tests
- src/db/ : Prisma client and queries
- src/server/ : Server Actions, auth, env config
- prisma/ : schema, migrations, seed

## Business rules (short)
- Categories: Income, Expense, Investment, Investment Withdrawal.
- Balance = Income + Investment Withdrawal - Expense - Investment.
- Invested = Investment - Investment Withdrawal.
- Balance is computed from queries, never stored.
- Debts do not change the balance. Remaining = amount - paid. Status is derived.
- Only the lender may record a debt payment.
- Amounts are whole rupiah > 0.

## Code rules
- TypeScript strict, no any.
- Validate input with Zod on the server; never trust the client.
- Every mutation goes through a Server Action with session and permission checks.
- Business logic lives in src/domain/ and must have Vitest tests.
- Schema changes always go through a Prisma migration.
- Never read or print .env* files. Never commit secrets.

## Commands
- npm run dev, npm run lint, npm run typecheck, npm test

## Way of working
- Do one PRD phase per session.
- Before stopping, run lint, typecheck, and tests, then summarize the changes.
```

## 6. How to Use OpenCode

- **Plan first, then Build.** Press `Tab` to switch between Plan mode (does not change files) and Build mode. Ask for a plan, read it, correct it, then switch to Build.
- **Reference files with `@`**, for example `@docs/PRD.md` or `@prisma/schema.prisma`.
- **You review and commit, not the agent.** `AGENTS.md` forbids OpenCode from running git commands that change anything. After each phase, read the changes with `git diff` (or your editor's source control view), fix or reject what you do not like, then commit it yourself.
- **Keep a safe point.** Because the agent never commits, commit your reviewed work before starting the next big prompt. If a result goes off track, `/undo` reverts the last change, `/redo` replays it, and `git restore` returns files to your last commit.
- **New session each phase.** Project context is already in `AGENTS.md`, the PRD, and the design system.
- **Use images as a UI reference.** Drag a screenshot of the design into the terminal; OpenCode can read images. The design has phone frames for every screen and desktop frames for the main ones.

## 7. Prompts by Phase

Start each phase in Plan mode with the prompt below, then switch to Build once the plan looks right.

**Phase 0: Setup**

```
Read @docs/PRD.md sections 8 and 9. Do Phase 0: install Prisma, Zod, Vitest,
shadcn/ui, Auth.js, @vercel/blob, and Recharts. Create src/server/config.ts that
validates env with Zod. Add test and typecheck scripts. Create the src/domain
modules (money, debt, balance) with unit tests. Do not create any pages.
```

After this phase, deploy to Vercel first so you know the production address (needed for OAuth in section 8).

**Phase 1: Data and auth foundation**

```
Do Phase 1 from @docs/PRD.md. Create prisma/schema.prisma from the PRD appendix,
the initial migration with CHECK constraints, and prisma/seed.ts for the two Google
accounts with their display names. Configure Auth.js with the Google provider; only
emails in the users table may sign in. Build a mobile-first layout with a bottom tab
bar (sidebar from 768 px) and a Dashboard page that shows the balance from a query.
All user-facing text must be in Indonesian.
```

**Phase 2: Transactions**

```
Do Phase 2 from @docs/PRD.md (requirements TRX-1 to TRX-5). Build the add-transaction
form as a full-screen sheet on phones using a Server Action, the transaction list
(cards on phones) with pagination, filters (category, person, date range), note
search, and proof photo upload to Vercel Blob from camera or gallery with
client-side compression. UI text in Indonesian.
```

**Phase 3: Debts**

```
Do Phase 3 from @docs/PRD.md (DEBT-1 to DEBT-9). Build the add-debt form, the debt
list with tabs and grouping by borrower, the overdue marker, recording a partial or
full payment in one prisma.$transaction with a conditional update, the lender-only
rule, and the detail page with payment history. Mobile-first, UI text in Indonesian.
```

**Phase 4: Charts and release**

```
Do Phase 4 from @docs/PRD.md: two Dashboard charts (balance over time, income vs
expenses per month) with Recharts, CSV export (TRX-6), then polish loading and error
states. Check every screen at 360 px and 390 px wide. Do not add other features.
```

## 8. Service Setup (Done by Hand)

| Service | What to do | Result |
| --- | --- | --- |
| Neon | Create a project and copy the pooled connection string | `DATABASE_URL` |
| Google Cloud | Create a Web OAuth client. Redirect URIs: `http://localhost:3000/api/auth/callback/google` and `https://<project-name>.vercel.app/api/auth/callback/google`. Set the consent screen to External and add the two emails as test users | `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` |
| Vercel | Import the GitHub repo, then fill in the environment variables. Create a Blob store from the Storage tab | `BLOB_READ_WRITE_TOKEN` |
| Local | `openssl rand -base64 32` | `AUTH_SECRET` |

Fill `.env.local` (do not commit it) and copy the same values into the Vercel environment variables:

```bash
DATABASE_URL=...
AUTH_SECRET=...
AUTH_GOOGLE_ID=...
AUTH_GOOGLE_SECRET=...
BLOB_READ_WRITE_TOKEN=...
```

Do not paste secret values into prompts, and do not ask the agent to open `.env.local`.

## 9. Checklist for Every Phase

- `npm run lint`, `npm run typecheck`, and `npm test` are green
- Run `npm run dev`, open it at phone width (or on your phone) and also on desktop, and try the flow yourself
- Read the whole diff yourself; the agent has not committed anything, so `git status` should show the changes as uncommitted
- Commit it yourself once you are happy with it
- Phase 1: an unregistered Google account is rejected
- Phase 3: an account that is not the lender cannot record a payment
- Phase 4: deploy to production and sign in from your phone

## 10. If the Agent Goes Off Track

- Go back to Plan mode and point to the relevant PRD section with `@docs/PRD.md`.
- Use `/undo` to revert, or `git restore` if it is too late.
- Say it plainly: do only what is in the PRD, add no other features.
- For a big error, start a new session, paste the error message, and reference the related files.
