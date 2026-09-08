# PSP Portal — project context for Claude

Deposit portal for a trading broker. It issues **Whish Pay** links via the **Rival Payments**
API, then forwards each confirmed payment to an external **CRM**, which performs the actual
**MetaTrader 5 (MT5)** credit. This app holds **no MT5 connection of its own** — that was
deliberately removed (see "History" below).

**Stack:** Next.js 14 (App Router, TypeScript) · Prisma · PostgreSQL · Tailwind · JWT-cookie
auth · PWA. Deployed via Docker (`Dockerfile` + `docker-compose.yml`).

This repo (`Aliam-eng/PSP-Portal-MU`) is a **fresh copy** of an earlier `PSP-Portal` repo,
started clean for continued development against a **new/empty database**.

---

## Payment flow (the core of the app)

1. Client opens **`/deposit`** (public, no login) → enters a **trading account number (`login`)**
   and an **amount**.
2. **`POST /api/deposits`** creates a `Transaction`, calls Rival `createPayment` to get a
   `collectUrl` (Whish Pay link), stores `rivalPaymentId`, and redirects the client to pay.
3. Rival does **not** webhook us — settlement is pushed to *their* side. So we **poll**
   Rival's status endpoint, both on the client's return page (`/deposit/return`) and via a
   background sweep (`POST /api/sweep`, protected by `x-cron-secret: $CRON_SECRET`).
4. On status **`PAID`**, `reconcileTransaction` (in `src/lib/flow.ts`) calls
   **`crmDeposit`** → `POST {CRM_URL}/api/rival` with:
   ```json
   { "login": "...", "amount": 0, "transaction_id": "...", "metadata": { /* full Rival payload */ } }
   ```
   A `2xx` means deposited → status becomes **`CREDITED`**; otherwise **`CREDIT_FAILED`**
   (the sweep retries it). The CRM owns the MT5 credit.
5. Both the client status pages and the admin dashboard reflect the status.

**Statuses:** `PENDING → LINK_GENERATED → PAID → CREDITED` (or `CREDIT_FAILED` / `FAILED`).

---

## Key files

- `src/lib/rival.ts` — Rival / Whish Pay adapter (create payment, get status, health). Config
  (API key, base URL, paths) lives in the DB (`ProviderConfig`), editable in admin Settings.
- `src/lib/crm.ts` — CRM client. `POST {CRM_URL}/api/rival`. Sends an **`api-key`** header when
  `CRM_API_KEY` is set. Returns `{ ok, id?, message? }`.
- `src/lib/flow.ts` — `reconcileTransaction` (poll Rival → forward to CRM, **idempotent**) and
  `sweepPending`. Idempotency guard is `if (!tx.crmDepositId)`.
- `src/app/deposit/` — public deposit form, Whish handoff, `return` + `status` pages
  (these two **read the DB**, so they break if the schema is out of sync).
- `src/app/admin/` — `settings` (Rival config only now) and `transactions` dashboards.
- `src/app/api/` — `deposits`, `deposits/[id]/sync`, `sweep`, `config/rival`, `auth`, `account`.
- `prisma/schema.prisma` — data model. `prisma/seed.ts` seeds the admin + Rival config row.

---

## Data model notes (post-refactor naming — important)

The columns were renamed away from any `mt5*` naming. When reading old code/docs/DBs, map:

| Current field                | Was            | Notes |
|------------------------------|----------------|-------|
| `Transaction.login`          | `mt5Login`     | account number entered on the form; sent to CRM as `login` |
| `Transaction.crmDepositId`   | `mt5DealId`    | CRM deposit id; **doubles as the "already deposited" idempotency marker** |
| `Transaction.crmMessage`     | `mt5Message`   | CRM response message |
| `TradingAccount.login`       | `mt5Login`     | |
| *(removed)*                  | `Mt5Config`    | entire model deleted |

`transaction_id` sent to the CRM = `rival.transactionId ?? rivalPaymentId ?? reference`.

---

## Environment variables

- `DATABASE_URL` — Postgres.
- `AUTH_SECRET` — JWT signing key (app refuses to start in prod without a real value).
- `APP_BASE_URL` — public URL, used to build Whish return links (no trailing slash).
- `CRM_URL` — external CRM base URL (no trailing slash). Portal POSTs to `{CRM_URL}/api/rival`.
- `CRM_API_KEY` — sent as the **`api-key`** header on CRM calls (blank = no header).
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — initial admin, seeded on first boot only.
- `CRON_SECRET` — guards `POST /api/sweep`.

`.env` is gitignored. See `.env.example` / `.env.production.example`.

---

## History — what changed from the original PSP-Portal

The original credited MT5 **directly** via a Python "MT5 Manager gateway". That was fully
replaced by the CRM forwarding flow:

- **Removed** all MT5-gateway infrastructure: `src/lib/mt5.ts`, the `gateway/` Python service,
  the JS mock gateway, `/api/config/mt5` routes, the "MT5 Manager gateway" card in admin
  Settings, and the `Mt5Config` model.
- **Added** `src/lib/crm.ts` and wired `flow.ts` to POST confirmed payments to the CRM.
- **Renamed** the `mt5*` columns (see table above) — no `mt5` naming remains in code.
- **Reset** Prisma migrations to a single fresh init (`prisma/migrations/20260624120000_init`).
- **Added** `CRM_API_KEY` → `api-key` header.

---

## Known issues / gotchas (read before deploying or debugging)

- **Migration reset ⇒ fresh DB only.** Because migration history was reset to one init,
  running `prisma migrate deploy` against a DB that *already has the old tables* fails with
  "relation already exists". This repo is intended for a **new/empty Postgres**. To migrate an
  *existing* DB with data instead, do it manually (`ALTER TABLE ... RENAME COLUMN`,
  `DROP TABLE "Mt5Config"`) and reconcile with `prisma migrate resolve`.
- **Prod "Application error: a client-side exception" (bare dark screen).** Seen on the old
  live deploy. Most likely a **DB schema mismatch** (columns renamed but the live DB wasn't
  re-migrated) surfacing on the DB-reading pages `/deposit/return` and `/deposit/status`;
  secondary suspect is stale PWA/CDN cache after a deploy. To diagnose: reproduce in desktop
  Chrome incognito with DevTools console open (incognito rules out cache), or read server logs.
- **No `error.tsx` / `global-error.tsx`** exists, so *every* unhandled error renders that bare
  screen. Adding a friendly error boundary is a good early task.
- **Confirm the CRM's auth header.** We send `api-key`; verify the CRM doesn't actually expect
  `Authorization: Bearer` or `x-api-key`.
- **PWA service worker:** `public/sw.js` is now a self-cleaning, pass-through worker (no
  caching), and `RegisterSW` unregisters old workers — this was added to fix earlier
  stale-asset bugs. Don't reintroduce cache-first asset caching for authenticated pages.

---

## Run locally

```bash
npm install
cp .env.example .env          # set DATABASE_URL, CRM_URL, CRM_API_KEY, AUTH_SECRET
npx prisma migrate dev        # creates tables on a fresh DB
npm run seed                  # admin user + Rival config row
npm run dev                   # http://localhost:3000
```

Deploy (Docker): the container CMD runs `prisma migrate deploy` → optional seed (`RUN_SEED=true`)
→ `npm run start`. Point it at a fresh Postgres and set the env vars above.
