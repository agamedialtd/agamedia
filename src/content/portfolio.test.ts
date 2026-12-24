import { describe, expect, it } from "vitest";
import type { PublishedProject } from "./visibility";
import {
  caseStudySections,
  filterProjectsByCategory,
  nextProject,
  projectCardVariant,
  projectCategories,
  projectsForCategory,
  relatedProjects,
} from "./portfolio";

function project(overrides: Partial<PublishedProject> & Pick<PublishedProject, "slug" | "name">) {
  return {
    client: null,
    industry: null,
    category: null,
    summary: null,
    challenge: null,
    approach: null,
    solution: null,
    agaRole: null,
    deliverables: [],
    technologyStack: [],
    verifiedOutcomes: [],
    completionYear: null,
    featured: false,
    media: [],
    ...overrides,
  } satisfies PublishedProject;
}

describe("projectCategories", () => {
  it("returns each present category once, in display order", () => {
    const projects = [
      project({ slug: "a", name: "A", category: "Digital Products" }),
      project({ slug: "b", name: "B", category: "Business Systems" }),
      project({ slug: "c", name: "C", category: "Digital Products" }),
      project({ slug: "d", name: "D" }),
    ];
    expect(projectCategories(projects)).toEqual(["Digital Products", "Business Systems"]);
  });

  it("returns nothing when no category is verified", () => {
    expect(projectCategories([project({ slug: "a", name: "A" })])).toEqual([]);
  });
});

describe("filterProjectsByCategory", () => {
  const projects = [
    project({ slug: "a", name: "A", category: "Digital Products" }),
    project({ slug: "b", name: "B", category: "Business Systems" }),
  ];

  it("keeps only the requested category", () => {
    expect(filterProjectsByCategory(projects, "Business Systems").map((p) => p.slug)).toEqual(["b"]);
  });

  it("shows everything for an absent filter", () => {
    expect(filterProjectsByCategory(projects)).toHaveLength(2);
    expect(filterProjectsByCategory(projects, undefined)).toHaveLength(2);
  });

  it("does not invent a match for an unknown category", () => {
    expect(filterProjectsByCategory(projects, "Market Entry")).toEqual([]);
  });
});

describe("projectCardVariant", () => {
  it("is large only with real imagery", () => {
    expect(
      projectCardVariant(
        project({
          slug: "a",
          name: "A",
          media: [
            {
              filePath: "/uploads/a.webp",
              mediaType: "image",
              posterPath: null,
              altText: "A screen",
              width: 1600,
              height: 900,
            },
          ],
        }),
      ),
    ).toBe("large");
  });

  it("is row when there is a summary or verified facts", () => {
    expect(projectCardVariant(project({ slug: "a", name: "A", summary: "A summary." }))).toBe("row");
    expect(projectCardVariant(project({ slug: "a", name: "A", client: "A client" }))).toBe("row");
  });

  it("is list for a name-only record", () => {
    expect(projectCardVariant(project({ slug: "a", name: "A" }))).toBe("list");
  });
});
describe("relatedProjects", () => {
  const projects = [
    project({ slug: "a", name: "A", category: "Business Systems" }),
    project({ slug: "b", name: "B", category: "Business Systems" }),
    project({ slug: "c", name: "C", category: "Business Systems" }),
    project({ slug: "d", name: "D", category: "Business Systems" }),
    project({ slug: "e", name: "E", category: "Digital Products" }),
  ];

  it("shares a category, excludes itself and respects the limit", () => {
    const related = relatedProjects(projects, projects[0], 2);
    expect(related.map((p) => p.slug)).toEqual(["b", "c"]);
  });

  it("returns nothing for an uncategorised project", () => {
    const uncategorised = project({ slug: "f", name: "F" });
    expect(relatedProjects([...projects, uncategorised], uncategorised)).toEqual([]);
  });
});

describe("nextProject", () => {
  const projects = [
    project({ slug: "a", name: "A" }),
    project({ slug: "b", name: "B" }),
    project({ slug: "c", name: "C" }),
  ];

  it("follows display order", () => {
    expect(nextProject(projects, "a")?.slug).toBe("b");
    expect(nextProject(projects, "b")?.slug).toBe("c");
  });

  it("wraps from the last project to the first", () => {
    expect(nextProject(projects, "c")?.slug).toBe("a");
  });

  it("has no next project when only one is published", () => {
    expect(nextProject([project({ slug: "a", name: "A" })], "a")).toBeNull();
  });

  it("has no next project for an unknown slug", () => {
    expect(nextProject(projects, "missing")).toBeNull();
  });
});

describe("caseStudySections", () => {
  it("omits every section it cannot support", () => {
    const sections = caseStudySections(project({ slug: "a", name: "A" }), [], null, false);
    expect(sections).toEqual({
      facts: false,
      challenge: false,
      approach: false,
      solution: false,
      deliverables: false,
      technology: false,
      media: false,
      outcomes: false,
      testimonial: false,
      related: false,
      next: false,
      cta: true,
    });
  });

  it("supports the sections with verified content present", () => {
    const subject = project({
      slug: "a",
      name: "A",
      client: "A client",
      completionYear: 2026,
      challenge: "The challenge.",
      approach: "The approach.",
      solution: "The solution.",
      deliverables: ["A website"],
      technologyStack: ["Next.js"],
      verifiedOutcomes: ["Verified outcome"],
      media: [
        {
          filePath: "/uploads/a.webp",
          mediaType: "image",
          posterPath: null,
          altText: "A screen",
          width: 1600,
          height: 900,
        },
      ],
      category: "Business Systems",
    });
    const other = project({ slug: "b", name: "B", category: "Business Systems" });
    expect(caseStudySections(subject, [other], other, true)).toEqual({
      facts: true,
      challenge: true,
      approach: true,
      solution: true,
      deliverables: true,
      technology: true,
      media: true,
      outcomes: true,
      testimonial: true,
      related: true,
      next: true,
      cta: true,
    });
  });

  it("treats a missing year as absent and a real year as present", () => {
    expect(caseStudySections(project({ slug: "a", name: "A" }), [], null, false).facts).toBe(false);
    expect(
      caseStudySections(project({ slug: "a", name: "A", completionYear: 2026 }), [], null, false).facts,
    ).toBe(true);
  });
});


describe("projectsForCategory", () => {
  const projects = [
    project({ slug: "a", name: "A", category: "Market Visibility" }),
    project({ slug: "b", name: "B", category: "Business Systems" }),
    project({ slug: "c", name: "C", category: "Market Visibility" }),
  ];

  it("keeps only that category, in order", () => {
    expect(projectsForCategory(projects, "Market Visibility").map((p) => p.slug)).toEqual([
      "a",
      "c",
    ]);
  });

  it("returns nothing when the category has no published project", () => {
    expect(projectsForCategory(projects, "Market Entry")).toEqual([]);
  });
});

