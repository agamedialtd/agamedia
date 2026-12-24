/**
 * Bundle report and gate (Stage 14, revised after direction D, D119).
 *
 * Reads the production build and answers three questions with numbers from the
 * files themselves, not from an intention:
 *
 *   1. what the motion system (GSAP + ScrollTrigger) costs, gzipped;
 *   2. whether Lenis is in its own chunk, so phones never fetch it;
 *   3. whether either chunk is referenced by the prerendered homepage — if it
 *      is, every device downloads it and the "0KB on gated devices" gate fails.
 *
 * The WebGL hero the first version of this gate measured was retired with the
 * direction D hero (D119), so there is no hero budget to spend. The gate now
 * fails if the motion chunk disappears entirely, which would mean the report had
 * quietly stopped measuring anything.
 *
 * Exit code 1 on a failed gate. Run `npm run build` first.
 */

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const CHUNKS_DIR = join(".next", "static", "chunks");
const HOME_HTML = join(".next", "server", "app", "index.html");

const MOTION_BUDGET_KB = 120;
const MOTION_MARKER = "ScrollTrigger";
const SMOOTH_MARKER = "lenis-smooth";

function walk(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function kb(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)}KB`;
}

if (!existsSync(CHUNKS_DIR) || !existsSync(HOME_HTML)) {
  console.error("No production build found. Run `npm run build` first.");
  process.exit(1);
}

const chunks = walk(CHUNKS_DIR)
  .filter((path) => path.endsWith(".js"))
  .map((path) => {
    const source = readFileSync(path);
    const text = source.toString("utf8");
    return {
      path,
      name: path.split(/[\\/]/).pop() ?? path,
      raw: source.length,
      gzip: gzipSync(source, { level: 9 }).length,
      motion: text.includes(MOTION_MARKER),
      smooth: text.includes(SMOOTH_MARKER),
    };
  });

const home = readFileSync(HOME_HTML, "utf8");
const referenced = (name: string) => home.includes(name);

const motion = chunks.filter((chunk) => chunk.motion);
const smooth = chunks.filter((chunk) => chunk.smooth);

const motionGzip = motion.reduce((total, chunk) => total + chunk.gzip, 0);
const smoothGzip = smooth.reduce((total, chunk) => total + chunk.gzip, 0);

console.log("Bundle report");
console.log("");
for (const chunk of [...motion, ...smooth]) {
  console.log(`  ${chunk.name}  ${kb(chunk.raw)} raw  ${kb(chunk.gzip)} gzip`);
}
console.log("");
console.log(`  motion system         ${kb(motionGzip)} gzip (budget ${MOTION_BUDGET_KB}KB)`);
console.log(`  Lenis, separate chunk ${kb(smoothGzip)} gzip`);
console.log("");

let failed = false;

if (motion.length === 0) {
  console.error("No motion chunk found: the report would measure nothing.");
  failed = true;
}
if (motionGzip > MOTION_BUDGET_KB * 1024) {
  console.error(`Motion system is ${kb(motionGzip)} gzipped; the gate is ${MOTION_BUDGET_KB}KB.`);
  failed = true;
}
if (smooth.length === 0) {
  console.error("Lenis is no longer in its own chunk: phones would download it.");
  failed = true;
}
if (smooth.some((chunk) => motion.some((shared) => shared.path === chunk.path))) {
  console.error("Lenis shares a chunk with the motion system: phones would download it.");
  failed = true;
}
for (const chunk of [...motion, ...smooth]) {
  if (referenced(chunk.name)) {
    console.error(`${chunk.name} is referenced by the prerendered homepage: it loads on gated devices.`);
    failed = true;
  }
}

console.log(
  failed
    ? "Gates failed."
    : "Gates passed: motion within budget, Lenis separate, and neither chunk is in the homepage's first paint.",
);

process.exit(failed ? 1 : 0);
