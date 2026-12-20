import { describe, expect, it } from "vitest";
import {
  clientIpFromHeaders,
  evaluateSubmissionGuards,
  isReferenceCollision,
  minimumFillTimeMs,
} from "./enquiry-guards";

const now = Date.UTC(2026, 11, 17, 10, 0, 0);

describe("evaluateSubmissionGuards", () => {
  it("rejects a filled honeypot", () => {
    const result = evaluateSubmissionGuards({ honeypot: "https://spam", startedAt: now - 5000, now });
    expect(result).toEqual({ ok: false, reason: "honeypot" });
  });

  it("ignores a whitespace-only honeypot", () => {
    const result = evaluateSubmissionGuards({ honeypot: "   ", startedAt: now - 5000, now });
    expect(result.ok).toBe(true);
  });

  it("rejects one millisecond before the minimum fill time", () => {
    const result = evaluateSubmissionGuards({
      honeypot: "",
      startedAt: now - (minimumFillTimeMs - 1),
      now,
    });
    expect(result).toEqual({ ok: false, reason: "time-trap" });
  });

  it("allows exactly the minimum fill time", () => {
    const result = evaluateSubmissionGuards({ honeypot: "", startedAt: now - minimumFillTimeMs, now });
    expect(result.ok).toBe(true);
  });

  it("allows one millisecond after the minimum fill time", () => {
    const result = evaluateSubmissionGuards({
      honeypot: "",
      startedAt: now - (minimumFillTimeMs + 1),
      now,
    });
    expect(result.ok).toBe(true);
  });

  it("rejects a missing, non-finite or future timestamp", () => {
    for (const startedAt of [0, -1, Number.NaN, Number.POSITIVE_INFINITY, now + 1]) {
      expect(evaluateSubmissionGuards({ honeypot: "", startedAt, now }).ok).toBe(false);
    }
  });

  it("returns the submission instant, not the browser's timestamp", () => {
    const result = evaluateSubmissionGuards({ honeypot: "", startedAt: now - 5000, now });
    expect(result.ok && result.submittedAt.getTime() === now).toBe(true);
  });
});

describe("isReferenceCollision", () => {
  it("accepts the reference index only", () => {
    expect(
      isReferenceCollision({
        code: "23505",
        message: 'duplicate key value violates unique constraint "enquiry_reference_key"',
      }),
    ).toBe(true);
    expect(isReferenceCollision({ code: "23505", constraint: "enquiry_reference_key" })).toBe(true);
  });

  it("rejects other unique violations and other errors", () => {
    expect(isReferenceCollision({ code: "23505", message: 'constraint "enquiry_email_key"' })).toBe(false);
    expect(isReferenceCollision({ code: "23503", message: "enquiry_reference_key" })).toBe(false);
    expect(isReferenceCollision(null)).toBe(false);
    expect(isReferenceCollision("23505")).toBe(false);
  });
});

describe("clientIpFromHeaders", () => {
  it("takes the first hop", () => {
    expect(clientIpFromHeaders("203.0.113.7, 10.0.0.1")).toBe("203.0.113.7");
    expect(clientIpFromHeaders(" 203.0.113.7 ")).toBe("203.0.113.7");
  });

  it("falls back to the real-ip header, then to unknown", () => {
    expect(clientIpFromHeaders(null, "198.51.100.4")).toBe("198.51.100.4");
    expect(clientIpFromHeaders("", "")).toBe("unknown");
    expect(clientIpFromHeaders(null)).toBe("unknown");
  });
});
