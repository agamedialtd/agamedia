import { describe, expect, it } from "vitest";
import { projects } from "@/content/projects";
import { projectSeed } from "./seed-data";

describe("project seed", () => {
  it("seeds one draft row per confirmed project", () => {
    expect(projectSeed).toHaveLength(projects.length);
    expect(projectSeed.map((row) => row.name)).toEqual(projects.map((project) => project.name));
    for (const row of projectSeed) expect(row.status).toBe("draft");
    for (const row of projectSeed) expect(row.featured).toBe(false);
  });

  it("keeps slugs unique and display order stable", () => {
    const slugs = projectSeed.map((row) => row.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(projectSeed.map((row) => row.displayOrder)).toEqual(
      projectSeed.map((_, index) => index),
    );
  });

  it("carries no unverified content", () => {
    for (const row of projectSeed) {
      expect(Object.keys(row).sort()).toEqual(
        ["displayOrder", "featured", "name", "slug", "status"].sort(),
      );
    }
  });
});
