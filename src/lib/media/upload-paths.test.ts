import { describe, expect, it } from "vitest";
import { isStoredUpload, uploadRelativePath } from "./upload-paths";

describe("isStoredUpload", () => {
  it("accepts the paths the validator produces", () => {
    expect(isStoredUpload("/uploads/2026/12/abc.png")).toBe(true);
    expect(isStoredUpload("/uploads/2026/12/abc.jpg")).toBe(true);
    expect(isStoredUpload("/uploads/2027/01/abc.webp")).toBe(true);
  });

  it("refuses anything outside the uploads directory", () => {
    expect(isStoredUpload("/images/logo.png")).toBe(false);
    expect(isStoredUpload("uploads/2026/12/abc.png")).toBe(false);
    expect(isStoredUpload("/uploads/2026/12/abc.svg")).toBe(false);
    expect(isStoredUpload("/uploads/../.env")).toBe(false);
    expect(isStoredUpload("/uploads/2026/12/../../secrets.png")).toBe(false);
    expect(isStoredUpload("")).toBe(false);
  });

  it("refuses a path with characters the writer never produces", () => {
    expect(isStoredUpload("/uploads/2026/12/ab c.png")).toBe(false);
    expect(isStoredUpload("/uploads/2026/12/abc.png?x=1")).toBe(false);
  });
});

describe("uploadRelativePath", () => {
  it("strips the leading slash for a valid upload", () => {
    expect(uploadRelativePath("/uploads/2026/12/abc.png")).toBe("uploads/2026/12/abc.png");
  });

  it("returns null for anything it would not delete", () => {
    expect(uploadRelativePath("/images/logo.png")).toBeNull();
    expect(uploadRelativePath("/uploads/2026/12/abc.svg")).toBeNull();
  });
});
