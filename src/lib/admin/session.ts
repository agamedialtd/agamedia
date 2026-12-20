import "server-only";

import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ilike } from "drizzle-orm";
import { getDb } from "@/db";
import { adminUsers } from "@/db/schema";
import { auth } from "@/lib/auth";
import { toAdminViewer, type AdminViewer } from "./access";

export const adminLoginPath = "/admin/login";

/**
 * The one server-side session read. Cached per request, so a layout, a page and
 * a mutation can each ask without paying for three session lookups.
 *
 * A session is not enough: the email must match an `admin_user` row (D80).
 * `ilike` because the operator may have stored the address with different case.
 * `hasSession` separates "not signed in" from "signed in without access", which
 * is the difference between a login form and an explanation.
 */
export const readAdminAccess = cache(
  async (): Promise<{ viewer: AdminViewer | null; hasSession: boolean }> => {
    const session = await auth.api.getSession({ headers: await headers() });
    const email = session?.user?.email;
    if (!email) return { viewer: null, hasSession: false };

    const rows = await getDb()
      .select({
        id: adminUsers.id,
        name: adminUsers.name,
        email: adminUsers.email,
        role: adminUsers.role,
      })
      .from(adminUsers)
      .where(ilike(adminUsers.email, email))
      .limit(1);

    return { viewer: toAdminViewer(email, rows), hasSession: true };
  },
);

export async function readAdminViewer(): Promise<AdminViewer | null> {
  return (await readAdminAccess()).viewer;
}

/**
 * For pages and layouts: an unauthenticated request never renders admin data,
 * it redirects. `redirect` throws, so nothing after this call runs.
 */
export async function requireAdmin(): Promise<AdminViewer> {
  const access = await readAdminAccess();
  if (access.viewer) return access.viewer;
  redirect(access.hasSession ? `${adminLoginPath}?denied=1` : adminLoginPath);
}

/**
 * For mutations: never redirects, because a Server Action that redirects hides
 * the difference between "not signed in" and "done". The caller decides whether
 * that becomes a 401 (route handler) or a form state (action).
 */
export async function requireAdminForMutation(): Promise<AdminViewer | null> {
  return readAdminViewer();
}

