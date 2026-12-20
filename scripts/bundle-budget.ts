/**
 * Stage 14 bundle report.
 *
 * Reads the production build and answers three questions with numbers from the
 * files themselves, not from an intention:
 *
 *   1. what the hero's WebGL layer costs, gzipped;
 *   2. what the motion system (GSAP + ScrollTrigger) costs, and whether Lenis is
 *      in its own chunk so phones never fetch it;
 *   3. whether either chunk is referenced by the prerendered homepage — if it
 *      is, every device downloads it and the "0KB on gated devices" gate fails.
 *
 * Exit code 1 on a failed gate. Run `npm run build` first.
 */

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const CHUNKS_DIR = join(".next", "static", "chunks");
const HOME_HTML = join(".next", "server", "app", "index.html");

const HERO_BUDGET_KB = 120;
const HERO_MARKER = "uProjection";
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
      hero: text.includes(HERO_MARKER),
      motion: text.includes(MOTION_MARKER),
      smooth: text.includes(SMOOTH_MARKER),
    };
  });

const home = readFileSync(HOME_HTML, "utf8");
const referenced = (name: string) => home.includes(name);

const hero = chunks.filter((chunk) => chunk.hero);
const motion = chunks.filter((chunk) => chunk.motion);
const smooth = chunks.filter((chunk) => chunk.smooth);

const heroGzip = hero.reduce((total, chunk) => total + chunk.gzip, 0);
const motionGzip = motion.reduce((total, chunk) => total + chunk.gzip, 0);
const smoothGzip = smooth.reduce((total, chunk) => total + chunk.gzip, 0);

console.log("Stage 14 bundle report");
console.log("");
for (const chunk of [...hero, ...motion, ...smooth]) {
  console.log(`  ${chunk.name}  ${kb(chunk.raw)} raw  ${kb(chunk.gzip)} gzip`);
}
console.log("");
console.log(`  hero WebGL layer      ${kb(heroGzip)} gzip (budget ${HERO_BUDGET_KB}KB)`);
console.log(`  motion system         ${kb(motionGzip)} gzip`);
console.log(`  Lenis, separate chunk ${kb(smoothGzip)} gzip`);
console.log("");

let failed = false;

if (hero.length === 0) {
  console.error("No hero chunk found: the build no longer contains the WebGL layer.");
  failed = true;
}
if (heroGzip > HERO_BUDGET_KB * 1024) {
  console.error(`Hero layer is ${kb(heroGzip)} gzipped; the gate is ${HERO_BUDGET_KB}KB.`);
  failed = true;
}
for (const chunk of [...hero, ...motion, ...smooth]) {
  if (referenced(chunk.name)) {
    console.error(`${chunk.name} is referenced by the prerendered homepage: it loads on gated devices.`);
    failed = true;
  }
}

console.log(
  failed
    ? "Gates failed."
    : "Gates passed: hero within budget, and no motion or WebGL chunk is in the homepage's first paint.",
);

process.exit(failed ? 1 : 0);
