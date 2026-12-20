/**
 * Who counts as an admin (D80). A Better Auth session proves an identity; the
 * `admin_user` row is what grants access. Keeping the decision in a pure
 * function means the "session but no admin row" case is tested rather than
 * assumed, and it cannot drift between the layout, the pages and the mutations.
 */

export type AdminRole = "owner" | "admin";

export type AdminViewer = {
  adminId: string;
  name: string;
  email: string;
  role: AdminRole;
};

export type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
};

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function toAdminViewer(
  sessionEmail: string | null | undefined,
  rows: readonly AdminUserRow[],
): AdminViewer | null {
  if (!sessionEmail) return null;
  const email = normalizeEmail(sessionEmail);
  if (!email) return null;

  const row = rows.find((candidate) => normalizeEmail(candidate.email) === email);
  if (!row) return null;

  return { adminId: row.id, name: row.name, email: row.email, role: row.role };
}
