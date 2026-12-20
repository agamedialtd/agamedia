/**
 * Upload rules for editorial imagery (Stage 13). Pure and byte-level: the
 * declared MIME type is a hint from the browser, so the signature is checked as
 * well and the dimensions are read here rather than trusted from the client.
 *
 * The public media gate (`isPublicProjectMedia`) refuses an image without real
 * alt text and known dimensions, so a file that cannot be measured cannot be
 * published in the first place.
 */
export const maxImageBytes = 5 * 1024 * 1024;

export const allowedImageMimeTypes = ["image/png", "image/jpeg", "image/webp"] as const;

export type ImageMime = (typeof allowedImageMimeTypes)[number];

export type ImageSize = { width: number; height: number };

export type ImageValidation =
  | { ok: true; mime: ImageMime; extension: string; width: number; height: number }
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

function u16be(bytes: Uint8Array, offset: number): number {
  return ((bytes[offset] ?? 0) << 8) | (bytes[offset + 1] ?? 0);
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

export function sniffImageMime(bytes: Uint8Array): ImageMime | null {
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  if (bytes.length >= 12 && ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") {
    return "image/webp";
  }

  return null;
}

/** PNG stores the dimensions in the IHDR chunk, big-endian, after the signature. */
function readPngSize(bytes: Uint8Array): ImageSize | null {
  if (bytes.length < 24 || ascii(bytes, 12, 4) !== "IHDR") return null;
  const width = u32be(bytes, 16);
  const height = u32be(bytes, 20);
  return width > 0 && height > 0 ? { width, height } : null;
}

const startOfFrameMarkers = new Set([
  0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf,
]);

/** JPEG walks the marker segments until a start-of-frame marker carries the size. */
function readJpegSize(bytes: Uint8Array): ImageSize | null {
  let offset = 2;

  while (offset + 1 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }

    let marker = bytes[offset + 1] ?? 0;
    while (marker === 0xff && offset + 2 < bytes.length) {
      offset += 1;
      marker = bytes[offset + 1] ?? 0;
    }

    offset += 2;

    /* Standalone markers carry no length field. */
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) continue;

    if (offset + 1 >= bytes.length) return null;
    const length = u16be(bytes, offset);
    if (length < 2) return null;

    if (startOfFrameMarkers.has(marker)) {
      if (offset + 6 >= bytes.length) return null;
      const height = u16be(bytes, offset + 3);
      const width = u16be(bytes, offset + 5);
      return width > 0 && height > 0 ? { width, height } : null;
    }

    offset += length;
  }

  return null;
}

/** WebP has three container variants; all three are readable without a decoder. */
function readWebpSize(bytes: Uint8Array): ImageSize | null {
  if (bytes.length < 30) return null;
  const chunk = ascii(bytes, 12, 4);

  if (chunk === "VP8X") {
    const width = 1 + ((bytes[24] ?? 0) | ((bytes[25] ?? 0) << 8) | ((bytes[26] ?? 0) << 16));
    const height = 1 + ((bytes[27] ?? 0) | ((bytes[28] ?? 0) << 8) | ((bytes[29] ?? 0) << 16));
    return { width, height };
  }

  if (chunk === "VP8L") {
    if (bytes[20] !== 0x2f) return null;
    const b0 = bytes[21] ?? 0;
    const b1 = bytes[22] ?? 0;
    const b2 = bytes[23] ?? 0;
    const b3 = bytes[24] ?? 0;
    const width = 1 + (((b1 & 0x3f) << 8) | b0);
    const height = 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
    return { width, height };
  }

  if (chunk === "VP8 ") {
    if (bytes[23] !== 0x9d || bytes[24] !== 0x01 || bytes[25] !== 0x2a) return null;
    const width = (((bytes[26] ?? 0) | ((bytes[27] ?? 0) << 8)) & 0x3fff) || 0;
    const height = (((bytes[28] ?? 0) | ((bytes[29] ?? 0) << 8)) & 0x3fff) || 0;
    return width > 0 && height > 0 ? { width, height } : null;
  }

  return null;
}

export function readImageSize(bytes: Uint8Array, mime: ImageMime): ImageSize | null {
  if (mime === "image/png") return readPngSize(bytes);
  if (mime === "image/jpeg") return readJpegSize(bytes);
  return readWebpSize(bytes);
}

export function extensionFor(mime: ImageMime): string {
  if (mime === "image/png") return "png";
  if (mime === "image/jpeg") return "jpg";
  return "webp";
}

/**
 * The declared type must be allowed, the bytes must agree with it, and the file
 * must be measurable. Anything else is refused before a byte reaches storage.
 */
export function validateImageUpload({
  declaredType,
  bytes,
}: {
  declaredType: string;
  bytes: Uint8Array;
}): ImageValidation {
  if (bytes.length === 0) return { ok: false, reason: "empty" };
  if (bytes.length > maxImageBytes) return { ok: false, reason: "too-large" };
  if (!allowedImageMimeTypes.includes(declaredType as ImageMime)) {
    return { ok: false, reason: "type-not-allowed" };
  }

  const sniffed = sniffImageMime(bytes);
  if (!sniffed || sniffed !== declaredType) return { ok: false, reason: "content-mismatch" };

  const size = readImageSize(bytes, sniffed);
  if (!size) return { ok: false, reason: "unreadable" };

  return {
    ok: true,
    mime: sniffed,
    extension: extensionFor(sniffed),
    width: size.width,
    height: size.height,
  };
}

/**
 * `uploads/YYYY/MM/<id>.<ext>`, with the month in UTC so two servers cannot
 * disagree about which folder a file belongs in.
 */
export function mediaStoragePath({
  id,
  extension,
  now,
}: {
  id: string;
  extension: string;
  now: Date;
}): string {
  const year = String(now.getUTCFullYear());
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `uploads/${year}/${month}/${id}.${extension}`;
}

