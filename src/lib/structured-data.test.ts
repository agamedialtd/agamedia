import { describe, expect, it } from "vitest";
import {
  articleSchema,
  faqSchema,
  organizationSchema,
  siteSchema,
  websiteSchema,
} from "./structured-data";

const base = "https://example.test";
const publishedAt = new Date("2026-03-04T09:30:00.000Z");

const article = {
  title: "What a launch site actually needs",
  slug: "launch-site-needs",
  excerpt: "A short excerpt.",
  seoDescription: null,
  publishedAt,
  coverImagePath: "/images/insights/launch.webp",
};

describe("organizationSchema", () => {
  it("states only the facts already published on the site", () => {
    const schema = organizationSchema(base);
    expect(schema["@type"]).toBe("Organization");
    expect(schema.name).toBe("AGA Media");
    expect(schema.legalName).toBe("AGA Media Ltd");
    expect(schema.url).toBe("https://example.test/");
    expect(schema.description).toContain("AGA Media helps businesses");
    expect(schema).not.toHaveProperty("address");
    expect(schema.email).toBe("agamediaservices@gmail.com");
    expect(schema.telephone).toBe("+2347026045078");
  });
});


describe("websiteSchema", () => {
  it("names the site and links it to the organisation by id", () => {
    const schema = websiteSchema(base);
    expect(schema["@type"]).toBe("WebSite");
    expect(schema.inLanguage).toBe("en-GB");
    expect(schema.publisher).toEqual({ "@id": "https://example.test/#organization" });
  });
});

describe("siteSchema", () => {
  it("wraps both nodes in one graph with a single context", () => {
    const schema = siteSchema(base);
    expect(schema["@context"]).toBe("https://schema.org");
    expect(schema["@graph"].map((node) => node["@type"])).toEqual(["Organization", "WebSite"]);
  });

  it("survives a JSON round trip with no undefined values serialised", () => {
    const parsed = JSON.parse(JSON.stringify(siteSchema(base))) as {
      "@graph": Array<Record<string, unknown>>;
    };
    for (const node of parsed["@graph"]) {
      for (const [key, value] of Object.entries(node)) {
        expect(value, `${node["@type"]}.${key}`).not.toBeUndefined();
      }
    }
  });
});

describe("articleSchema", () => {
  it("publishes the article URL, date and publisher", () => {
    const schema = articleSchema(article, base);
    expect(schema["@type"]).toBe("Article");
    expect(schema.url).toBe("https://example.test/insights/launch-site-needs");
    expect(schema.datePublished).toBe(publishedAt.toISOString());
    expect(schema.author).toEqual({ "@id": "https://example.test/#organization" });
    expect(schema.image).toBe("https://example.test/images/insights/launch.webp");
  });

  it("prefers the SEO description and omits an image that does not exist", () => {
    const schema = articleSchema(
      { ...article, seoDescription: "Search copy.", coverImagePath: null },
      base,
    );
    expect(schema.description).toBe("Search copy.");
    expect(schema.image).toBeUndefined();
    expect(JSON.stringify(schema)).not.toContain('"image"');
  });
});

describe("faqSchema", () => {
  it("marks up every published question and answer", () => {
    const schema = faqSchema();
    expect(schema["@type"]).toBe("FAQPage");
    expect(schema.mainEntity.length).toBeGreaterThanOrEqual(5);
    for (const entry of schema.mainEntity) {
      expect(entry.name.length).toBeGreaterThan(0);
      expect(entry.acceptedAnswer.text.length).toBeGreaterThan(0);
    }
  });

  it("publishes no figure, so an answer cannot be quoted as a price", () => {
    const text = faqSchema()
      .mainEntity.map((entry) => entry.acceptedAnswer.text)
      .join(" ");
    expect(text).not.toMatch(/[£$€₦]\s?\d/);
  });
});

