import { describe, expect, it } from "vitest";
import { formatDateTime, formatPublishedDate } from "./dates";

describe("formatPublishedDate", () => {
  it("uses the British format", () => {
    expect(formatPublishedDate(new Date("2026-12-17T09:30:00.000Z"))).toBe("17 December 2026");
  });

  it("does not shift the day in UTC", () => {
    expect(formatPublishedDate(new Date("2026-01-01T00:00:00.000Z"))).toBe("1 January 2026");
    expect(formatPublishedDate(new Date("2026-01-01T23:59:59.000Z"))).toBe("1 January 2026");
  });
});

describe("formatDateTime", () => {
  it("includes a 24-hour time in UTC", () => {
    expect(formatDateTime(new Date("2026-12-17T09:05:00.000Z"))).toBe("17 Dec 2026, 09:05");
  });

  it("uses midnight as 00:00, not 24:00", () => {
    expect(formatDateTime(new Date("2026-01-01T00:00:00.000Z"))).toBe("1 Jan 2026, 00:00");
  });

  it("keeps 23:59 on the same day", () => {
    expect(formatDateTime(new Date("2026-01-01T23:59:00.000Z"))).toBe("1 Jan 2026, 23:59");
  });
});

