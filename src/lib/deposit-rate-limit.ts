// Per-IP rate limit for the PUBLIC deposit endpoint.
// One new payment link per IP per minute (tunable via DEPOSIT_MAX_PER_MIN).
// In-memory — correct for our single web process. Use Redis for multiple nodes.

const MAX_PER_MIN = Number(process.env.DEPOSIT_MAX_PER_MIN || 1);
const WINDOW_MS = 60_000;

type Bucket = { tokens: number; updated: number };
const buckets = new Map<string, Bucket>();

// Light housekeeping so the map can't grow unbounded across many client IPs.
let lastSweep = Date.now();
const SWEEP_EVERY_MS = 5 * 60_000;
function maybeSweep(now: number) {
  if (now - lastSweep < SWEEP_EVERY_MS) return;
  lastSweep = now;
  for (const [ip, b] of buckets) {
    if (b.tokens >= MAX_PER_MIN && now - b.updated > SWEEP_EVERY_MS) buckets.delete(ip);
  }
}

export type RateResult = { ok: true } | { ok: false; retryAfter: number };

export function depositRateLimit(ip: string): RateResult {
  const now = Date.now();
  maybeSweep(now);

  let b = buckets.get(ip);
  if (!b) {
    b = { tokens: MAX_PER_MIN, updated: now };
    buckets.set(ip, b);
  }
  // Refill proportionally to elapsed time (caps at MAX_PER_MIN).
  b.tokens = Math.min(MAX_PER_MIN, b.tokens + ((now - b.updated) / WINDOW_MS) * MAX_PER_MIN);
  b.updated = now;

  if (b.tokens < 1) {
    const retryAfter = Math.max(1, Math.ceil(((1 - b.tokens) / MAX_PER_MIN) * 60));
    return { ok: false, retryAfter };
  }
  b.tokens -= 1;
  return { ok: true };
}
