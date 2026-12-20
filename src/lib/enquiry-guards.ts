/**
 * Submission guards that run before validation.
 *
 * The honeypot is a field no person sees or tabs into. The time trap rejects a
 * payload that arrives faster than a human can cross five steps. Both reject
 * silently with the same generic failure the client shows for a server error,
 * so a bot learns nothing from the response.
 */
export const minimumFillTimeMs = 3000;

export type SubmissionGuardResult =
  | { ok: true; submittedAt: Date }
  | { ok: false; reason: "honeypot" | "time-trap" };

export function evaluateSubmissionGuards({
  honeypot,
  startedAt,
  now,
  minimumFillMs = minimumFillTimeMs,
}: {
  honeypot: string;
  startedAt: number;
  now: number;
  minimumFillMs?: number;
}): SubmissionGuardResult {
  if (honeypot.trim().length > 0) return { ok: false, reason: "honeypot" };

  if (!Number.isFinite(startedAt) || startedAt <= 0 || startedAt > now) {
    return { ok: false, reason: "time-trap" };
  }

  if (now - startedAt < minimumFillMs) return { ok: false, reason: "time-trap" };

  return { ok: true, submittedAt: new Date(now) };
}

/**
 * A unique violation can only be retried when it is the reference index. Any
 * other constraint failure is a real error. Kept here rather than in the
 * server-only module so it can be unit-tested.
 */
export function isReferenceCollision(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const candidate = error as {
    code?: unknown;
    message?: unknown;
    detail?: unknown;
    constraint?: unknown;
  };
  if (candidate.code !== "23505") return false;

  const haystack = [candidate.message, candidate.detail, candidate.constraint]
    .filter((value): value is string => typeof value === "string")
    .join(" ");
  return haystack.includes("enquiry_reference");
}

/**
 * Proxy headers are supplied by the platform in production. The first value is
 * the client. On a self-managed origin this header is spoofable; the platform
 * WAF is the shared backstop (Stage 17).
 */
export function clientIpFromHeaders(forwardedFor: string | null, realIp?: string | null): string {
  const first = forwardedFor?.split(",")[0]?.trim();
  if (first) return first;
  const fallback = realIp?.trim();
  return fallback && fallback.length > 0 ? fallback : "unknown";
}
