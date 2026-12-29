import { describe, expect, it } from "vitest";
import { serviceCategories, serviceCategoryById } from "./services";

describe("the four service categories", () => {
  it("are exactly the four published categories, in order", () => {
    expect(serviceCategories.map((category) => category.id)).toEqual([
      "market-entry",
      "digital-products",
      "business-systems",
      "market-visibility",
    ]);
    expect(serviceCategories.map((category) => category.name)).toEqual([
      "Market Entry",
      "Digital Products",
      "Business Systems",
      "Market Visibility",
    ]);
  });

  it("explain themselves in short, plain copy", () => {
    for (const category of serviceCategories) {
      expect(category.problem.length).toBeGreaterThan(0);
      expect(category.services.length).toBeGreaterThan(0);
      expect(category.pricingApproach.length).toBeGreaterThan(0);
      /* Short enough to read standing up, on a phone. */
      expect(category.purpose.length).toBeLessThanOrEqual(220);
      expect(category.problem.length).toBeLessThanOrEqual(220);
    }
  });

  it("publish no figure in the pricing approach", () => {
    for (const category of serviceCategories) {
      expect(category.pricingApproach).not.toMatch(/[0-9]/);
      expect(category.pricingApproach).not.toMatch(/[£$€₦]/);
    }
  });

  it("never list the same deliverable under two categories", () => {
    const names = serviceCategories.flatMap((category) => category.services);
    expect(new Set(names).size).toBe(names.length);
  });

  it("avoid jargon in the description", () => {
    for (const category of serviceCategories) {
      expect(category.purpose).not.toMatch(/synerg|leverage|holistic|cutting-edge|bespoke solutions/i);
    }
  });
});

describe("serviceCategoryById", () => {
  it("finds a real category", () => {
    expect(serviceCategoryById("business-systems")?.name).toBe("Business Systems");
  });

  it("returns nothing for an unknown slug", () => {
    expect(serviceCategoryById("not-a-category")).toBeUndefined();
  });
});
