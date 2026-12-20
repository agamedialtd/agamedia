import { isNeedValue } from "@/lib/enquiry-schema";
import { isEnquiryStatus, type EnquiryStatus } from "./enquiry-pipeline";

/**
 * URL-driven filters for the enquiry table. Everything here is pure: the page
 * parses `searchParams` once, the query builder consumes the result, and the
 * tests can cover hostile input (repeated params, junk dates, page 0) without a
 * database.
 */

export const enquiryPageSize = 20;
export const maximumSearchLength = 120;

export type EnquiryFilters = {
  q: string;
  status: EnquiryStatus | "all";
  /** The first selected need, stored as `enquiry_type`. */
  service: string;
  /** Inclusive `YYYY-MM-DD` bounds, or null when the filter is unset. */
  from: string | null;
  to: string | null;
  page: number;
};

export type RawFilters = Record<string, string | string[] | undefined>;

export const emptyEnquiryFilters: EnquiryFilters = {
  q: "",
  status: "all",
  service: "all",
  from: null,
  to: null,
  page: 1,
};

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

/** A real calendar date in `YYYY-MM-DD`, or null. `2026-02-31` is rejected. */
export function parseIsoDate(value: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10) === value ? value : null;
}

function parsePage(value: string): number {
  if (!/^\d+$/.test(value)) return 1;
  const page = Number(value);
  return page >= 1 ? Math.min(page, 10_000) : 1;
}

export function parseEnquiryFilters(raw: RawFilters): EnquiryFilters {
  const q = firstValue(raw.q).trim().slice(0, maximumSearchLength);
  const statusRaw = firstValue(raw.status);
  const serviceRaw = firstValue(raw.service);
  const from = parseIsoDate(firstValue(raw.from));
  const to = parseIsoDate(firstValue(raw.to));

  return {
    q,
    status: isEnquiryStatus(statusRaw) ? statusRaw : "all",
    service: isNeedValue(serviceRaw) ? serviceRaw : "all",
    /* An inverted range is kept as given rather than silently swapped: the
       table then honestly shows nothing instead of pretending to fix it. */
    from,
    to,
    page: parsePage(firstValue(raw.page)),
  };
}

export function pageCount(total: number, pageSize: number = enquiryPageSize): number {
  return Math.max(1, Math.ceil(total / pageSize));
}

export function clampPage(page: number, pages: number): number {
  return Math.min(Math.max(1, page), Math.max(1, pages));
}

export type PageWindowEntry = number | "gap";

/**
 * The numbered pages around the current one, with `"gap"` for an elided run.
 * One entry per rendered control, so the caller never invents a rule.
 */
export function pageWindow(page: number, pages: number, span = 1): PageWindowEntry[] {
  if (pages <= 5 + span * 2) {
    return Array.from({ length: pages }, (_, index) => index + 1);
  }

  const start = Math.max(2, page - span);
  const end = Math.min(pages - 1, page + span);
  const entries: PageWindowEntry[] = [1];

  if (start > 2) entries.push("gap");
  for (let candidate = start; candidate <= end; candidate += 1) entries.push(candidate);
  if (end < pages - 1) entries.push("gap");
  entries.push(pages);

  return entries;
}

export type DateRange = { from: Date | null; toExclusive: Date | null };

/** `to` is inclusive for the operator, so the query bound is the next day. */
export function dateRange(filters: EnquiryFilters): DateRange {
  const from = filters.from ? new Date(`${filters.from}T00:00:00.000Z`) : null;
  const toExclusive = filters.to
    ? new Date(new Date(`${filters.to}T00:00:00.000Z`).getTime() + 24 * 60 * 60 * 1000)
    : null;
  return { from, toExclusive };
}

/**
 * The query string for a link or form, with unset filters omitted. Used by the
 * pagination links and by the "clear filters" link, so both stay honest.
 */
export function filterQueryString(
  filters: EnquiryFilters,
  overrides: Partial<EnquiryFilters> = {},
): string {
  const merged: EnquiryFilters = { ...filters, ...overrides };
  const params = new URLSearchParams();

  if (merged.q) params.set("q", merged.q);
  if (merged.status !== "all") params.set("status", merged.status);
  if (merged.service !== "all") params.set("service", merged.service);
  if (merged.from) params.set("from", merged.from);
  if (merged.to) params.set("to", merged.to);
  if (merged.page > 1) params.set("page", String(merged.page));

  const query = params.toString();
  return query ? `?${query}` : "";
}

export function hasActiveFilters(filters: EnquiryFilters): boolean {
  return (
    filters.q.length > 0 ||
    filters.status !== "all" ||
    filters.service !== "all" ||
    filters.from !== null ||
    filters.to !== null
  );
}
