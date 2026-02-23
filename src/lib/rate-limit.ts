/**
 * Jednoduchý in-memory rate limiter pro API endpoint.
 * Omezuje na `maxRequests` požadavků za `windowMs` milisekund per IP.
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

const MAX_REQUESTS = 20;
const WINDOW_MS = 60_000; // 1 minuta

/** Čistí expirované záznamy periodicky */
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store) {
    if (now > entry.resetAt) {
      store.delete(key);
    }
  }
}, 30_000);

/**
 * Zkontroluje rate limit pro daný klíč (typicky IP adresu).
 * Vrací { allowed: true } nebo { allowed: false, retryAfterMs }.
 */
export function checkRateLimit(key: string): { allowed: true } | { allowed: false; retryAfterMs: number } {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true };
  }

  if (entry.count >= MAX_REQUESTS) {
    return { allowed: false, retryAfterMs: entry.resetAt - now };
  }

  entry.count++;
  return { allowed: true };
}
