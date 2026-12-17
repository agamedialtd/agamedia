import Link from "next/link";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Container } from "@/components/ui/container";
import { Section, SectionLabel } from "@/components/ui/section";
import { getPublishedArticles } from "@/content/repository";
import { formatPublishedDate } from "@/lib/dates";

/**
 * Homepage placement. The section exists only once three articles are published
 * (D6); two published articles are a blog, not an insights programme.
 */
export async function HomeInsights() {
  const articles = await getPublishedArticles();
  if (articles.length < 3) return null; // D6: three published articles, not fewer.

  return (
    <Section tone="paper" id="insights">
      <Container>
        <SectionLabel>Insights</SectionLabel>
        <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="md:max-w-xl">
            <h2 className="text-h2">Written from the work.</h2>
            <p className="mt-6 text-body text-muted">
              Practical notes on the problems behind the projects, published when there is something
              worth saying.
            </p>
          </div>
          <ArrowLink href="/insights" className="shrink-0">All insights</ArrowLink>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {articles.slice(0, 3).map((article) => (
            <li key={article.slug} className="flex">
              <Link
                href={`/insights/${article.slug}`}
                className="group flex min-h-36 w-full flex-col justify-between rounded-md border border-line bg-paper p-6 transition-colors duration-200 ease-brand hover:border-line-strong motion-reduce:transition-none"
              >
                <p className="font-mono text-label uppercase text-muted">
                  {article.category ?? "Insight"}
                </p>
                <div className="mt-6">
                  <h3 className="text-h3">{article.title}</h3>
                  {article.excerpt ? (
                    <p className="mt-2 max-w-xl text-body text-muted">{article.excerpt}</p>
                  ) : null}
                </div>
                <p className="mt-6 font-mono text-label uppercase text-muted">
                  {formatPublishedDate(article.publishedAt)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
