import { describe, expect, it } from "vitest";
import type { PublishedTestimonial } from "./visibility";
import {
  homepageTestimonials,
  testimonialsForProject,
  testimonialsForService,
} from "./testimonials";

function quote(overrides: Partial<PublishedTestimonial> & Pick<PublishedTestimonial, "quote">) {
  return {
    authorName: "A. Client",
    authorRole: null,
    organisation: null,
    imagePath: null,
    featured: false,
    projectSlug: null,
    projectName: null,
    serviceSlug: null,
    serviceName: null,
    ...overrides,
  } satisfies PublishedTestimonial;
}

const testimonials = [
  quote({ quote: "One.", projectSlug: "noc-voting-platform", projectName: "NOC Voting Platform" }),
  quote({ quote: "Two.", serviceSlug: "market-entry", serviceName: "Market Entry", featured: true }),
  quote({ quote: "Three.", projectSlug: "okoiya", projectName: "Okoiya" }),
];

describe("testimonialsForProject", () => {
  it("keeps only the quotes attached to that project", () => {
    expect(testimonialsForProject(testimonials, "okoiya").map((t) => t.quote)).toEqual(["Three."]);
  });

  it("returns nothing for a project without a quote or an unknown slug", () => {
    expect(testimonialsForProject(testimonials, "lush-hairs")).toEqual([]);
    expect(testimonialsForProject(testimonials, "missing")).toEqual([]);
  });
});

describe("testimonialsForService", () => {
  it("keeps only the quotes attached to that service", () => {
    expect(testimonialsForService(testimonials, "market-entry").map((t) => t.quote)).toEqual([
      "Two.",
    ]);
  });

  it("does not treat a project quote as a service quote", () => {
    expect(testimonialsForService(testimonials, "noc-voting-platform")).toEqual([]);
  });
});

describe("homepageTestimonials", () => {
  it("puts featured quotes first", () => {
    expect(homepageTestimonials(testimonials).map((t) => t.quote)).toEqual(["Two.", "One."]);
  });

  it("respects the limit and never exceeds what exists", () => {
    expect(homepageTestimonials(testimonials, 1)).toHaveLength(1);
    expect(homepageTestimonials([quote({ quote: "Only." })], 5)).toHaveLength(1);
  });

  it("returns nothing when no quote is publishable", () => {
    expect(homepageTestimonials([])).toEqual([]);
  });
});
