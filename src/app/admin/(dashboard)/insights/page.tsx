import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { ContentList } from "@/components/admin/content-list";
import { ButtonLink } from "@/components/ui/button";
import { listArticlesAdmin } from "@/lib/admin/content-queries";
import { requireAdmin } from "@/lib/admin/session";
import { formatDateTime } from "@/lib/dates";

export const metadata = {
  title: "Insights",
  robots: { index: false, follow: false },
};

function ListFallback() {
  return (
    <div aria-hidden className="mt-8 rounded-md border border-line bg-paper p-4">
      <div className="h-11 w-full rounded-sm bg-paper-2" />
      <div className="mt-4 h-px w-full bg-line" />
      <div className="mt-4 h-px w-2/3 bg-line" />
    </div>
  );
}

async function InsightsBody() {
  await requireAdmin();
  const articles = await listArticlesAdmin();

  return (
    <ContentList
      className="mt-8"
      rows={articles.map((article) => ({
        id: article.id,
        href: `/admin/insights/${article.id}`,
        title: article.title,
        subtitle: `/insights/${article.slug}`,
        status: article.status,
        meta: article.publishedAt
          ? `Published ${formatDateTime(article.publishedAt)}`
          : `Updated ${formatDateTime(article.updatedAt)}`,
      }))}
      empty={{
        label: "Insights",
        title: "No articles yet.",
        description:
          "An article needs a title, a slug, an excerpt and a body before it can be published.",
      }}
    />
  );
}

export default function AdminInsightsPage() {
  return (
    <>
      <AdminPageHeader
        label="Content"
        title="Insights."
        description="Articles for /insights. The body is restricted markdown-lite, never raw HTML."
        action={<ButtonLink href="/admin/insights/new">New article</ButtonLink>}
      />
      <Suspense fallback={<ListFallback />}>
        <InsightsBody />
      </Suspense>
    </>
  );
}
