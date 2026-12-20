/**
 * Upload path rules, kept pure so they can be tested without a filesystem.
 * A stored upload is always `/uploads/YYYY/MM/<id>.<ext>` with an extension the
 * validator produces, and nothing may escape that directory.
 */
export const uploadsUrlPrefix = "/uploads";

const storedUploadPattern = /^\/uploads\/[a-z0-9/_-]+\.(png|jpg|webp)$/i;

export function isStoredUpload(url: string): boolean {
  if (!url.startsWith(`${uploadsUrlPrefix}/`)) return false;
  if (url.includes("..")) return false;
  return storedUploadPattern.test(url);
}

/** The path relative to `public/`, or null when the URL is not a stored upload. */
export function uploadRelativePath(url: string): string | null {
  if (!isStoredUpload(url)) return null;
  return url.slice(1);
}
