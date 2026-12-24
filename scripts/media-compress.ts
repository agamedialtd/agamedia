import { copyFile, mkdir, readdir, rename, stat, unlink } from "node:fs/promises";
import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";
import ffmpegPath from "ffmpeg-static";

/**
 * Compresses the inbox's MP4s to something a page can autoplay.
 *
 * A screen recording straight out of a capture tool is 8-10MB for ten seconds.
 * This re-encodes to 1280px wide H.264, CRF 26, no audio track, with the index
 * at the front (`+faststart`) so playback can start before the file finishes
 * downloading. The original is kept in `assets-inbox/originals/<slug>/`, so a
 * re-run is safe and nothing is lost.
 *
 * Usage: npm run media:compress [--force] [slug ...]
 */

const run = promisify(execFile);
const inbox = path.join(process.cwd(), "assets-inbox", "work");
const originals = path.join(process.cwd(), "assets-inbox", "originals");

async function exists(target: string): Promise<boolean> {
  try {
    await stat(target);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const slugs = args.filter((arg) => !arg.startsWith("--"));

  if (!ffmpegPath) throw new Error("ffmpeg-static did not provide a binary path.");

  const folders = slugs.length > 0 ? slugs : await readdir(inbox);
  let compressed = 0;

  for (const slug of folders) {
    const folder = path.join(inbox, slug);
    let names: string[];
    try {
      names = (await readdir(folder)).filter((name) => name.toLowerCase().endsWith(".mp4"));
    } catch {
      continue;
    }

    for (const name of names) {
      const source = path.join(folder, name);
      const backupDir = path.join(originals, slug);
      const backup = path.join(backupDir, name);
      const hasBackup = await exists(backup);

      if (hasBackup && !force) {
        console.log(`= ${slug}/${name}: already compressed (original kept), skipped`);
        continue;
      }

      /* Always encode from the preserved original: re-running with --force must
         not compress the compressed file. */
      await mkdir(backupDir, { recursive: true });
      if (!hasBackup) await copyFile(source, backup);
      const original = hasBackup ? backup : source;
      const before = (await stat(original)).size;

      const target = path.join(folder, `${name}.compressed.mp4`);
      await run(ffmpegPath, [
        "-y",
        "-i",
        original,
        "-vf",
        "scale='min(1280,iw)':-2",
        "-c:v",
        "libx264",
        "-crf",
        "26",
        "-preset",
        "slow",
        "-pix_fmt",
        "yuv420p",
        "-an",
        "-movflags",
        "+faststart",
        target,
      ]);

      await unlink(source);
      await rename(target, source);
      const after = (await stat(source)).size;

      console.log(
        `~ ${slug}/${name}: ${(before / 1024 / 1024).toFixed(2)}MB -> ` +
          `${(after / 1024 / 1024).toFixed(2)}MB (original in assets-inbox/originals/${slug}/)`,
      );
      compressed += 1;
    }
  }

  console.log(`${compressed} compressed.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
