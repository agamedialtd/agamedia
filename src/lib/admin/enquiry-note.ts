import { z } from "zod";

/**
 * Private notes (blueprint 7.2). A note is internal text attached to one
 * enquiry and to the admin who wrote it; it is never read by a public query.
 * Validation is a pure function so the Server Action, the route handler and the
 * tests all apply the same rule.
 */
export const enquiryNoteMinLength = 2;
export const enquiryNoteMaxLength = 2000;

export const enquiryNoteSchema = z.preprocess(
  (value) => (typeof value === "string" ? value.trim() : ""),
  z
    .string()
    .min(enquiryNoteMinLength, "Write a note before saving")
    .max(enquiryNoteMaxLength, "This note is too long"),
);

export type NoteParseResult =
  | { ok: true; note: string }
  | { ok: false; error: string };

export function parseEnquiryNote(value: unknown): NoteParseResult {
  const result = enquiryNoteSchema.safeParse(value);
  if (result.success) return { ok: true, note: result.data };
  return {
    ok: false,
    error: result.error.issues[0]?.message ?? "Write a note before saving",
  };
}
