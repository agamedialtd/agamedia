"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { eq, ilike } from "drizzle-orm";
import { getDb } from "@/db";
import { adminUsers } from "@/db/schema";
import { auth } from "@/lib/auth";
import { toAdminViewer } from "@/lib/admin/access";
import {
  addEnquiryNote,
  changeEnquiryStatus,
  markAllNotificationsRead,
} from "@/lib/admin/enquiry-mutations";
import { statusLabels } from "@/lib/admin/enquiry-pipeline";
import {
  genericLoginFailure,
  loginRateLimitedMessage,
  type AdminFormState,
} from "@/lib/admin/form-state";
import { checkLoginRateLimit } from "@/lib/admin/login-rate-limit";
import { requireAdminForMutation } from "@/lib/admin/session";
import { clientIpFromHeaders } from "@/lib/enquiry-guards";

/**
 * Sign in (D84). The Server Action is a public POST, so it rate-limits first,
 * then lets Better Auth verify the password, then requires an `admin_user` row
 * for that email. Every failure returns the same sentence: a guesser cannot
 * learn whether the address exists, and a valid non-admin account is signed out
 * again rather than left holding a session.
 */
export async function signInAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) return { status: "error", message: genericLoginFailure };

  const headerList = await headers();
  const ip = clientIpFromHeaders(headerList.get("x-forwarded-for"), headerList.get("x-real-ip"));

  if (!checkLoginRateLimit({ ip, email })) {
    return { status: "error", message: loginRateLimitedMessage };
  }

  try {
    await auth.api.signInEmail({ body: { email, password }, headers: headerList });
  } catch {
    return { status: "error", message: genericLoginFailure };
  }

  /* The new cookie is on this response, so a session read here would still see
     the old request. Authorise on the identity that just proved its password. */
  const rows = await getDb()
    .select({ id: adminUsers.id, name: adminUsers.name, email: adminUsers.email, role: adminUsers.role })
    .from(adminUsers)
    .where(ilike(adminUsers.email, email))
    .limit(1);

  const viewer = toAdminViewer(email, rows);
  if (!viewer) {
    await auth.api.signOut({ headers: headerList }).catch(() => undefined);
    return { status: "error", message: genericLoginFailure };
  }

  try {
    await getDb()
      .update(adminUsers)
      .set({ lastLoginAt: new Date() })
      .where(eq(adminUsers.id, viewer.adminId));
  } catch {
    /* A failed timestamp is not a failed sign-in. */
  }

  redirect("/admin");
}

export async function signOutAction(): Promise<void> {
  const headerList = await headers();
  await auth.api.signOut({ headers: headerList }).catch(() => undefined);
  redirect("/admin/login");
}

/** Dashboard control: clear the badge without opening every enquiry. */
export async function markAllReadAction(): Promise<void> {
  const viewer = await requireAdminForMutation();
  if (!viewer) redirect("/admin/login");

  await markAllNotificationsRead({ now: new Date() });
  revalidatePath("/admin");
}

function revalidateEnquiry(enquiryId: string): void {
  revalidatePath("/admin");
  revalidatePath("/admin/enquiries");
  revalidatePath(`/admin/enquiries/${enquiryId}`);
}

/**
 * Every mutation re-reads the session (acceptance), then writes through the one
 * mutation module. A missing session is a form error here and a 401 in the
 * matching route handler.
 */
export async function updateStatusAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const viewer = await requireAdminForMutation();
  if (!viewer) return { status: "error", message: "Your session has ended. Sign in again." };

  const enquiryId = String(formData.get("enquiryId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!enquiryId) return { status: "error", message: "That enquiry could not be found." };

  const result = await changeEnquiryStatus({
    enquiryId,
    toStatus: status,
    adminId: viewer.adminId,
    now: new Date(),
  });

  if (!result.ok) {
    return {
      status: "error",
      message:
        result.code === "invalid"
          ? "Choose one of the eight statuses."
          : result.code === "not-found"
            ? "That enquiry no longer exists."
            : "The status could not be saved. Try again.",
    };
  }

  revalidateEnquiry(enquiryId);
  return {
    status: "ok",
    message: result.changed
      ? `Status set to ${statusLabels[result.status]}.`
      : "That is already the current status.",
  };
}

export async function addNoteAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const viewer = await requireAdminForMutation();
  if (!viewer) return { status: "error", message: "Your session has ended. Sign in again." };

  const enquiryId = String(formData.get("enquiryId") ?? "");
  if (!enquiryId) return { status: "error", message: "That enquiry could not be found." };

  const result = await addEnquiryNote({
    enquiryId,
    note: formData.get("note"),
    adminId: viewer.adminId,
    now: new Date(),
  });

  if (!result.ok) {
    return {
      status: "error",
      message:
        result.code === "invalid"
          ? (result.message ?? "Write a note before saving.")
          : result.code === "not-found"
            ? "That enquiry no longer exists."
            : "The note could not be saved. Try again.",
    };
  }

  revalidateEnquiry(enquiryId);
  return { status: "ok", message: "Note saved." };
}

/** Archive is a status change with its own confirmation in the interface. */
export async function archiveEnquiryAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const viewer = await requireAdminForMutation();
  if (!viewer) return { status: "error", message: "Your session has ended. Sign in again." };

  const enquiryId = String(formData.get("enquiryId") ?? "");
  if (!enquiryId) return { status: "error", message: "That enquiry could not be found." };

  const result = await changeEnquiryStatus({
    enquiryId,
    toStatus: "archived",
    adminId: viewer.adminId,
    now: new Date(),
  });

  if (!result.ok) {
    return {
      status: "error",
      message:
        result.code === "not-found"
          ? "That enquiry no longer exists."
          : "The enquiry could not be archived. Try again.",
    };
  }

  revalidateEnquiry(enquiryId);
  return {
    status: "ok",
    message: result.changed ? "Enquiry archived." : "This enquiry is already archived.",
  };
}

