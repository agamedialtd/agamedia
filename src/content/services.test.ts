import { describe, expect, it } from "vitest";
import { serviceCategories, serviceCategoryById } from "./services";

describe("the four service categories", () => {
  it("are exactly the blueprint's four, in order", () => {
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

  it("answer every question the page template asks", () => {
    for (const category of serviceCategories) {
      expect(category.problem.length).toBeGreaterThan(0);
      expect(category.audience.length).toBeGreaterThan(0);
      expect(category.services.length).toBeGreaterThan(0);
      expect(category.process.length).toBeGreaterThan(0);
      expect(category.receives.length).toBeGreaterThan(0);
      expect(category.pricingApproach.length).toBeGreaterThan(0);
    }
  });

  it("publish no figure in the pricing approach", () => {
    for (const category of serviceCategories) {
      expect(category.pricingApproach).not.toMatch(/[0-9]/);
      expect(category.pricingApproach).not.toMatch(/[£$€]/);
    }
  });

  it("never repeat a service name across two categories", () => {
    const names = serviceCategories.flatMap((category) => category.services);
    expect(new Set(names).size).toBe(names.length);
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
