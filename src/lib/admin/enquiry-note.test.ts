import { describe, expect, it } from "vitest";
import { enquiryNoteMaxLength, parseEnquiryNote } from "./enquiry-note";

describe("parseEnquiryNote", () => {
  it("trims surrounding whitespace", () => {
    expect(parseEnquiryNote("  Called back on Monday.  ")).toEqual({
      ok: true,
      note: "Called back on Monday.",
    });
  });

  it("rejects an empty or whitespace-only note", () => {
    expect(parseEnquiryNote("")).toEqual({ ok: false, error: "Write a note before saving" });
    expect(parseEnquiryNote("   \n\t ")).toEqual({ ok: false, error: "Write a note before saving" });
  });

  it("rejects a single character", () => {
    expect(parseEnquiryNote("x").ok).toBe(false);
  });

  it("rejects a non-string", () => {
    expect(parseEnquiryNote(undefined).ok).toBe(false);
    expect(parseEnquiryNote(42).ok).toBe(false);
    expect(parseEnquiryNote({ note: "hello" }).ok).toBe(false);
  });

  it("accepts the maximum length and rejects one more", () => {
    const atLimit = "a".repeat(enquiryNoteMaxLength);
    const overLimit = "a".repeat(enquiryNoteMaxLength + 1);
    expect(parseEnquiryNote(atLimit)).toEqual({ ok: true, note: atLimit });
    expect(parseEnquiryNote(overLimit)).toEqual({
      ok: false,
      error: "This note is too long",
    });
  });
});
