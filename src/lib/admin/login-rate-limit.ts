import { createSlidingWindowLimiter } from "@/lib/enquiry-rate-limit";

/**
 * The admin login is an unauthenticated POST, so it is rate-limited per source
 * and per email before the password is checked. Eight attempts per ten minutes
 * is generous for one operator and useless for a guesser. The counter is
 * in-process, like the enquiry limiter, and the platform WAF is the shared
 * backstop (Stage 17).
 */
export const loginAttemptsPerWindow = 8;
export const loginWindowMs = 10 * 60_000;

const limiter = createSlidingWindowLimiter({
  limit: loginAttemptsPerWindow,
  windowMs: loginWindowMs,
});

export function checkLoginRateLimit({ ip, email }: { ip: string; email: string }): boolean {
  const sourceOk = limiter.check(`ip:${ip}`);
  const identityOk = limiter.check(`email:${email.trim().toLowerCase()}`);
  return sourceOk && identityOk;
}
