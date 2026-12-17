import { describe, expect, it } from "vitest";
import { footerColumns, isActiveHref, primaryCta, primaryNav } from "./nav";

describe("isActiveHref", () => {
  it("matches the current route exactly", () => {
    expect(isActiveHref("/work", "/work")).toBe(true);
  });

  it("only matches the root at the root", () => {
    expect(isActiveHref("/", "/")).toBe(true);
    expect(isActiveHref("/work", "/")).toBe(false);
  });

  it("does not mark the root active on a nested route", () => {
    expect(isActiveHref("/about", "/")).toBe(false);
  });

  it("matches a parent route on a child route", () => {
    expect(isActiveHref("/work/noc-voting-platform", "/work")).toBe(true);
    expect(isActiveHref("/solutions/market-entry", "/solutions")).toBe(true);
  });

  it("matches on a path boundary, not on a string prefix", () => {
    expect(isActiveHref("/workshop", "/work")).toBe(false);
    expect(isActiveHref("/about-us", "/about")).toBe(false);
  });

  it("does not match a sibling route", () => {
    expect(isActiveHref("/insights", "/about")).toBe(false);
  });
});

describe("primary navigation", () => {
  const primaries = [...primaryNav, primaryCta];

  it("covers exactly the six primary routes", () => {
    expect(primaries.map((item) => item.href)).toEqual([
      "/",
      "/solutions",
      "/work",
      "/about",
      "/insights",
      "/start-a-project",
    ]);
  });

  it("has no duplicate hrefs and uses rooted paths", () => {
    const hrefs = primaries.map((item) => item.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    for (const href of hrefs) expect(href.startsWith("/")).toBe(true);
  });

  it("keeps every footer link inside the primary route set", () => {
    const hrefs = new Set(primaries.map((item) => item.href));
    for (const column of footerColumns) {
      for (const item of column.items) expect(hrefs.has(item.href)).toBe(true);
    }
  });
});
