import { describe, expect, it } from "vitest";
import {
  clampPage,
  dateRange,
  emptyEnquiryFilters,
  filterQueryString,
  hasActiveFilters,
  pageCount,
  pageWindow,
  parseEnquiryFilters,
  parseIsoDate,
} from "./enquiry-filters";

describe("parseEnquiryFilters", () => {
  it("returns the defaults for an empty query", () => {
    expect(parseEnquiryFilters({})).toEqual(emptyEnquiryFilters);
  });

  it("trims the search and caps its length", () => {
    expect(parseEnquiryFilters({ q: "  Ada  " }).q).toBe("Ada");
    expect(parseEnquiryFilters({ q: "x".repeat(200) }).q).toHaveLength(120);
  });

  it("takes the first value of a repeated parameter", () => {
    expect(parseEnquiryFilters({ status: ["qualified", "lost"] }).status).toBe("qualified");
  });

  it("ignores a status or service it does not recognise", () => {
    expect(parseEnquiryFilters({ status: "Qualified" }).status).toBe("all");
    expect(parseEnquiryFilters({ status: "deleted" }).status).toBe("all");
    expect(parseEnquiryFilters({ service: "rocket" }).service).toBe("all");
    expect(parseEnquiryFilters({ service: "website" }).service).toBe("website");
  });

  it("rejects junk dates but keeps real ones", () => {
    expect(parseEnquiryFilters({ from: "2026-02-31" }).from).toBeNull();
    expect(parseEnquiryFilters({ from: "yesterday" }).from).toBeNull();
    expect(parseEnquiryFilters({ from: "2026-02-28" }).from).toBe("2026-02-28");
    expect(parseEnquiryFilters({ to: "2026-12-01" }).to).toBe("2026-12-01");
  });

  it("never returns a page below one", () => {
    expect(parseEnquiryFilters({ page: "0" }).page).toBe(1);
    expect(parseEnquiryFilters({ page: "-4" }).page).toBe(1);
    expect(parseEnquiryFilters({ page: "abc" }).page).toBe(1);
    expect(parseEnquiryFilters({ page: "3" }).page).toBe(3);
  });
});

describe("parseIsoDate", () => {
  it("accepts a real calendar date only", () => {
    expect(parseIsoDate("2026-12-18")).toBe("2026-12-18");
    expect(parseIsoDate("2026-02-29")).toBeNull();
    expect(parseIsoDate("2024-02-29")).toBe("2024-02-29");
    expect(parseIsoDate("18-12-2026")).toBeNull();
  });
});

describe("dateRange", () => {
  it("is empty when the filters are unset", () => {
    expect(dateRange(emptyEnquiryFilters)).toEqual({ from: null, toExclusive: null });
  });

  it("starts at midnight and ends the day after the inclusive `to`", () => {
    const range = dateRange({ ...emptyEnquiryFilters, from: "2026-12-01", to: "2026-12-31" });
    expect(range.from?.toISOString()).toBe("2026-12-01T00:00:00.000Z");
    expect(range.toExclusive?.toISOString()).toBe("2027-01-01T00:00:00.000Z");
  });
});

describe("pagination", () => {
  it("counts pages, with one page when there is nothing", () => {
    expect(pageCount(0)).toBe(1);
    expect(pageCount(20)).toBe(1);
    expect(pageCount(21)).toBe(2);
    expect(pageCount(40, 20)).toBe(2);
  });

  it("clamps a page into range", () => {
    expect(clampPage(0, 3)).toBe(1);
    expect(clampPage(9, 3)).toBe(3);
    expect(clampPage(2, 3)).toBe(2);
  });

  it("lists every page when there are few", () => {
    expect(pageWindow(1, 3)).toEqual([1, 2, 3]);
  });

  it("elides the middle when there are many", () => {
    expect(pageWindow(1, 20)).toEqual([1, 2, "gap", 20]);
    expect(pageWindow(10, 20)).toEqual([1, "gap", 9, 10, 11, "gap", 20]);
    expect(pageWindow(20, 20)).toEqual([1, "gap", 19, 20]);
  });
});

describe("filterQueryString", () => {
  it("omits defaults", () => {
    expect(filterQueryString(emptyEnquiryFilters)).toBe("");
  });

  it("round-trips through the parser", () => {
    const filters = parseEnquiryFilters({ q: "Ada", status: "new", page: "2" });
    const query = filterQueryString(filters);
    expect(query).toBe("?q=Ada&status=new&page=2");

    const parsed = new URLSearchParams(query.slice(1));
    expect(parseEnquiryFilters(Object.fromEntries(parsed))).toEqual(filters);
  });

  it("applies overrides without losing the rest", () => {
    const filters = parseEnquiryFilters({ q: "Ada", status: "new" });
    expect(filterQueryString(filters, { page: 3 })).toBe("?q=Ada&status=new&page=3");
  });
});

describe("hasActiveFilters", () => {
  it("is false only for the untouched state", () => {
    expect(hasActiveFilters(emptyEnquiryFilters)).toBe(false);
    expect(hasActiveFilters({ ...emptyEnquiryFilters, q: "a" })).toBe(true);
    expect(hasActiveFilters({ ...emptyEnquiryFilters, status: "lost" })).toBe(true);
    expect(hasActiveFilters({ ...emptyEnquiryFilters, from: "2026-01-01" })).toBe(true);
  });
});
