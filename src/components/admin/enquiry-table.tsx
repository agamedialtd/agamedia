import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { Tag } from "@/components/ui/tag";
import { cn } from "@/lib/cn";
import { filterQueryString, pageWindow, type EnquiryFilters } from "@/lib/admin/enquiry-filters";
import { statusLabels, statusTone } from "@/lib/admin/enquiry-pipeline";
import type { EnquiryListRow } from "@/lib/admin/enquiries";
import { formatDateTime } from "@/lib/dates";
import { needOptions } from "@/lib/enquiry-schema";

const needLabels = new Map<string, string>(
  needOptions.map((option) => [option.value, option.label]),
);

/* One grid definition for the header and the rows, so the columns line up. */
const rowGrid = "md:grid-cols-[8.5rem_minmax(0,1.4fr)_minmax(0,1fr)_8rem_9rem]";

function ServiceLabel({ value }: { value: string | null }) {
  if (!value) return <span className="text-muted">Not set</span>;
  return <>{needLabels.get(value) ?? value}</>;
}

export function EnquiryTable({ rows }: { rows: EnquiryListRow[] }) {
  if (rows.length === 0) {
    return (
      <EmptyState
        label="No matches"
        title="No enquiries match these filters."
        description="Widen the dates, clear the search, or choose a different status. Nothing has been deleted."
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-md border border-line bg-paper">
      <div
        aria-hidden
        className={cn(
          "hidden gap-4 border-b border-line bg-paper-2 px-4 py-3 md:grid",
          rowGrid,
        )}
      >
        <p className="font-mono text-label uppercase text-muted">Reference</p>
        <p className="font-mono text-label uppercase text-muted">Contact</p>
        <p className="font-mono text-label uppercase text-muted">Service</p>
        <p className="font-mono text-label uppercase text-muted">Status</p>
        <p className="font-mono text-label uppercase text-muted">Received</p>
      </div>

      <ul>
        {rows.map((row) => (
          <li key={row.id} className="border-b border-line last:border-b-0">
            <Link
              href={`/admin/enquiries/${row.id}`}
              className="block px-4 py-4 transition-colors duration-150 ease-brand hover:bg-paper-2 motion-reduce:transition-none"
            >
              <dl className={cn("grid gap-1.5 md:items-center md:gap-4", rowGrid)}>
                <div className="flex items-baseline justify-between gap-3 md:block">
                  <dt className="font-mono text-label uppercase text-muted md:sr-only">Reference</dt>
                  <dd className="font-mono text-small text-ink">{row.reference}</dd>
                </div>

                <div className="flex items-baseline justify-between gap-3 md:block">
                  <dt className="font-mono text-label uppercase text-muted md:sr-only">Contact</dt>
                  <dd className="min-w-0 text-small">
                    <span className="block truncate font-medium text-ink">{row.name}</span>
                    <span className="block truncate text-muted">
                      {row.businessName ?? row.email}
                    </span>
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-3 md:block">
                  <dt className="font-mono text-label uppercase text-muted md:sr-only">Service</dt>
                  <dd className="min-w-0 truncate text-small text-ink">
                    <ServiceLabel value={row.enquiryType} />
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-3 md:block">
                  <dt className="font-mono text-label uppercase text-muted md:sr-only">Status</dt>
                  <dd>
                    <Tag tone={statusTone(row.status)}>{statusLabels[row.status]}</Tag>
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-3 md:block">
                  <dt className="font-mono text-label uppercase text-muted md:sr-only">Received</dt>
                  <dd className="text-small whitespace-nowrap text-muted">
                    {formatDateTime(row.createdAt)}
                  </dd>
                </div>
              </dl>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function EnquiryPagination({
  page,
  pages,
  total,
  filters,
}: {
  page: number;
  pages: number;
  total: number;
  filters: EnquiryFilters;
}) {
  const entries = pageWindow(page, pages);

  return (
    <nav
      aria-label="Enquiry pages"
      className="flex flex-wrap items-center justify-between gap-4 text-small"
    >
      <p className="text-muted">
        {total} {total === 1 ? "enquiry" : "enquiries"} · page {page} of {pages}
      </p>

      {pages > 1 ? (
        <ul className="flex flex-wrap items-center gap-1">
          <li>
            {page > 1 ? (
              <Link
                href={`/admin/enquiries${filterQueryString(filters, { page: page - 1 })}`}
                className="inline-flex h-11 items-center rounded-sm border border-line px-3 text-ink hover:border-ink"
                rel="prev"
              >
                Previous
              </Link>
            ) : (
              <span className="inline-flex h-11 items-center rounded-sm border border-line px-3 text-muted/60">
                Previous
              </span>
            )}
          </li>

          {entries.map((entry, index) =>
            entry === "gap" ? (
              <li key={`gap-${index}`} aria-hidden className="px-2 text-muted">
                …
              </li>
            ) : (
              <li key={entry}>
                <Link
                  href={`/admin/enquiries${filterQueryString(filters, { page: entry })}`}
                  aria-current={entry === page ? "page" : undefined}
                  className={cn(
                    "inline-flex h-11 min-w-11 items-center justify-center rounded-sm border px-2",
                    entry === page
                      ? "border-ink bg-ink text-paper"
                      : "border-line text-ink hover:border-ink",
                  )}
                >
                  {entry}
                </Link>
              </li>
            ),
          )}

          <li>
            {page < pages ? (
              <Link
                href={`/admin/enquiries${filterQueryString(filters, { page: page + 1 })}`}
                className="inline-flex h-11 items-center rounded-sm border border-line px-3 text-ink hover:border-ink"
                rel="next"
              >
                Next
              </Link>
            ) : (
              <span className="inline-flex h-11 items-center rounded-sm border border-line px-3 text-muted/60">
                Next
              </span>
            )}
          </li>
        </ul>
      ) : null}
    </nav>
  );
}
