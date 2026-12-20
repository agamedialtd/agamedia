import { describe, expect, it } from "vitest";
import {
  extensionFor,
  maxImageBytes,
  mediaStoragePath,
  readImageSize,
  sniffImageMime,
  validateImageUpload,
} from "./file-rules";

/* Fixtures are built byte by byte, so the parser is tested against the format
   rather than against a file someone happened to have. */

function png(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(24);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  bytes.set([0x00, 0x00, 0x00, 0x0d], 8);
  bytes.set([0x49, 0x48, 0x44, 0x52], 12); // IHDR
  new DataView(bytes.buffer).setUint32(16, width);
  new DataView(bytes.buffer).setUint32(20, height);
  return bytes;
}

function jpeg(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(24);
  bytes.set([0xff, 0xd8], 0); // SOI
  bytes.set([0xff, 0xe0, 0x00, 0x04, 0x00, 0x00], 2); // APP0, length 4
  bytes.set([0xff, 0xc0, 0x00, 0x0b, 0x08], 8); // SOF0, length 11, precision 8
  bytes[13] = (height >> 8) & 0xff;
  bytes[14] = height & 0xff;
  bytes[15] = (width >> 8) & 0xff;
  bytes[16] = width & 0xff;
  return bytes;
}

function webpVp8x(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(30);
  bytes.set([0x52, 0x49, 0x46, 0x46], 0); // RIFF
  bytes.set([0x57, 0x45, 0x42, 0x50], 8); // WEBP
  bytes.set([0x56, 0x50, 0x38, 0x58], 12); // VP8X
  const w = width - 1;
  const h = height - 1;
  bytes[24] = w & 0xff;
  bytes[25] = (w >> 8) & 0xff;
  bytes[26] = (w >> 16) & 0xff;
  bytes[27] = h & 0xff;
  bytes[28] = (h >> 8) & 0xff;
  bytes[29] = (h >> 16) & 0xff;
  return bytes;
}

function webpVp8l(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(30);
  bytes.set([0x52, 0x49, 0x46, 0x46], 0);
  bytes.set([0x57, 0x45, 0x42, 0x50], 8); // WEBP
  bytes.set([0x56, 0x50, 0x38, 0x4c], 12); // VP8L
  bytes[20] = 0x2f;
  const w = width - 1;
  const h = height - 1;
  bytes[21] = w & 0xff;
  bytes[22] = ((w >> 8) & 0x3f) | ((h & 0x03) << 6);
  bytes[23] = (h >> 2) & 0xff;
  bytes[24] = (h >> 10) & 0x0f;
  return bytes;
}

function text(): Uint8Array {
  return new TextEncoder().encode("This is not an image, whatever the extension says.");
}

describe("sniffImageMime", () => {
  it("recognises the three allowed formats by signature", () => {
    expect(sniffImageMime(png(1, 1))).toBe("image/png");
    expect(sniffImageMime(jpeg(1, 1))).toBe("image/jpeg");
    expect(sniffImageMime(webpVp8x(1, 1))).toBe("image/webp");
    expect(sniffImageMime(webpVp8l(1, 1))).toBe("image/webp");
  });

  it("refuses anything else", () => {
    expect(sniffImageMime(text())).toBeNull();
    expect(sniffImageMime(new Uint8Array([]))).toBeNull();
    expect(sniffImageMime(new Uint8Array([0x89, 0x50]))).toBeNull();
  });
});

describe("readImageSize", () => {
  it("reads PNG dimensions", () => {
    expect(readImageSize(png(1200, 800), "image/png")).toEqual({ width: 1200, height: 800 });
  });

  it("reads JPEG dimensions from the start-of-frame marker", () => {
    expect(readImageSize(jpeg(1600, 900), "image/jpeg")).toEqual({ width: 1600, height: 900 });
  });

  it("reads both WebP variants", () => {
    expect(readImageSize(webpVp8x(1920, 1080), "image/webp")).toEqual({
      width: 1920,
      height: 1080,
    });
    expect(readImageSize(webpVp8l(600, 400), "image/webp")).toEqual({ width: 600, height: 400 });
  });

  it("returns null for a truncated or impossible file", () => {
    expect(readImageSize(png(0, 0), "image/png")).toBeNull();
    expect(readImageSize(new Uint8Array([0xff, 0xd8, 0xff]), "image/jpeg")).toBeNull();
    expect(readImageSize(text(), "image/webp")).toBeNull();
  });
});

describe("validateImageUpload", () => {
  it("accepts a real image and reports its size", () => {
    expect(validateImageUpload({ declaredType: "image/png", bytes: png(800, 600) })).toEqual({
      ok: true,
      mime: "image/png",
      extension: "png",
      width: 800,
      height: 600,
    });
  });

  it("rejects an empty file", () => {
    expect(validateImageUpload({ declaredType: "image/png", bytes: new Uint8Array([]) })).toEqual({
      ok: false,
      reason: "empty",
    });
  });

  it("rejects a file over the size cap", () => {
    const oversized = new Uint8Array(maxImageBytes + 1);
    expect(validateImageUpload({ declaredType: "image/png", bytes: oversized })).toEqual({
      ok: false,
      reason: "too-large",
    });
  });

  it("rejects a type that is not on the allowlist", () => {
    expect(validateImageUpload({ declaredType: "image/gif", bytes: png(1, 1) })).toEqual({
      ok: false,
      reason: "type-not-allowed",
    });
    expect(validateImageUpload({ declaredType: "text/plain", bytes: text() })).toEqual({
      ok: false,
      reason: "type-not-allowed",
    });
  });

  it("rejects a text file renamed as a PNG", () => {
    expect(validateImageUpload({ declaredType: "image/png", bytes: text() })).toEqual({
      ok: false,
      reason: "content-mismatch",
    });
  });

  it("rejects bytes that disagree with the declared type", () => {
    expect(validateImageUpload({ declaredType: "image/jpeg", bytes: png(10, 10) })).toEqual({
      ok: false,
      reason: "content-mismatch",
    });
  });

  it("rejects a real signature with no readable dimensions", () => {
    const truncated = png(1, 1).slice(0, 16);
    expect(validateImageUpload({ declaredType: "image/png", bytes: truncated })).toEqual({
      ok: false,
      reason: "unreadable",
    });
  });
});

describe("extensionFor and mediaStoragePath", () => {
  it("maps each type to one extension", () => {
    expect(extensionFor("image/png")).toBe("png");
    expect(extensionFor("image/jpeg")).toBe("jpg");
    expect(extensionFor("image/webp")).toBe("webp");
  });

  it("builds a UTC year and month path", () => {
    expect(
      mediaStoragePath({ id: "abc", extension: "png", now: new Date("2026-12-31T23:59:59.000Z") }),
    ).toBe("uploads/2026/12/abc.png");
    expect(
      mediaStoragePath({ id: "abc", extension: "webp", now: new Date("2027-01-01T00:00:00.000Z") }),
    ).toBe("uploads/2027/01/abc.webp");
  });
});

