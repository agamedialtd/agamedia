import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { setArticleStatusAction } from "@/app/admin/content-actions";
import { AdminPageHeader, AdminPanel } from "@/components/admin/admin-ui";
import { ArticleForm } from "@/components/admin/article-form";
import { ContentStatusControls } from "@/components/admin/content-status-controls";
import { MediaUploadForm } from "@/components/admin/media-forms";
import { Tag } from "@/components/ui/tag";
import { contentStatusLabels } from "@/lib/admin/content-schema";
import { getArticleForEdit } from "@/lib/admin/content-queries";
import { requireAdmin } from "@/lib/admin/session";
import { formatDateTime } from "@/lib/dates";

export const metadata = {
  title: "Edit article",
  robots: { index: false, follow: false },
};

function EditFallback() {
  return (
    <div aria-hidden className="mt-8 rounded-md border border-line bg-paper p-6">
      <div className="h-8 w-64 rounded-xs bg-paper-2" />
      <div className="mt-6 h-px w-full bg-line" />
      <div className="mt-6 h-px w-2/3 bg-line" />
    </div>
  );
}

async function ArticleBody({
  params,
}: {
  params: PageProps<"/admin/insights/[id]">["params"];
}) {
  const { id } = await params;
  await requireAdmin();

  const article = await getArticleForEdit(id);
  if (!article) notFound();

  return (
    <div className="mt-6 flex flex-col gap-6">
      <AdminPageHeader
        label="Article"
        title={article.title}
        description={`/insights/${article.slug}`}
      />

      <div className="flex flex-wrap items-center gap-3">
        <Tag tone={article.status === "published" ? "signal" : "neutral"}>
          {contentStatusLabels[article.status]}
        </Tag>
        {article.publishedAt ? (
          <p className="font-mono text-label uppercase text-muted">
            Published {formatDateTime(article.publishedAt)}
          </p>
        ) : null}
        {article.status === "published" ? (
          <Link
            href={`/insights/${article.slug}`}
            className="text-small text-ink underline underline-offset-4"
          >
            View on the site
          </Link>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <AdminPanel title="Article" description="Title, listing copy, body and SEO fields.">
          <ArticleForm
            mode="edit"
            values={{
              id: article.id,
              title: article.title,
              slug: article.slug,
              excerpt: article.excerpt ?? "",
              content: article.content ?? "",
              category: article.category ?? "",
              seoTitle: article.seoTitle ?? "",
              seoDescription: article.seoDescription ?? "",
              coverImagePath: article.coverImagePath ?? "",
            }}
          />
        </AdminPanel>

        <div className="flex flex-col gap-6">
          <AdminPanel
            title="Publishing"
            description="Needs a title, a slug, an excerpt and a body."
          >
            <ContentStatusControls
              id={article.id}
              status={article.status}
              action={setArticleStatusAction}
              subject="article"
            />
          </AdminPanel>

          <AdminPanel
            title="Cover image"
            description="Optional. Replacing it removes the previous file."
          >
            {article.coverImagePath ? (
              <div className="overflow-hidden rounded-sm border border-line bg-paper-2">
                <Image
                  src={article.coverImagePath}
                  alt={`Cover image for ${article.title}`}
                  width={640}
                  height={360}
                  sizes="(max-width: 1024px) 100vw, 420px"
                  className="h-auto w-full object-cover"
                />
              </div>
            ) : (
              <p className="text-small text-muted">
                No cover image. The article renders without one.
              </p>
            )}

            <div className="mt-6 border-t border-line pt-6">
              <MediaUploadForm kind="article" ownerId={article.id} />
            </div>
          </AdminPanel>
        </div>
      </div>
    </div>
  );
}

export default function ArticleDetailPage({ params }: PageProps<"/admin/insights/[id]">) {
  return (
    <>
      <Link
        href="/admin/insights"
        className="inline-flex min-h-11 items-center text-small text-muted underline underline-offset-4 hover:text-ink"
      >
        ← All insights
      </Link>
      <Suspense fallback={<EditFallback />}>
        <ArticleBody params={params} />
      </Suspense>
    </>
  );
}
