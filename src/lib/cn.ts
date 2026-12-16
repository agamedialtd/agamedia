export type ClassValue = string | false | null | undefined;

/**
 * Joins class names, dropping falsy values.
 * Deliberately dependency-free: no clsx, no tailwind-merge.
 */
export function cn(...values: ClassValue[]): string {
  return values.filter(Boolean).join(" ");
}
