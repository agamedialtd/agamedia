import "server-only";

import { randomInt, randomUUID } from "node:crypto";
import { getDb } from "@/db";
import { adminNotifications, enquiryAnswers, enquiries } from "@/db/schema";
import { enquiryAnswerRows, enquiryColumns, enquiryNotification } from "./enquiry-answers";
import { evaluateSubmissionGuards, isReferenceCollision } from "./enquiry-guards";
import { checkEnquiryEmailRateLimit, checkEnquiryIpRateLimit } from "./enquiry-rate-limit";
import { createEnquiryReference, referenceAlphabet } from "./enquiry-reference";
import { validateEnquiry, type EnquiryFieldErrors, type EnquirySubmission } from "./enquiry-schema";

/** No legitimate enquiry is near this size; the Server Action body cap is 1MB. */
export const maximumPayloadLength = 20_000;
const referenceAttempts = 5;

export type EnquirySubmissionResult =
  | { outcome: "ok"; reference: string }
  | { outcome: "invalid"; errors: EnquiryFieldErrors; firstStep: number }
  | { outcome: "rate-limited" }
  | { outcome: "rejected" }
  | { outcome: "error" };

async function persistEnquiry(data: EnquirySubmission, now: Date): Promise<string> {
  const db = getDb();
  const id = randomUUID();
  const columns = enquiryColumns(data);
  const answers = enquiryAnswerRows(data).map((row) => ({ ...row, enquiryId: id }));
  let lastError: unknown;

  for (let attempt = 0; attempt < referenceAttempts; attempt += 1) {
    const reference = createEnquiryReference(
      now,
      () => randomInt(0, referenceAlphabet.length) / referenceAlphabet.length,
    );

    try {
      /* One HTTP round trip, one transaction: the enquiry, its answers and the
         admin notification are written together or not at all. */
      await db.batch([
        db.insert(enquiries).values({ id, reference, ...columns }),
        db.insert(enquiryAnswers).values(answers),
        db.insert(adminNotifications).values({
          ...enquiryNotification(reference, data.businessName),
          enquiryId: id,
        }),
      ]);
      return reference;
    } catch (error) {
      lastError = error;
      if (!isReferenceCollision(error)) throw error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("An enquiry reference could not be allocated.");
}

/**
 * The single submission path. The Server Action and the POST route both call
 * this; neither re-implements validation, rate limiting or persistence.
 * Nothing here logs, returns a database message or echoes a submitted value.
 */
export async function submitEnquiry({
  payload,
  honeypot,
  startedAt,
  ip,
  now,
}: {
  payload: unknown;
  honeypot: string;
  startedAt: number;
  ip: string;
  now: Date;
}): Promise<EnquirySubmissionResult> {
  const guards = evaluateSubmissionGuards({ honeypot, startedAt, now: now.getTime() });
  if (!guards.ok) return { outcome: "rejected" };

  const ipLimit = checkEnquiryIpRateLimit(ip);
  if (!ipLimit.ok) return { outcome: "rate-limited" };

  const validation = validateEnquiry(payload);
  if (!validation.success) {
    return { outcome: "invalid", errors: validation.errors, firstStep: validation.firstStep };
  }

  const emailLimit = checkEnquiryEmailRateLimit(validation.data.email);
  if (!emailLimit.ok) return { outcome: "rate-limited" };

  try {
    const reference = await persistEnquiry(validation.data, now);
    return { outcome: "ok", reference };
  } catch {
    return { outcome: "error" };
  }
}

