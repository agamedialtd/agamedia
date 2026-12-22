import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { Section, SectionLabel } from "@/components/ui/section";
import { getPublishedArticles } from "@/content/repository";
import { formatPublishedDate } from "@/lib/dates";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Insights",
  description:
    "Practical writing on digital infrastructure, products, business systems and search visibility.",
  path: "/insights",
});

export default async function InsightsPage() {
  const articles = await getPublishedArticles();

  return (
    <Section tone="paper" size="hero">
      <Container>
        <SectionLabel index="05">Insights</SectionLabel>

        <div className="mt-8 md:max-w-2xl">
          <h1 className="text-h1">Notes from the work.</h1>
          <p className="mt-6 text-body-lg text-muted">
            Practical writing about digital infrastructure, products, systems and search. Published
            when there is something useful to say, not to keep an index busy.
          </p>
        </div>

        {articles.length === 0 ? (
          <EmptyState
            className="mt-10"
            label="Insights"
            title="No article is published yet."
            description="The first pieces appear here once they have been written, checked and given a publication date. Nothing is presented as filler until then."
            action={<ArrowLink href="/start-a-project">Start a project</ArrowLink>}
          />
        ) : (
          <ul className="mt-12 flex flex-col">
            {articles.map((article) => (
              <li key={article.slug}>
                <Link
                  href={`/insights/${article.slug}`}
                  className="group flex flex-col gap-3 border-t border-line py-6 transition-colors duration-150 ease-brand hover:border-ink motion-reduce:transition-none"
                >
                  <div className="flex flex-wrap items-center gap-x-4">
                    <p className="font-mono text-label uppercase text-muted">
                      {article.category ?? "Insight"}
                    </p>
                    <p className="font-mono text-label uppercase text-muted">
                      {formatPublishedDate(article.publishedAt)}
                    </p>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="text-h3">{article.title}</h2>
                      {article.excerpt ? (
                        <p className="mt-2 max-w-2xl text-body text-muted">{article.excerpt}</p>
                      ) : null}
                    </div>
                    <span
                      aria-hidden
                      className="text-body text-muted transition-transform duration-150 ease-brand group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                    >
                      →
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </Section>
  );
}
