import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { ArticleForm, emptyArticleFormValues } from "@/components/admin/article-form";
import { requireAdmin } from "@/lib/admin/session";

export const metadata = {
  title: "New article",
  robots: { index: false, follow: false },
};

async function NewArticleBody() {
  await requireAdmin();

  return (
    <div className="mt-8 max-w-3xl rounded-md border border-line bg-paper p-5 sm:p-6">
      <ArticleForm mode="create" values={emptyArticleFormValues} />
    </div>
  );
}

export default function NewArticlePage() {
  return (
    <>
      <AdminPageHeader
        label="Insights"
        title="New article."
        description="Saved as a draft with no publication date. Publishing stamps the date once."
      />
      <Suspense fallback={null}>
        <NewArticleBody />
      </Suspense>
    </>
  );
}
