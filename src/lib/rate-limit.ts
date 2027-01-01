/**
 * Allows `limit` calls per window, counted for the whole process.
 * It is global on purpose: a per-IP limit relies on a header that callers can fake,
 * and what we protect is the total cost of the provider.
 */
export function createRateLimiter(limit: number, windowMs: number, now = Date.now) {
  let windowStart = now();
  let used = 0;

  /** Returns 0 if the call is allowed, or the seconds to wait. */
  return function secondsToWait(): number {
    const time = now();
    if (time - windowStart >= windowMs) {
      windowStart = time;
      used = 0;
    }
    if (used < limit) {
      used += 1;
      return 0;
    }
    return Math.ceil((windowStart + windowMs - time) / 1000);
  };
}
