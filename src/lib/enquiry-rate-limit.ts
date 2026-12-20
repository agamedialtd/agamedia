/**
 * A sliding-window limiter. Each failed attempt is recorded too, so a burst
 * cannot keep the window full of successful hits and then reset.
 *
 * Counts live in this process. On a serverless platform with several
 * instances, each instance counts separately; the platform's own WAF is the
 * shared backstop (Stage 17). This limiter is the application-level floor and
 * is unit-tested with an injected clock.
 */
export const enquirySubmissionsPerMinute = 5;
export const enquiryRateWindowMs = 60_000;

export type SlidingWindowLimiter = {
  check(key: string): boolean;
};

export function createSlidingWindowLimiter({
  limit,
  windowMs,
  now = () => Date.now(),
  maxKeys = 10_000,
}: {
  limit: number;
  windowMs: number;
  now?: () => number;
  maxKeys?: number;
}): SlidingWindowLimiter {
  const hits = new Map<string, number[]>();

  return {
    check(key: string): boolean {
      const at = now();
      const cutoff = at - windowMs;
      const recent = (hits.get(key) ?? []).filter((timestamp) => timestamp > cutoff);

      if (recent.length >= limit) {
        /* A blocked attempt is recorded too, so hammering the endpoint keeps
           the window full instead of resetting it. */
        recent.push(at);
        hits.set(key, recent);
        return false;
      }

      recent.push(at);
      hits.set(key, recent);

      if (hits.size > maxKeys) {
        for (const [candidate, timestamps] of hits) {
          if (timestamps.every((timestamp) => timestamp <= cutoff)) hits.delete(candidate);
        }
      }

      return true;
    },
  };
}

const submissionLimiter = createSlidingWindowLimiter({
  limit: enquirySubmissionsPerMinute,
  windowMs: enquiryRateWindowMs,
});

export type EnquiryRateLimitResult = { ok: true } | { ok: false; scope: "ip" | "email" };

/** The source limit is applied before parsing, so invalid payloads are limited too. */
export function checkEnquiryIpRateLimit(ip: string): EnquiryRateLimitResult {
  return submissionLimiter.check(`ip:${ip}`) ? { ok: true } : { ok: false, scope: "ip" };
}

/** The identity limit needs a parsed, valid email address. */
export function checkEnquiryEmailRateLimit(email: string): EnquiryRateLimitResult {
  return submissionLimiter.check(`email:${email.trim().toLowerCase()}`)
    ? { ok: true }
    : { ok: false, scope: "email" };
}
