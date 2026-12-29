import Link from "next/link";
import { Suspense } from "react";
import { markAllReadAction } from "@/app/admin/actions";
import { AdminPageHeader, AdminPanel, Stat } from "@/components/admin/admin-ui";
import { HomepageSectionsForm } from "@/components/admin/homepage-sections-form";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { getHomepageSections } from "@/content/repository";
import { getDashboardSummary, getRecentActivity } from "@/lib/admin/enquiries";
import { requireAdmin } from "@/lib/admin/session";
import { formatDateTime } from "@/lib/dates";

export const metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

function DashboardFallback() {
  return (
    <div aria-hidden className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="h-28 rounded-md border border-line bg-paper" />
      ))}
    </div>
  );
}

async function DashboardBody() {
  const viewer = await requireAdmin();
  const [summary, activity, sections] = await Promise.all([
    getDashboardSummary(),
    getRecentActivity(),
    getHomepageSections(),
  ]);

  return (
    <div className="mt-8 flex flex-col gap-8">
      <section aria-labelledby="enquiries-heading">
        <h2 id="enquiries-heading" className="font-mono text-label uppercase text-muted">
          Enquiries
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Total" value={summary.totalEnquiries} href="/admin/enquiries" />
          <Stat
            label="New"
            value={summary.newEnquiries}
            href="/admin/enquiries?status=new"
            attention
          />
          <Stat
            label="Reviewing"
            value={summary.reviewing}
            href="/admin/enquiries?status=reviewing"
          />
          <Stat
            label="Qualified"
            value={summary.qualified}
            href="/admin/enquiries?status=qualified"
          />
        </div>
      </section>

      <section aria-labelledby="published-heading">
        <h2 id="published-heading" className="font-mono text-label uppercase text-muted">
          Published content
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Stat label="Portfolio projects" value={summary.publishedProjects} />
          <Stat label="Testimonials" value={summary.publishedTestimonials} />
          <div className="rounded-md border border-line bg-paper p-5">
            <p className="font-mono text-label uppercase text-muted">Unread notifications</p>
            <p className="mt-3 text-h2 tabular-nums">{summary.unreadNotifications}</p>
            {summary.unreadNotifications > 0 ? (
              <form action={markAllReadAction} className="mt-3">
                <Button type="submit" variant="secondary">
                  Mark all read
                </Button>
              </form>
            ) : null}
          </div>
        </div>
      </section>

      <AdminPanel
        title="Homepage sections"
        description="Optional bands on the public homepage. A switch here is live on the next request, without a deploy."
      >
        <HomepageSectionsForm sections={sections} />
      </AdminPanel>

      <AdminPanel
        title="Recent activity"
        description="The newest enquiries and status changes, newest first."
      >
        {activity.length === 0 ? (
          <EmptyState
            label="Nothing yet"
            title="No activity has been recorded."
            description="A new enquiry or a status change appears here as soon as it happens."
          />
        ) : (
          <ul className="flex flex-col divide-y divide-line">
            {activity.map((item) => (
              <li key={item.id} className="first:pt-0 last:pb-0">
                <Link
                  href={item.href}
                  className="flex min-h-11 flex-col justify-center py-2"
                >
                  <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <span className="text-small font-medium text-ink capitalize">{item.title}</span>
                    <span className="font-mono text-label uppercase text-muted">
                      {formatDateTime(item.createdAt)}
                    </span>
                  </span>
                  <span className="mt-1 block text-small text-muted">{item.detail}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </AdminPanel>

      <p className="text-small text-muted">
        Signed in as {viewer.name} · {viewer.email}
      </p>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <>
      <AdminPageHeader
        label="Private area"
        title="Dashboard"
        description="Counters are read live from the database. Nothing here is cached."
      />
      <Suspense fallback={<DashboardFallback />}>
        <DashboardBody />
      </Suspense>
    </>
  );
}
