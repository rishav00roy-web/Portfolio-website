/*
 * A small fixed-window rate limiter for the chat API, kept in memory.
 *
 * Each serverless instance keeps its own counts, so a determined visitor
 * spread across many warm instances gets a little more than the limit. That
 * is fine for its job here: stopping one person (or one script) from looping
 * the chat and draining Groq credits. The caps on message and conversation
 * size in the route do the rest.
 */

type Window = { count: number; resetAt: number };

const buckets = new Map<string, Window>();
const MAX_KEYS = 5000;

function sweep(now: number) {
  for (const [key, w] of buckets) if (w.resetAt <= now) buckets.delete(key);
  // Still too many live keys (a flood of spoofed addresses): start over.
  if (buckets.size > MAX_KEYS) buckets.clear();
}

/**
 * Count one hit against `key`. Returns whether it is allowed and, when it
 * is not, how many seconds until the window resets.
 */
export function hit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (buckets.size > MAX_KEYS) sweep(now);

  let w = buckets.get(key);
  if (!w || w.resetAt <= now) {
    w = { count: 0, resetAt: now + windowMs };
    buckets.set(key, w);
  }
  w.count += 1;
  return {
    ok: w.count <= limit,
    retryAfter: Math.max(1, Math.ceil((w.resetAt - now) / 1000)),
  };
}

/** The visitor's address as Vercel (or a local dev server) reports it. */
export function clientIp(req: Request) {
  const h = req.headers;
  const forwarded = h.get("x-vercel-forwarded-for") ?? h.get("x-forwarded-for") ?? h.get("x-real-ip");
  return forwarded?.split(",")[0]?.trim() || "unknown";
}
