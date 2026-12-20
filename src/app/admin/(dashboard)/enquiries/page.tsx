import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { EnquiryFiltersForm } from "@/components/admin/enquiry-filters-form";
import { EnquiryPagination, EnquiryTable } from "@/components/admin/enquiry-table";
import { parseEnquiryFilters } from "@/lib/admin/enquiry-filters";
import { listEnquiries } from "@/lib/admin/enquiries";
import { requireAdmin } from "@/lib/admin/session";

export const metadata = {
  title: "Enquiries",
  robots: { index: false, follow: false },
};

function ListFallback() {
  return (
    <div aria-hidden className="mt-6 rounded-md border border-line bg-paper p-4">
      <div className="h-11 w-full rounded-sm bg-paper-2" />
      <div className="mt-4 h-px w-full bg-line" />
      <div className="mt-4 h-px w-2/3 bg-line" />
    </div>
  );
}

async function EnquiriesBody({
  searchParams,
}: {
  searchParams: PageProps<"/admin/enquiries">["searchParams"];
}) {
  await requireAdmin();

  const filters = parseEnquiryFilters(await searchParams);
  const result = await listEnquiries(filters);

  return (
    <div className="mt-6 flex flex-col gap-6">
      <EnquiryFiltersForm filters={filters} />
      <EnquiryTable rows={result.rows} />
      <EnquiryPagination
        page={result.page}
        pages={result.pages}
        total={result.total}
        filters={filters}
      />
    </div>
  );
}

export default function AdminEnquiriesPage({ searchParams }: PageProps<"/admin/enquiries">) {
  return (
    <>
      <AdminPageHeader
        label="Enquiries"
        title="Every enquiry."
        description="Search by reference, name, business or email. Filter by status, service and the date it arrived."
      />
      <Suspense fallback={<ListFallback />}>
        <EnquiriesBody searchParams={searchParams} />
      </Suspense>
    </>
  );
}
