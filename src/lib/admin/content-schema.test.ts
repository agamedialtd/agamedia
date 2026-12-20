import { describe, expect, it } from "vitest";
import {
  articlePublishBlockers,
  isContentStatus,
  isSlug,
  parseArticleForm,
  parseLines,
  parseMediaAlt,
  parseProjectForm,
  parseTestimonialForm,
  projectPublishBlockers,
  projectPublishWarnings,
  slugify,
  testimonialPublishBlockers,
} from "./content-schema";

describe("slugify and isSlug", () => {
  it("builds a lowercase hyphenated slug", () => {
    expect(slugify("Hello, World!")).toBe("hello-world");
    expect(slugify("  NOC  Voting   Platform ")).toBe("noc-voting-platform");
    expect(slugify("Café Réhoboth")).toBe("cafe-rehoboth");
    expect(slugify("2024 / 2025 results")).toBe("2024-2025-results");
  });

  it("never leaves a leading or trailing hyphen", () => {
    expect(slugify("--- Leading and trailing ---")).toBe("leading-and-trailing");
    expect(slugify("!!!")).toBe("");
  });

  it("caps the length without leaving a trailing hyphen", () => {
    const slug = slugify(`${"a".repeat(79)} b`);
    expect(slug.length).toBeLessThanOrEqual(80);
    expect(slug.endsWith("-")).toBe(false);
  });

  it("accepts only the stored slug shape", () => {
    expect(isSlug("noc-voting-platform")).toBe(true);
    expect(isSlug("a")).toBe(true);
    expect(isSlug("")).toBe(false);
    expect(isSlug("Noc-Voting")).toBe(false);
    expect(isSlug("noc--voting")).toBe(false);
    expect(isSlug("-noc")).toBe(false);
    expect(isSlug("noc voting")).toBe(false);
  });
});

describe("parseLines", () => {
  it("splits, trims and drops blanks", () => {
    expect(parseLines("One\n\n  Two  \n", 10, 50)).toEqual(["One", "Two"]);
  });

  it("removes duplicates regardless of case", () => {
    expect(parseLines("Next.js\nnext.js\nPostgres", 10, 50)).toEqual(["Next.js", "Postgres"]);
  });

  it("stops at the item limit and clips long items", () => {
    expect(parseLines("a\nb\nc", 2, 50)).toEqual(["a", "b"]);
    expect(parseLines("x".repeat(60), 10, 10)).toEqual(["x".repeat(10)]);
  });

  it("returns an empty list for a non-string", () => {
    expect(parseLines(undefined, 10, 50)).toEqual([]);
  });
});

describe("parseProjectForm", () => {
  it("derives a slug from the name when the slug is blank", () => {
    const result = parseProjectForm({ name: "Harbour Rebuild" });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.slug).toBe("harbour-rebuild");
      expect(result.data.deliverables).toEqual([]);
      expect(result.data.featured).toBe(false);
      expect(result.data.displayOrder).toBe(0);
      expect(result.data.completionYear).toBeNull();
      expect(result.data.summary).toBeNull();
    }
  });

  it("parses list fields, a year, a checkbox and an order", () => {
    const result = parseProjectForm({
      name: "Harbour",
      slug: "Harbour Rebuild",
      deliverables: "Design\nBuild",
      technologyStack: "Next.js",
      completionYear: "2024",
      featured: "on",
      displayOrder: "3",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.slug).toBe("harbour-rebuild");
      expect(result.data.deliverables).toEqual(["Design", "Build"]);
      expect(result.data.completionYear).toBe(2024);
      expect(result.data.featured).toBe(true);
      expect(result.data.displayOrder).toBe(3);
    }
  });

  it("rejects a missing name and a missing slug", () => {
    const result = parseProjectForm({ name: "" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.name).toBe("Add a project name");
      expect(result.errors.slug).toBe("Add a slug");
    }
  });

  it("rejects an impossible year or order", () => {
    expect(parseProjectForm({ name: "A", completionYear: "1899" }).ok).toBe(false);
    expect(parseProjectForm({ name: "A", completionYear: "2101" }).ok).toBe(false);
    expect(parseProjectForm({ name: "A", displayOrder: "1000" }).ok).toBe(false);
    expect(parseProjectForm({ name: "A", displayOrder: "-1" }).ok).toBe(false);
    expect(parseProjectForm({ name: "A", displayOrder: "abc" }).ok).toBe(false);
  });
});

describe("projectPublishBlockers", () => {
  const complete = {
    name: "Harbour",
    slug: "harbour",
    summary: "A summary.",
    challenge: "A challenge.",
    approach: null,
    solution: null,
    mediaCount: 0,
  };

  it("passes a record that can support the page", () => {
    expect(projectPublishBlockers(complete)).toEqual([]);
  });

  it("refuses a case study with no write-up", () => {
    expect(projectPublishBlockers({ ...complete, challenge: null })).toEqual([
      "Add the challenge, the approach or the solution: a case study with no write-up.",
    ]);
  });

  it("refuses a missing summary or slug", () => {
    expect(projectPublishBlockers({ ...complete, summary: null })).toEqual([
      "Add a summary: it is the listing copy.",
    ]);
    expect(projectPublishBlockers({ ...complete, slug: "Not A Slug" })).toEqual([
      "Add a slug: lowercase letters, numbers and single hyphens.",
    ]);
  });

  it("warns, but does not block, when there is no imagery", () => {
    expect(projectPublishWarnings({ mediaCount: 0 })).toHaveLength(1);
    expect(projectPublishWarnings({ mediaCount: 2 })).toEqual([]);
  });
});

describe("parseTestimonialForm", () => {
  it("defaults permission to pending and links to null", () => {
    const result = parseTestimonialForm({ quote: "They delivered.", authorName: "Ada" });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.permissionStatus).toBe("pending");
      expect(result.data.projectId).toBeNull();
      expect(result.data.serviceId).toBeNull();
    }
  });

  it("rejects an unknown permission status", () => {
    const result = parseTestimonialForm({
      quote: "Q",
      authorName: "A",
      permissionStatus: "maybe",
    });
    expect(result.ok).toBe(false);
  });

  it("rejects a project id that is not a uuid", () => {
    const result = parseTestimonialForm({ quote: "Q", authorName: "A", projectId: "project-1" });
    expect(result.ok).toBe(false);
  });

  it("blocks publishing without recorded permission", () => {
    expect(
      testimonialPublishBlockers({ quote: "Q", authorName: "A", permissionStatus: "pending" }),
    ).toEqual(["Record the client's permission as approved before publishing."]);
    expect(
      testimonialPublishBlockers({ quote: "Q", authorName: "A", permissionStatus: "approved" }),
    ).toEqual([]);
  });
});

describe("parseArticleForm and its blockers", () => {
  it("derives the slug from the title", () => {
    const result = parseArticleForm({ title: "Why search changed" });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.slug).toBe("why-search-changed");
  });

  it("rejects an over-long SEO title", () => {
    const result = parseArticleForm({ title: "A", seoTitle: "x".repeat(71) });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.seoTitle).toBe("SEO title is too long");
  });

  it("refuses to publish without an excerpt or a body", () => {
    expect(
      articlePublishBlockers({ title: "A", slug: "a", excerpt: null, content: "Body" }),
    ).toEqual(["Add an excerpt: it is the listing copy."]);
    expect(
      articlePublishBlockers({ title: "A", slug: "a", excerpt: "E", content: null }),
    ).toEqual(["Add the article body."]);
    expect(
      articlePublishBlockers({ title: "A", slug: "a", excerpt: "E", content: "Body" }),
    ).toEqual([]);
  });
});

describe("parseMediaAlt", () => {
  it("requires a real description", () => {
    expect(parseMediaAlt("   ").ok).toBe(false);
    expect(parseMediaAlt("A screenshot of the voting dashboard").ok).toBe(true);
    expect(parseMediaAlt("x".repeat(201)).ok).toBe(false);
  });
});

describe("isContentStatus", () => {
  it("accepts only the three stored values", () => {
    expect(isContentStatus("draft")).toBe(true);
    expect(isContentStatus("published")).toBe(true);
    expect(isContentStatus("archived")).toBe(true);
    expect(isContentStatus("live")).toBe(false);
  });
});

