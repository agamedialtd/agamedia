import { readdir } from "node:fs/promises";
import path from "node:path";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { articles, mediaAssets, projectMedia, testimonials } from "@/db/schema";
import { loadEnvFile } from "@/lib/env-file";

/**
 * Read-only media assertion (Stage 13). Compares what is on disk with what the
 * database claims, so "no orphaned files" is a check rather than a promise.
 *
 * Prints counts and at most five paths. No personal data, no connection string.
 * Exits non-zero when a file has no row or a row has no file.
 */
const publicRoot = path.join(process.cwd(), "public");
const uploadsRoot = path.join(publicRoot, "uploads");

async function walk(dir: string): Promise<string[]> {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }

  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
  }
  return files;
}

async function main() {
  loadEnvFile();

  const url = process.env.DATABASE_URL;
  if (!url || url.trim().length === 0) {
    throw new Error("DATABASE_URL is not set. Add it to .env.local (see .env.example).");
  }

  const db = drizzle(neon(url), {
    schema: { mediaAssets, projectMedia, testimonials, articles },
  });

  const files = (await walk(uploadsRoot)).map(
    (file) => `/${path.relative(publicRoot, file).split(path.sep).join("/")}`,
  );

  const assets = await db.select({ filePath: mediaAssets.filePath }).from(mediaAssets);
  const projectRows = await db
    .select({ filePath: projectMedia.filePath, posterPath: projectMedia.posterPath })
    .from(projectMedia);
  const testimonialRows = await db.select({ imagePath: testimonials.imagePath }).from(testimonials);
  const articleRows = await db.select({ coverImagePath: articles.coverImagePath }).from(articles);

  const assetPaths = new Set(assets.map((row) => row.filePath));
  const filePaths = new Set(files);
  const referenced = new Set<string>([
    ...projectRows.map((row) => row.filePath),
    /* A video's poster is referenced by the same row that plays it (D114). */
    ...projectRows
      .map((row) => row.posterPath)
      .filter((value): value is string => typeof value === "string"),
    ...testimonialRows
      .map((row) => row.imagePath)
      .filter((value): value is string => typeof value === "string"),
    ...articleRows
      .map((row) => row.coverImagePath)
      .filter((value): value is string => typeof value === "string"),
  ]);

  const orphanFiles = files.filter((file) => !assetPaths.has(file));
  const missingFiles = [...assetPaths].filter((asset) => !filePaths.has(asset));
  const unreferencedAssets = [...assetPaths].filter((asset) => !referenced.has(asset));

  console.log(
    JSON.stringify(
      {
        filesOnDisk: files.length,
        assetRows: assets.length,
        projectMediaRows: projectRows.length,
        referencedFiles: referenced.size,
        orphanFiles: orphanFiles.length,
        missingFiles: missingFiles.length,
        unreferencedAssets: unreferencedAssets.length,
        sample: {
          orphanFiles: orphanFiles.slice(0, 5),
          missingFiles: missingFiles.slice(0, 5),
        },
      },
      null,
      2,
    ),
  );

  if (orphanFiles.length > 0 || missingFiles.length > 0) process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
