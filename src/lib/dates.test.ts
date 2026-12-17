import { describe, expect, it } from "vitest";
import { formatPublishedDate } from "./dates";

describe("formatPublishedDate", () => {
  it("uses the British format", () => {
    expect(formatPublishedDate(new Date("2026-12-17T09:30:00.000Z"))).toBe("17 December 2026");
  });

  it("does not shift the day in UTC", () => {
    expect(formatPublishedDate(new Date("2026-01-01T00:00:00.000Z"))).toBe("1 January 2026");
    expect(formatPublishedDate(new Date("2026-01-01T23:59:59.000Z"))).toBe("1 January 2026");
  });
});
