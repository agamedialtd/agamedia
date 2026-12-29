import { describe, expect, it } from "vitest";
import { pageMetadata, pageTitle } from "./metadata";

const base = "https://example.test";

describe("pageMetadata", () => {
  it("sets a canonical URL from the rooted path", () => {
    const metadata = pageMetadata(
      { title: "Our Work", description: "Case studies.", path: "/work" },
      base,
    );
    expect(metadata.alternates?.canonical).toBe("https://example.test/work");
  });

  it("keeps the page title as the document title and suffixes the share title", () => {
    const metadata = pageMetadata(
      { title: "About", description: "The studio.", path: "/about" },
      base,
    );
    expect(metadata.title).toBe("About");
    expect(metadata.openGraph?.title).toBe("About — AGA Media");
    expect(metadata.twitter?.title).toBe("About — AGA Media");
  });

  it("uses the site default title on the homepage", () => {
    const metadata = pageMetadata({ description: "Studio.", path: "/" }, base);
    expect(metadata.title).toBeUndefined();
    expect(metadata.openGraph?.title).toBe("AGA Media — Websites, digital products and business systems");
    expect(metadata.alternates?.canonical).toBe("https://example.test/");
  });

  it("points Open Graph and Twitter at the canonical URL and en-GB", () => {
    const metadata = pageMetadata(
      { description: "Case studies.", path: "/work" },
      base,
    );
    expect(metadata.openGraph?.url).toBe("https://example.test/work");
    expect(metadata.openGraph?.locale).toBe("en_GB");
    expect(metadata.openGraph?.siteName).toBe("AGA Media");
    expect((metadata.twitter as { card?: string } | undefined)?.card).toBe("summary_large_image");
  });

  it("adds noindex only when asked", () => {
    const publicPage = pageMetadata({ description: "x", path: "/" }, base);
    const privatePage = pageMetadata(
      { description: "x", path: "/design-system", noIndex: true },
      base,
    );
    expect(publicPage.robots).toBeUndefined();
    expect(privatePage.robots).toEqual({ index: false, follow: false });
  });

  it("points both share formats at the one generated image", () => {
    const metadata = pageMetadata(
      { title: "Our Work", description: "Case studies.", path: "/work" },
      base,
    );
    expect(JSON.stringify(metadata.openGraph)).toContain("https://example.test/og");
    expect(JSON.stringify(metadata.openGraph)).toContain('"width":1200');
    expect(JSON.stringify(metadata.twitter)).toContain("https://example.test/og");
  });

  it("normalises a base URL with a trailing slash", () => {
    const metadata = pageMetadata(
      { description: "x", path: "/assessment" },
      "https://example.test/",
    );
    expect(metadata.alternates?.canonical).toBe("https://example.test/assessment");
  });
});

describe("pageTitle", () => {
  it("suffixes a page title with the site name", () => {
    expect(pageTitle("Insights")).toBe("Insights — AGA Media");
  });

  it("falls back to the site default", () => {
    expect(pageTitle()).toContain("Websites, digital products and business systems");
  });
});
