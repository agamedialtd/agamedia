import { describe, expect, it } from "vitest";
import { projectHref, projects } from "./projects";

describe("confirmed project inventory", () => {
  it("holds the five projects confirmed by the founder", () => {
    expect(projects.map((project) => project.name)).toEqual([
      "NOC Voting Platform",
      "Okoiya",
      "Goshbeth Limited",
      "RCCG Rehoboth Centre",
      "Lush Hairs",
    ]);
  });

  it("excludes PowerHalo", () => {
    expect(projects.some((project) => project.name.toLowerCase().includes("powerhalo"))).toBe(false);
  });

  it("has unique slugs and no published case study yet", () => {
    const slugs = projects.map((project) => project.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const project of projects) {
      expect(project.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(project.published).toBe(false);
    }
  });
});

describe("projectHref", () => {
  it("points an unpublished project at the work index", () => {
    expect(projectHref({ slug: "okoiya", published: false })).toBe("/work");
  });

  it("points a published project at its case study", () => {
    expect(projectHref({ slug: "okoiya", published: true })).toBe("/work/okoiya");
  });
});
