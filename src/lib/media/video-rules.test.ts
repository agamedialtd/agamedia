import { describe, expect, it } from "vitest";
import {
  readMp4Duration,
  readMp4Size,
  sniffVideoMime,
  validateVideoUpload,
} from "./video-rules";

/**
 * Synthetic ISO base media files: a `moov` holding one `trak` with a `tkhd`, and
 * a `mvhd`. Built here rather than committed, so the reader is tested against
 * the box layout and not against one particular encoder.
 */
function box(type: string, payload: Uint8Array): Uint8Array {
  const out = new Uint8Array(payload.length + 8);
  const size = out.length;
  out[0] = (size >>> 24) & 0xff;
  out[1] = (size >>> 16) & 0xff;
  out[2] = (size >>> 8) & 0xff;
  out[3] = size & 0xff;
  for (let index = 0; index < 4; index += 1) out[4 + index] = type.charCodeAt(index);
  out.set(payload, 8);
  return out;
}

function fixed16(value: number): number {
  return Math.round(value * 65536) >>> 0;
}

function writeU32(target: Uint8Array, offset: number, value: number): void {
  target[offset] = (value >>> 24) & 0xff;
  target[offset + 1] = (value >>> 16) & 0xff;
  target[offset + 2] = (value >>> 8) & 0xff;
  target[offset + 3] = value & 0xff;
}

function tkhd(version: 0 | 1, width: number, height: number): Uint8Array {
  const head = version === 1 ? 4 + 32 + 16 + 36 : 4 + 20 + 16 + 36;
  const payload = new Uint8Array(head + 8);
  payload[0] = version;
  writeU32(payload, head, fixed16(width));
  writeU32(payload, head + 4, fixed16(height));
  return payload;
}

function mvhd(version: 0 | 1, timescale: number, duration: number): Uint8Array {
  const payload = new Uint8Array(version === 1 ? 40 : 28);
  payload[0] = version;
  if (version === 1) {
    writeU32(payload, 20, timescale);
    writeU32(payload, 24, 0);
    writeU32(payload, 28, duration);
  } else {
    writeU32(payload, 12, timescale);
    writeU32(payload, 16, duration);
  }
  return payload;
}

function mp4({
  version = 0 as 0 | 1,
  width = 1920,
  height = 1080,
  timescale = 600,
  duration = 9000,
}: {
  version?: 0 | 1;
  width?: number;
  height?: number;
  timescale?: number;
  duration?: number;
} = {}): Uint8Array {
  const ftyp = box("ftyp", new Uint8Array([0x69, 0x73, 0x6f, 0x6d, 0, 0, 0, 0]));
  const trak = box("trak", box("tkhd", tkhd(version, width, height)));
  const moov = box("moov", new Uint8Array([...box("mvhd", mvhd(version, timescale, duration)), ...trak]));
  const out = new Uint8Array(ftyp.length + moov.length);
  out.set(ftyp, 0);
  out.set(moov, ftyp.length);
  return out;
}

describe("sniffVideoMime", () => {
  it("recognises an ISO base media file by its ftyp box", () => {
    expect(sniffVideoMime(mp4())).toBe("video/mp4");
  });

  it("refuses anything without the signature", () => {
    expect(sniffVideoMime(new Uint8Array([0, 0, 0, 8, 0x6d, 0x6f, 0x6f, 0x76]))).toBeNull();
    expect(sniffVideoMime(new Uint8Array(0))).toBeNull();
  });
});

describe("readMp4Size", () => {
  it("reads version 0 dimensions", () => {
    expect(readMp4Size(mp4({ width: 1920, height: 1080 }))).toEqual({ width: 1920, height: 1080 });
  });

  it("reads version 1 dimensions, whose timestamps are twice as wide", () => {
    expect(readMp4Size(mp4({ version: 1, width: 1080, height: 1920 }))).toEqual({
      width: 1080,
      height: 1920,
    });
  });

  it("refuses a file with no movie header, no track or an empty size", () => {
    expect(readMp4Size(box("ftyp", new Uint8Array(8)))).toBeNull();
    expect(readMp4Size(mp4({ width: 0, height: 0 }))).toBeNull();
    expect(readMp4Size(new Uint8Array(0))).toBeNull();
  });

  it("refuses a box whose declared length runs past the file", () => {
    const bytes = mp4();
    bytes[0] = 0x00;
    bytes[1] = 0x00;
    bytes[2] = 0x00;
    bytes[3] = 0xff;
    expect(readMp4Size(bytes)).toBeNull();
  });
});

describe("readMp4Duration", () => {
  it("divides the duration by the timescale", () => {
    expect(readMp4Duration(mp4({ timescale: 600, duration: 9000 }))).toBe(15);
  });

  it("returns null when there is no movie header or the timescale is zero", () => {
    expect(readMp4Duration(box("ftyp", new Uint8Array(8)))).toBeNull();
    expect(readMp4Duration(mp4({ timescale: 0, duration: 9000 }))).toBeNull();
  });

  it("returns null for a fragmented file that leaves the duration at zero", () => {
    expect(readMp4Duration(mp4({ timescale: 600, duration: 0 }))).toBeNull();
  });
});

describe("validateVideoUpload", () => {
  it("accepts a real mp4 with a declared video/mp4 type", () => {
    const result = validateVideoUpload({ declaredType: "video/mp4", bytes: mp4() });
    expect(result).toMatchObject({ ok: true, extension: "mp4", width: 1920, height: 1080 });
  });

  it("refuses an empty file", () => {
    expect(validateVideoUpload({ declaredType: "video/mp4", bytes: new Uint8Array(0) })).toEqual({
      ok: false,
      reason: "empty",
    });
  });

  it("refuses a type outside the allow list", () => {
    expect(
      validateVideoUpload({ declaredType: "video/quicktime", bytes: mp4() }),
    ).toEqual({ ok: false, reason: "type-not-allowed" });
  });

  it("refuses bytes that do not match the declared type", () => {
    expect(
      validateVideoUpload({ declaredType: "video/mp4", bytes: new Uint8Array(64) }),
    ).toEqual({ ok: false, reason: "content-mismatch" });
  });

  it("refuses a file whose dimensions cannot be read", () => {
    expect(validateVideoUpload({ declaredType: "video/mp4", bytes: mp4({ width: 0 }) })).toEqual({
      ok: false,
      reason: "unreadable",
    });
  });

  it("refuses a file over the size limit", () => {
    const bytes = new Uint8Array(41 * 1024 * 1024);
    bytes.set([0, 0, 0, 0x20, 0x66, 0x74, 0x79, 0x70]);
    expect(validateVideoUpload({ declaredType: "video/mp4", bytes })).toEqual({
      ok: false,
      reason: "too-large",
    });
  });
});
