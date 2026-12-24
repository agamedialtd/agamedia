/**
 * Brand asset export (D18).
 *
 * `assets-inbox/brand/logo-1024.png` is the supplied artwork: black lockup on a
 * white square with a wide margin. The SVG beside it is a CorelDRAW export that
 * draws its lettering with SVG fonts, which Chromium no longer renders, so it is
 * not shipped.
 *
 * This script trims the margin, turns the ink into an alpha channel so the
 * lockup can sit on any surface, and writes the files the site uses. Re-run it
 * after replacing the source: `npm run brand:export`.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SOURCE = path.join("assets-inbox", "brand", "logo-1024.png");
const BRAND_DIR = path.join("public", "brand");
const APP_DIR = path.join("src", "app");

const INK = { r: 0x0a, g: 0x0a, b: 0x0b };
const PAPER = { r: 0xf6, g: 0xf5, b: 0xf2 };

type Raw = { data: Buffer; width: number; height: number };

/**
 * The lockup with its white margin removed, converted to a one-channel mask.
 *
 * The exported PNG carries a one-pixel dark border on all four edges, so
 * `trim()` has nothing to work with (its corner is black). The artwork bounding
 * box is measured instead, four pixels in from the border, and the mask is
 * extracted from it.
 */
async function inkMask(): Promise<Raw> {
  const { data, info } = await sharp(SOURCE).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const inset = 4;

  let left = width;
  let top = height;
  let right = -1;
  let bottom = -1;

  for (let y = inset; y < height - inset; y++) {
    for (let x = inset; x < width - inset; x++) {
      const i = (y * width + x) * channels;
      const luminance = (data[i] + data[i + 1] + data[i + 2]) / 3;
      if (luminance > 200) continue;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      if (y > bottom) bottom = y;
    }
  }

  if (right < 0) throw new Error(`no artwork found in ${SOURCE}`);

  const trimmed = await sharp(SOURCE)
    .extract({ left, top, width: right - left + 1, height: bottom - top + 1 })
    .toColourspace("b-w")
    .negate()
    .raw()
    .toBuffer({ resolveWithObject: true });

  if (trimmed.info.channels !== 1) {
    throw new Error(`expected a one-channel mask, got ${trimmed.info.channels}`);
  }

  return {
    data: trimmed.data,
    width: trimmed.info.width,
    height: trimmed.info.height,
  };
}

/** The same mask painted one flat colour, with the ink as transparency. */
async function painted(mark: Raw, colour: { r: number; g: number; b: number }): Promise<Buffer> {
  return sharp({ create: { width: mark.width, height: mark.height, channels: 3, background: colour } })
    .joinChannel(mark.data, { raw: { width: mark.width, height: mark.height, channels: 1 } })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/** A square icon: the lockup centred on paper, so a tab strip never shows a void. */
async function squareIcon(mark: Raw, size: number, ink: Buffer): Promise<Buffer> {
  const width = Math.round(size * 0.86);
  const height = Math.round((width * mark.height) / mark.width);
  const logo = await sharp(ink).resize(width, height, { fit: "contain" }).png().toBuffer();

  return sharp({ create: { width: size, height: size, channels: 3, background: PAPER } })
    .composite([{ input: logo, gravity: "centre" }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/**
 * A single-image-per-size ICO. Every entry carries a PNG payload, which every
 * browser that renders favicons has accepted since IE11.
 */
function ico(pngs: { size: number; data: Buffer }[]): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);

  let offset = 6 + pngs.length * 16;
  const entries = pngs.map(({ size, data }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    return entry;
  });

  return Buffer.concat([header, ...entries, ...pngs.map((png) => png.data)]);
}

async function main() {
  await mkdir(BRAND_DIR, { recursive: true });

  const mark = await inkMask();
  const ink = await painted(mark, INK);
  const light = await painted(mark, PAPER);

  const logoWidth = 720;
  const logoHeight = Math.round((logoWidth * mark.height) / mark.width);

  const files: { path: string; data: Buffer }[] = [
    {
      path: path.join(BRAND_DIR, "aga-media-logo.png"),
      data: await sharp(ink).resize(logoWidth, logoHeight).png({ compressionLevel: 9 }).toBuffer(),
    },
    {
      path: path.join(BRAND_DIR, "aga-media-logo-light.png"),
      data: await sharp(light).resize(logoWidth, logoHeight).png({ compressionLevel: 9 }).toBuffer(),
    },
    { path: path.join(APP_DIR, "icon.png"), data: await squareIcon(mark, 512, ink) },
    { path: path.join(APP_DIR, "apple-icon.png"), data: await squareIcon(mark, 180, ink) },
  ];

  const sizes = [16, 32, 48];
  files.push({
    path: path.join(APP_DIR, "favicon.ico"),
    data: ico(
      await Promise.all(
        sizes.map(async (size) => ({ size, data: await squareIcon(mark, size, ink) })),
      ),
    ),
  });

  for (const file of files) {
    await writeFile(file.path, file.data);
    const meta = await sharp(file.data).metadata().catch(() => null);
    console.log(`${file.path} — ${meta?.width ?? "?"}x${meta?.height ?? "?"} — ${file.data.length} bytes`);
  }

  console.log(`lockup aspect ${logoWidth}:${logoHeight} (${(logoWidth / logoHeight).toFixed(3)})`);
}

void main();
