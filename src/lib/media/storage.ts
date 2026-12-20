import "server-only";

import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { uploadRelativePath } from "./upload-paths";

/**
 * The storage driver (D89). Filesystem for development and single-instance
 * self-hosting; the interface is two functions, so Stage 17 can swap in a blob
 * store without touching a caller.
 *
 * Every path is resolved and checked against `public/uploads`, so a crafted
 * `filePath` cannot escape the uploads directory.
 */
const publicRoot = path.join(process.cwd(), "public");
const uploadsRoot = path.join(publicRoot, "uploads");

function absoluteFor(relativePath: string): string | null {
  const absolute = path.resolve(publicRoot, relativePath);
  const root = path.resolve(uploadsRoot);
  if (absolute !== root && !absolute.startsWith(root + path.sep)) return null;
  return absolute;
}

/**
 * Writes one file and returns its public URL. `wx` refuses to overwrite, which
 * cannot happen with a random id but would be a silent data loss if it did.
 */
export async function writeUpload(
  relativePath: string,
  bytes: Uint8Array,
): Promise<string | null> {
  const absolute = absoluteFor(relativePath);
  if (!absolute) return null;

  await mkdir(path.dirname(absolute), { recursive: true });
  await writeFile(absolute, bytes, { flag: "wx" });
  return `/${relativePath.replace(/\\/g, "/")}`;
}

/** Deletes an upload. Anything outside `/uploads` is ignored, not deleted. */
export async function removeUpload(url: string): Promise<void> {
  const relative = uploadRelativePath(url);
  if (!relative) return;
  const absolute = absoluteFor(relative);
  if (!absolute) return;
  await rm(absolute, { force: true });
}

