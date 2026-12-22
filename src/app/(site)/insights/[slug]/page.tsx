import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/insights/article-body";
import { ArrowLink } from "@/components/ui/arrow-link";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section, SectionLabel } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import { parseArticleContent } from "@/content/article-content";
import { getPublishedArticleBySlug } from "@/content/repository";
import { pageMetadata } from "@/lib/metadata";
import { formatPublishedDate } from "@/lib/dates";
import { articleSchema } from "@/lib/structured-data";
import { StructuredData } from "@/components/seo/structured-data";

/**
 * Article gate. A draft, archived, scheduled or missing slug answers 404 before
 * the response starts, exactly like a case study (D48, D66). Content is rendered
 * through the allowlist in `article-content.ts`, never as HTML.
 */
export const instant = false;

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

      <Section tone="paper" size="hero">
        <Container>
          <SectionLabel index="05">Insights</SectionLabel>

          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
            {article.category ? <Tag>{article.category}</Tag> : null}
            <p className="font-mono text-label uppercase text-muted">
              {formatPublishedDate(article.publishedAt)}
            </p>
          </div>

          <h1 className="mt-6 max-w-3xl text-h1">{article.title}</h1>
          {article.excerpt ? (
            <p className="mt-6 max-w-xl text-body-lg text-muted">{article.excerpt}</p>
          ) : null}
          <div className="mt-8">
            <ArrowLink href="/insights">All insights</ArrowLink>
          </div>
        </Container>
      </Section>

      {blocks.length > 0 ? (
        <Section tone="alt">
          <Container>
            <ArticleBody blocks={blocks} />
          </Container>
        </Section>
      ) : null}

      <Section tone="ink">
        <Container>
          <SectionLabel tone="ink">Next</SectionLabel>
          <h2 className="mt-8 max-w-2xl text-h2 text-paper">
            Something in this applies to your business?
          </h2>
          <p className="mt-6 max-w-xl text-body text-paper/70">
            Start with the situation rather than the article. We will tell you what we would do, and
            what we would not.
          </p>
          <div className="mt-8">
            <ButtonLink href="/start-a-project" variant="inverse">
              Start a project
            </ButtonLink>
          </div>
        </Container>
      </Section>
    </>
  );
}
