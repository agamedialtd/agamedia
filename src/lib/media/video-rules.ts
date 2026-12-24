/**
 * Upload rules for editorial video (Stage 18B). The same discipline as
 * `file-rules.ts`: the declared type is a hint, the bytes decide, and the
 * dimensions are read from the container instead of trusted from the browser.
 *
 * MP4 is the only container accepted, because it is the one every target
 * browser plays without a plugin and the one the browser decoded during the
 * Stage 18B poster check. The size lives in the `tkhd` box of the first video
 * track, as a 16.16 fixed-point pair.
 */
export const maxVideoBytes = 40 * 1024 * 1024;

export const allowedVideoMimeTypes = ["video/mp4"] as const;

export type VideoMime = (typeof allowedVideoMimeTypes)[number];

export type VideoSize = { width: number; height: number };

export type VideoValidation =
  | { ok: true; mime: VideoMime; extension: "mp4"; width: number; height: number }
  | {
      ok: false;
      reason: "empty" | "too-large" | "type-not-allowed" | "content-mismatch" | "unreadable";
    };

function ascii(bytes: Uint8Array, offset: number, length: number): string {
  let value = "";
  for (let index = 0; index < length; index += 1) {
    value += String.fromCharCode(bytes[offset + index] ?? 0);
  }
  return value;
}

function u32be(bytes: Uint8Array, offset: number): number {
  return (
    (((bytes[offset] ?? 0) << 24) |
      ((bytes[offset + 1] ?? 0) << 16) |
      ((bytes[offset + 2] ?? 0) << 8) |
      (bytes[offset + 3] ?? 0)) >>>
    0
  );
}

/** `ftyp` at bytes 4–8 is the ISO base media signature; MP4 files all carry it. */
export function sniffVideoMime(bytes: Uint8Array): VideoMime | null {
  if (bytes.length >= 12 && ascii(bytes, 4, 4) === "ftyp") return "video/mp4";
  return null;
}

type Box = { type: string; start: number; payload: number; end: number };

/**
 * Walks the boxes that start at `start` and end at `end`. A box declares its own
 * size, so a corrupt length is refused rather than followed.
 */
function boxes(bytes: Uint8Array, start: number, end: number): Box[] {
  const found: Box[] = [];
  let offset = start;

  while (offset + 8 <= end) {
    const size = u32be(bytes, offset);
    const type = ascii(bytes, offset + 4, 4);
    let payload = offset + 8;
    let boxEnd = offset + size;

    if (size === 1) {
      if (offset + 16 > end) return found;
      const large = u32be(bytes, offset + 8) * 2 ** 32 + u32be(bytes, offset + 12);
      payload = offset + 16;
      boxEnd = offset + large;
    } else if (size === 0) {
      boxEnd = end;
    }

    if (boxEnd <= offset || boxEnd > end) return found;
    found.push({ type, start: offset, payload, end: boxEnd });
    offset = boxEnd;
  }

  return found;
}

function find(bytes: Uint8Array, list: Box[], type: string): Box | null {
  return list.find((box) => box.type === type) ?? null;
}

/**
 * Width and height of the first `tkhd` track, in pixels. The matrix is skipped
 * by its fixed length; version 1 widens the timestamps by four bytes each, which
 * moves the size fields from +84 to +96 relative to the box start.
 */
export function readMp4Size(bytes: Uint8Array): VideoSize | null {
  const top = boxes(bytes, 0, bytes.length);
  const moov = find(bytes, top, "moov");
  if (!moov) return null;

  const moovChildren = boxes(bytes, moov.payload, moov.end);
  const trak = find(bytes, moovChildren, "trak");
  if (!trak) return null;

  const trakChildren = boxes(bytes, trak.payload, trak.end);
  const tkhd = find(bytes, trakChildren, "tkhd");
  if (!tkhd) return null;

  const version = bytes[tkhd.start + 8] ?? 0;
  const sizeOffset = version === 1 ? 96 : 84;
  if (tkhd.start + sizeOffset + 8 > tkhd.end) return null;

  const width = Math.round(u32be(bytes, tkhd.start + sizeOffset) / 65536);
  const height = Math.round(u32be(bytes, tkhd.start + sizeOffset + 4) / 65536);
  if (width <= 0 || height <= 0) return null;

  return { width, height };
}

/** Duration from the movie header, or null when it cannot be read. */
export function readMp4Duration(bytes: Uint8Array): number | null {
  const moov = find(bytes, boxes(bytes, 0, bytes.length), "moov");
  if (!moov) return null;

  const mvhd = find(bytes, boxes(bytes, moov.payload, moov.end), "mvhd");
  if (!mvhd) return null;

  const version = bytes[mvhd.start + 8] ?? 0;
  if (version === 1) {
    const timescale = u32be(bytes, mvhd.start + 28);
    const duration = u32be(bytes, mvhd.start + 32) * 2 ** 32 + u32be(bytes, mvhd.start + 36);
    if (timescale <= 0 || duration === 0) return null;
    return Math.round((duration / timescale) * 10) / 10;
  }

  const timescale = u32be(bytes, mvhd.start + 20);
  const duration = u32be(bytes, mvhd.start + 24);
  /* A fragmented file keeps mvhd duration at 0 and carries it per fragment; the
     reader refuses rather than reporting a wrong length (the UI never prints
     one). */
  if (timescale <= 0 || duration === 0) return null;
  return Math.round((duration / timescale) * 10) / 10;
}

export function validateVideoUpload({
  declaredType,
  bytes,
}: {
  declaredType: string;
  bytes: Uint8Array;
}): VideoValidation {
  if (bytes.length === 0) return { ok: false, reason: "empty" };
  if (bytes.length > maxVideoBytes) return { ok: false, reason: "too-large" };
  if (!allowedVideoMimeTypes.includes(declaredType as VideoMime)) {
    return { ok: false, reason: "type-not-allowed" };
  }

  const sniffed = sniffVideoMime(bytes);
  if (!sniffed || sniffed !== declaredType) return { ok: false, reason: "content-mismatch" };

  const size = readMp4Size(bytes);
  if (!size) return { ok: false, reason: "unreadable" };

  return { ok: true, mime: sniffed, extension: "mp4", width: size.width, height: size.height };
}
