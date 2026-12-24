import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/insights/article-body";
import { StructuredData } from "@/components/seo/structured-data";
import { parseArticleContent } from "@/content/article-content";
import { getPublishedArticleBySlug } from "@/content/repository";
import { formatPublishedDate } from "@/lib/dates";
import { pageMetadata } from "@/lib/metadata";
import { articleSchema } from "@/lib/structured-data";

/**
 * Article gate. A draft, archived, scheduled or missing slug answers 404 before
 * the response starts, exactly like a case study (D48, D66). Content is rendered
 * through the allowlist in `article-content.ts`, never as HTML. Direction D
 * since Stage 18C.
 */
export const instant = false;

const kicker = "font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase";

export async function generateMetadata({
  params,
}: PageProps<"/insights/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);

  if (!article) return { title: "Article not found", robots: { index: false, follow: false } };

  return pageMetadata({
    title: article.seoTitle ?? article.title,
    description:
      article.seoDescription ??
      article.excerpt ??
      `${article.title}: an AGA Media insight on digital infrastructure.`,
    path: `/insights/${article.slug}`,
  });
}

export default async function ArticlePage({ params }: PageProps<"/insights/[slug]">) {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const blocks = parseArticleContent(article.content ?? "");

  return (
    <>
      <StructuredData data={articleSchema(article)} />

      <section className="mx-auto w-full max-w-[1280px] px-5 pt-24 pb-14 md:px-8 md:pt-28 md:pb-20">
        <p className={`text-center ${kicker}`}>Insights</p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          {article.category ? (
            <span className="rounded-full border border-d-line bg-white px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-d-muted uppercase">
              {article.category}
            </span>
          ) : null}
          <p className="font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
            {formatPublishedDate(article.publishedAt)}
          </p>
        </div>

        <h1
          data-reveal=""
          className="mx-auto mt-6 max-w-[24ch] text-center text-[clamp(2rem,4.6vw,3.6rem)] leading-[1.03] font-medium tracking-[-0.03em] text-balance"
        >
          {article.title}
        </h1>
        {article.excerpt ? (
          <p className="mx-auto mt-6 max-w-[54ch] text-center text-[15px] leading-relaxed text-d-muted">
            {article.excerpt}
          </p>
        ) : null}
        <p className="mt-8 text-center">
          <Link href="/insights" className="border-b border-d-ink/30 pb-1 text-[13px] font-medium">
            All insights <span aria-hidden>→</span>
          </Link>
        </p>
      </section>

      {blocks.length > 0 ? (
        <section className="border-y border-d-line bg-d-wash">
          <div className="mx-auto w-full max-w-[760px] px-5 py-16 md:px-8 md:py-20">
            <ArticleBody blocks={blocks} />
          </div>
        </section>
      ) : null}

      <section className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
        <div className="rounded-[32px] bg-signal px-6 py-14 text-center text-white md:px-10 md:py-20">
          <h2 className="mx-auto max-w-[26ch] text-[clamp(2rem,4.4vw,3.4rem)] leading-[1.02] font-medium tracking-[-0.03em] text-balance">
            Something in this applies to your business?
          </h2>
          <p className="mx-auto mt-5 max-w-[48ch] text-[15px] leading-relaxed text-white/85">
            Start with the situation rather than the article. We will tell you what we would do,
            and what we would not.
          </p>
          <Link
            href="/start-a-project"
            className="mt-8 inline-flex rounded-full bg-white px-6 py-3 text-[13px] font-medium text-d-ink"
          >
            Start a project <span aria-hidden className="ml-1">→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
