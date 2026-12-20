/**
 * Postgres error helpers, kept pure so they can be unit-tested without a
 * database. The Neon HTTP driver surfaces the constraint name in `constraint`,
 * `detail` or `message` depending on the path, so all three are searched.
 */
export function isUniqueViolation(error: unknown, constraint: string): boolean {
  if (typeof error !== "object" || error === null) return false;
  const candidate = error as {
    code?: unknown;
    message?: unknown;
    detail?: unknown;
    constraint?: unknown;
  };
  if (candidate.code !== "23505") return false;

  const haystack = [candidate.message, candidate.detail, candidate.constraint]
    .filter((value): value is string => typeof value === "string")
    .join(" ");

  return haystack.includes(constraint);
}

/** A foreign key that points at a row which no longer exists. */
export function isForeignKeyViolation(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  return (error as { code?: unknown }).code === "23503";
}
