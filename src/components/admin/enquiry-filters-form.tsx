import { Button, ButtonLink } from "@/components/ui/button";
import { fieldControlClass } from "@/components/ui/field";
import { hasActiveFilters, type EnquiryFilters } from "@/lib/admin/enquiry-filters";
import { enquiryStatuses, statusLabels } from "@/lib/admin/enquiry-pipeline";
import { needOptions } from "@/lib/enquiry-schema";

/**
 * A plain GET form: the filter state lives in the URL, so a filtered view can
 * be bookmarked, shared and refreshed without client JavaScript. No hooks, so
 * it stays a Server Component.
 */
export function EnquiryFiltersForm({ filters }: { filters: EnquiryFilters }) {
  return (
    <form
      action="/admin/enquiries"
      method="get"
      className="rounded-md border border-line bg-paper p-4 sm:p-5"
    >
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_repeat(2,minmax(0,1fr))_repeat(2,minmax(0,0.9fr))]">
        <div className="flex flex-col gap-2 md:col-span-2 xl:col-span-1">
          <label htmlFor="filter-q" className="text-small font-medium text-ink">
            Search
          </label>
          <input
            id="filter-q"
            name="q"
            type="search"
            defaultValue={filters.q}
            placeholder="Reference, name, business or email"
            maxLength={120}
            className={fieldControlClass}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="filter-status" className="text-small font-medium text-ink">
            Status
          </label>
          <select
            id="filter-status"
            name="status"
            defaultValue={filters.status}
            className={`${fieldControlClass} appearance-none pr-9`}
          >
            <option value="all">All statuses</option>
            {enquiryStatuses.map((status) => (
              <option key={status} value={status}>
                {statusLabels[status]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="filter-service" className="text-small font-medium text-ink">
            Service
          </label>
          <select
            id="filter-service"
            name="service"
            defaultValue={filters.service}
            className={`${fieldControlClass} appearance-none pr-9`}
          >
            <option value="all">All services</option>
            {needOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="filter-from" className="text-small font-medium text-ink">
            From
          </label>
          <input
            id="filter-from"
            name="from"
            type="date"
            defaultValue={filters.from ?? ""}
            className={fieldControlClass}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="filter-to" className="text-small font-medium text-ink">
            To
          </label>
          <input
            id="filter-to"
            name="to"
            type="date"
            defaultValue={filters.to ?? ""}
            className={fieldControlClass}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button type="submit">Apply filters</Button>
        {hasActiveFilters(filters) ? (
          <ButtonLink href="/admin/enquiries" variant="ghost">
            Clear filters
          </ButtonLink>
        ) : null}
        <p className="text-small text-muted">Dates are inclusive and read in UTC.</p>
      </div>
    </form>
  );
}
