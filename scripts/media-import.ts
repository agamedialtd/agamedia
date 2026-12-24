import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { mediaAssets, projectMedia, projects } from "@/db/schema";
import { validateImageUpload, sniffImageMime } from "@/lib/media/file-rules";
import { validateVideoUpload, sniffVideoMime } from "@/lib/media/video-rules";
import { loadEnvFile } from "@/lib/env-file";

/**
 * Stage 18B intake: `assets-inbox/work/<slug>/` -> `public/uploads/YYYY/MM/` and
 * the media rows the public pages read.
 *
 * What it enforces rather than hopes for:
 * - every file is validated from its bytes with the same Stage 13 validators
 *   the admin uploader uses, and refused when the bytes disagree with the type;
 * - every file needs alt text from `alt.json` in the same folder, because the
 *   public gate refuses media without it;
 * - a video needs a `<name>-poster.*` still beside it (D114);
 * - a project that already has media is left alone unless `--force` is passed.
 *
 * Usage: npm run db:media:import -- [--dry] [--force] [slug ...]
 */

type Entry = {
  kind: "image" | "video";
  source: string;
  order: number;
  altText: string;
  extension: string;
  width: number;
  height: number;
  bytes: Uint8Array;
  poster: { extension: string; width: number; height: number; bytes: Uint8Array } | null;
};

const inbox = path.join(process.cwd(), "assets-inbox", "work");
const uploadsRoot = path.join(process.cwd(), "public", "uploads");

function orderOf(name: string): number | null {
  const match = /^(\d+)-/.exec(name);
  return match ? Number.parseInt(match[1], 10) : null;
}

async function readAltMap(folder: string): Promise<Record<string, string>> {
  try {
    const parsed: unknown = JSON.parse(await readFile(path.join(folder, "alt.json"), "utf8"));
    return parsed && typeof parsed === "object" ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

async function collect(slug: string): Promise<{ entries: Entry[]; problems: string[] }> {
  const folder = path.join(inbox, slug);
  const problems: string[] = [];
  const names = (await readdir(folder)).sort();
  const altMap = await readAltMap(folder);
  const entries: Entry[] = [];

  for (const name of names) {
    if (name === "alt.json" || name.startsWith(".")) continue;
    if (/-poster\.(png|jpe?g|webp)$/i.test(name)) continue;

    const order = orderOf(name);
    if (order === null) {
      problems.push(`${slug}/${name}: name must start with a number, e.g. 01-cover.png`);
      continue;
    }
    const altText = (altMap[name] ?? "").trim();
    if (altText.length === 0) {
      problems.push(`${slug}/${name}: no alt text in alt.json`);
      continue;
    }

    const bytes = new Uint8Array(await readFile(path.join(folder, name)));
    const ext = path.extname(name).slice(1).toLowerCase();

    if (ext === "mp4") {
      const sniffedVideo = sniffVideoMime(bytes);
      const video = validateVideoUpload({
        declaredType: sniffedVideo ?? "video/mp4",
        bytes,
      });
      if (!video.ok) {
        problems.push(`${slug}/${name}: video refused (${video.reason})`);
        continue;
      }
      const posterName = names.find(
        (candidate) => candidate.startsWith(`${name.replace(/\.mp4$/i, "")}-poster.`),
      );
      if (!posterName) {
        problems.push(`${slug}/${name}: no ${name.replace(/\.mp4$/i, "")}-poster.png beside it`);
        continue;
      }
      const posterBytes = new Uint8Array(await readFile(path.join(folder, posterName)));
      const posterExt = path.extname(posterName).slice(1).toLowerCase();
      const posterMime =
        posterExt === "png" ? "image/png" : posterExt === "webp" ? "image/webp" : "image/jpeg";
      const poster = validateImageUpload({ declaredType: posterMime, bytes: posterBytes });
      if (!poster.ok) {
        problems.push(`${slug}/${posterName}: poster refused (${poster.reason})`);
        continue;
      }
      entries.push({
        kind: "video",
        source: path.join(folder, name),
        order,
        altText,
        extension: video.extension,
        width: video.width,
        height: video.height,
        bytes,
        poster: {
          extension: poster.extension,
          width: poster.width,
          height: poster.height,
          bytes: posterBytes,
        },
      });
      continue;
    }

    const sniffed = sniffImageMime(bytes);
    const image = validateImageUpload({
      declaredType: sniffed ?? (ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg"),
      bytes,
    });
    if (!image.ok) {
      problems.push(`${slug}/${name}: image refused (${image.reason})`);
      continue;
    }
    if (image.extension !== ext && !(image.extension === "jpg" && ext === "jpeg")) {
      console.log(
        `~ ${slug}/${name}: the name says .${ext} but the bytes are ${image.mime}; stored as .${image.extension}`,
      );
    }
    entries.push({
      kind: "image",
      source: path.join(folder, name),
      order,
      altText,
      extension: image.extension,
      width: image.width,
      height: image.height,
      bytes,
      poster: null,
    });
  }

  entries.sort((a, b) => a.order - b.order || a.source.localeCompare(b.source));
  return { entries, problems };
}

async function main() {
  loadEnvFile();

  const args = process.argv.slice(2);
  const dry = args.includes("--dry");
  const force = args.includes("--force");
  const requested = args.filter((arg) => !arg.startsWith("--"));

  const url = process.env.DATABASE_URL;
  if (!url || url.trim().length === 0) {
    throw new Error("DATABASE_URL is not set. Add it to .env.local (see .env.example).");
  }

  const db = drizzle(neon(url));
  const now = new Date();
  const year = String(now.getUTCFullYear());
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const folder = path.join(uploadsRoot, year, month);
  const urlBase = `/uploads/${year}/${month}`;

  const slugs = requested.length > 0 ? requested : await readdir(inbox);
  let imported = 0;
  let skipped = 0;
  const problems: string[] = [];

  for (const slug of slugs) {
    const { entries, problems: own } = await collect(slug);
    problems.push(...own);
    if (entries.length === 0) continue;

    const [project] = await db
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.slug, slug))
      .limit(1);
    if (!project) {
      problems.push(`${slug}: no project with this slug`);
      continue;
    }

    const existing = await db
      .select({ id: projectMedia.id, filePath: projectMedia.filePath, posterPath: projectMedia.posterPath })
      .from(projectMedia)
      .where(eq(projectMedia.projectId, project.id));

    if (existing.length > 0 && !force) {
      console.log(`= ${slug}: ${existing.length} media row(s) already present, skipped (--force to replace)`);
      skipped += 1;
      continue;
    }

    if (existing.length > 0 && !dry) {
      for (const row of existing) {
        await db.delete(projectMedia).where(eq(projectMedia.id, row.id));
        await db.delete(mediaAssets).where(eq(mediaAssets.filePath, row.filePath));
        await unlink(path.join(process.cwd(), "public", row.filePath.replace(/^\//, ""))).catch(
          () => {},
        );
        /* A replaced video's poster goes with it, or `db:media` reports an
           orphan the next time it runs. */
        if (row.posterPath) {
          await db.delete(mediaAssets).where(eq(mediaAssets.filePath, row.posterPath));
          await unlink(
            path.join(process.cwd(), "public", row.posterPath.replace(/^\//, "")),
          ).catch(() => {});
        }
      }
    }

    for (const entry of entries) {
      console.log(
        `${dry ? "would import" : "import"} ${slug} [${entry.order}] ${entry.kind} ` +
          `${entry.width}x${entry.height} ${path.basename(entry.source)}` +
          (entry.poster ? " + poster" : ""),
      );
      if (dry) continue;

      const id = randomUUID();
      const filePath = `${urlBase}/${id}.${entry.extension}`;
      await mkdir(folder, { recursive: true });
      await writeFile(path.join(folder, `${id}.${entry.extension}`), entry.bytes);

      let posterPath: string | null = null;
      if (entry.poster) {
        posterPath = `${urlBase}/${id}-poster.${entry.poster.extension}`;
        await writeFile(path.join(folder, `${id}-poster.${entry.poster.extension}`), entry.poster.bytes);
      }

      await db.batch([
        db.insert(mediaAssets).values({
          id: randomUUID(),
          filePath,
          fileType: entry.kind,
          fileSize: entry.bytes.length,
          altText: entry.altText,
          width: entry.width,
          height: entry.height,
          createdAt: now,
        }),
        db.insert(projectMedia).values({
          id: randomUUID(),
          projectId: project.id,
          filePath,
          mediaType: entry.kind,
          altText: entry.altText,
          posterPath,
          width: entry.width,
          height: entry.height,
          displayOrder: entry.order,
          createdAt: now,
        }),
      ]);

      if (entry.poster && posterPath) {
        await db.insert(mediaAssets).values({
          id: randomUUID(),
          filePath: posterPath,
          fileType: "image",
          fileSize: entry.poster.bytes.length,
          altText: entry.altText,
          width: entry.poster.width,
          height: entry.poster.height,
          createdAt: now,
        });
      }

      imported += 1;
    }
  }

  for (const problem of problems) console.log(`! ${problem}`);
  console.log(
    `${dry ? "dry run: " : ""}${imported} imported, ${skipped} skipped, ${problems.length} problem(s).`,
  );
  if (problems.length > 0) process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});

