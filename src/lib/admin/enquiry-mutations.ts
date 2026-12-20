import "server-only";

import { randomUUID } from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { adminNotifications, enquiries, enquiryNotes, enquiryStatusEvents } from "@/db/schema";
import { parseEnquiryNote } from "./enquiry-note";
import { isEnquiryStatus, type EnquiryStatus } from "./enquiry-pipeline";

/**
 * The one write path for enquiry administration. The Server Actions and the
 * `/api/admin` route handlers both call these functions, so neither can skip a
 * check the other performs (D73, D81).
 *
 * Every function takes the acting `adminId` and the clock. The caller has
 * already resolved an admin session; these functions never read cookies, which
 * keeps them usable from a route handler and testable without a request.
 */

export type MutationFailure = "not-found" | "invalid" | "error";

export type StatusMutationResult =
  | { ok: true; status: EnquiryStatus; changed: boolean }
  | { ok: false; code: MutationFailure };

export type NoteMutationResult =
  | { ok: true; noteId: string }
  | { ok: false; code: MutationFailure; message?: string };

async function enquiryExists(id: string): Promise<boolean> {
  const rows = await getDb()
    .select({ id: enquiries.id })
    .from(enquiries)
    .where(eq(enquiries.id, id))
    .limit(1);
  return rows.length > 0;
}

/**
 * Records a status change and its history row in one transaction, and clears
 * the unread badge for that enquiry because the operator is demonstrably
 * looking at it. A no-op change writes nothing: history must not claim that
 * something happened when nothing did.
 */
export async function changeEnquiryStatus({
  enquiryId,
  toStatus,
  adminId,
  now,
}: {
  enquiryId: string;
  toStatus: string;
  adminId: string;
  now: Date;
}): Promise<StatusMutationResult> {
  if (!isEnquiryStatus(toStatus)) return { ok: false, code: "invalid" };

  const db = getDb();
  const rows = await db
    .select({ status: enquiries.status })
    .from(enquiries)
    .where(eq(enquiries.id, enquiryId))
    .limit(1);

  const current = rows[0];
  if (!current) return { ok: false, code: "not-found" };
  if (current.status === toStatus) return { ok: true, status: toStatus, changed: false };

  try {
    await db.batch([
      db.update(enquiries).set({ status: toStatus, updatedAt: now }).where(eq(enquiries.id, enquiryId)),
      db.insert(enquiryStatusEvents).values({
        enquiryId,
        adminId,
        fromStatus: current.status,
        toStatus,
        createdAt: now,
      }),
      db
        .update(adminNotifications)
        .set({ readAt: now })
        .where(and(eq(adminNotifications.enquiryId, enquiryId), isNull(adminNotifications.readAt))),
    ]);
    return { ok: true, status: toStatus, changed: true };
  } catch {
    return { ok: false, code: "error" };
  }
}

export async function addEnquiryNote({
  enquiryId,
  note,
  adminId,
  now,
}: {
  enquiryId: string;
  note: unknown;
  adminId: string;
  now: Date;
}): Promise<NoteMutationResult> {
  const parsed = parseEnquiryNote(note);
  if (!parsed.ok) return { ok: false, code: "invalid", message: parsed.error };

  if (!(await enquiryExists(enquiryId))) return { ok: false, code: "not-found" };

  const noteId = randomUUID();
  const db = getDb();

  try {
    await db.batch([
      db.insert(enquiryNotes).values({
        id: noteId,
        enquiryId,
        adminId,
        note: parsed.note,
        createdAt: now,
      }),
      db
        .update(adminNotifications)
        .set({ readAt: now })
        .where(and(eq(adminNotifications.enquiryId, enquiryId), isNull(adminNotifications.readAt))),
    ]);
    return { ok: true, noteId };
  } catch {
    return { ok: false, code: "error" };
  }
}

/** Dashboard control: clear the badge without visiting every enquiry. */
export async function markAllNotificationsRead({ now }: { now: Date }): Promise<void> {
  await getDb()
    .update(adminNotifications)
    .set({ readAt: now })
    .where(isNull(adminNotifications.readAt));
}
