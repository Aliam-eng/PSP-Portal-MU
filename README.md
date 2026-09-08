# PSP Portal

Deposit portal that issues **Whish Pay** links via the **Rival Payments** API and forwards
each paid deposit to an external **CRM**, which credits the client's **MetaTrader 5** account.

## Flow

1. Client logs in → **New deposit** → picks a **trading account** → enters an **amount**.
2. Backend creates a `Transaction` and calls Rival `POST /v1/integrations/whish/payments`
   to get a **`collectUrl`** (the Whish Pay link) → client is redirected there to pay.
3. Rival does **not** call us back — settlement is pushed to *their* CRM. So we **poll**
   `GET /v1/integrations/whish/payments/{externalId}` (on the client's return page and via a
   background sweep) to detect `PAID`.
4. On `PAID`, we **POST the deposit to the CRM** (`{CRM_URL}/api/rival` with `login`, `amount`,
   `transaction_id`, and the full Rival payload as `metadata`). A `2xx` means the CRM accepted
   it → status becomes `CREDITED` (with the CRM deposit id), or `CREDIT_FAILED` if the call
   fails. The CRM owns the actual MT5 credit, so this app holds no MT5 connection.
5. Both client and technical dashboards show each transaction's status (done / not / failed).

Statuses: `PENDING → LINK_GENERATED → PAID → CREDITED` (or `CREDIT_FAILED` / `FAILED`).

## Two dashboards

- **/admin/settings** (TECHNICAL role) — Rival **API key** (`tsk_...` Bearer) + **base URL** /
  endpoint paths, with a *Test connection*.
- **/admin/transactions** (TECHNICAL role) — all deposits, filters, per-row **Sync**, and
  **Sync all pending**.

## Stack

Next.js 14 (App Router, TS) · Prisma · PostgreSQL · Tailwind · JWT-cookie auth · PWA.

## Run locally

Needs a PostgreSQL instance. Use your own and set `DATABASE_URL` in `.env`, or run the
bundled one: `docker compose up -d` (Postgres on :5432, creds in docker-compose.yml).

```bash
npm install
cp .env.example .env          # set DATABASE_URL, and CRM_URL to your CRM base URL
npx prisma migrate dev        # creates the DB + tables (or: prisma migrate deploy)
npm run seed                  # demo users + config
npm run dev                   # app on :3000
```

Demo logins (password `password123`):
- `admin@psp.local` — TECHNICAL (dashboards)
- `client@psp.local` — CLIENT (deposit form), has two trading accounts seeded

Then in **/admin/settings**:
- Rival: paste your company key (`tsk_...`), tick *Enabled*, Save.

## Deploy with Docker

Full stack (Postgres + app) via Compose:

```bash
# set a real secret + initial admin password + the CRM URL first
export AUTH_SECRET="$(openssl rand -hex 32)"
export ADMIN_PASSWORD="a-strong-password"
export CRM_URL="https://crm.example.com"
docker compose up -d --build
```

This builds the app image ([Dockerfile](Dockerfile)), starts Postgres, waits for it to be
healthy, runs `prisma migrate deploy`, seeds the **initial admin** (from `ADMIN_EMAIL` /
`ADMIN_PASSWORD`, first boot only), then serves on **http://localhost:3000**.

- Admin signs in at `/login` and **changes the password from Settings → Account**.
- To deploy the app against a **managed Postgres**, build the image and set `DATABASE_URL`,
  `AUTH_SECRET`, `APP_BASE_URL`, `CRM_URL` in your platform's env (skip the `db` service).

## Production notes

- **Database:** PostgreSQL. Set `DATABASE_URL` and run `prisma migrate deploy` on deploy.
  Role/Status are plain strings; promote to Postgres enums later if you want DB-level checks.
- **CRM:** set `CRM_URL` (no trailing slash). On a confirmed payment the portal POSTs to
  `{CRM_URL}/api/rival` — `{ login, amount, transaction_id, metadata }`. A non-2xx leaves the
  transaction `CREDIT_FAILED`, which the sweep retries. The CRM performs the MT5 credit.
- **Reconciliation:** schedule `POST /api/sweep` (cron / Vercel cron) with header
  `x-cron-secret: $CRON_SECRET` to catch payments where the customer never returns.
- **Secrets:** set a strong `AUTH_SECRET`; set `APP_BASE_URL` to the public URL (used for
  Whish success/failure redirects).

## Key files

- [src/lib/rival.ts](src/lib/rival.ts) — Rival/Whish Pay adapter (create / status / health)
- [src/lib/crm.ts](src/lib/crm.ts) — CRM client (`POST {CRM_URL}/api/rival`)
- [src/lib/flow.ts](src/lib/flow.ts) — reconcile (poll PAID → forward to CRM), idempotent
- [src/app/deposit/](src/app/deposit/) — client form, Whish handoff, return/status page
- [src/app/admin/](src/app/admin/) — settings + transactions dashboards
