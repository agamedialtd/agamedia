import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticles } from "@/content/repository";
import { formatPublishedDate } from "@/lib/dates";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Insights",
  description:
    "Practical writing on digital infrastructure, products, business systems and search visibility.",
  path: "/insights",
});

const kicker = "font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase";

/**
 * Direction D insights index (Stage 18C): the same centred statement as every
 * other index, then published articles as rows. With none published the page
 * states that plainly — no filler, no placeholder article (D6, D112).
 */
export default async function InsightsPage() {
  const articles = await getPublishedArticles();

  return (
    <section className="mx-auto w-full max-w-[1280px] px-5 pt-24 pb-16 md:px-8 md:pt-28 md:pb-24">
      <p className={`text-center ${kicker}`}>Insights</p>
      <h1
        data-reveal=""
        className="mx-auto mt-5 max-w-[18ch] text-center text-d-display text-balance"
      >
        Notes from the work.
      </h1>
      <p className="mx-auto mt-6 max-w-[54ch] text-center text-[15px] leading-relaxed text-d-muted">
        Practical writing about digital infrastructure, products, systems and search. Published when
        there is something useful to say, not to keep an index busy.
      </p>

      {articles.length === 0 ? (
        <div className="mx-auto mt-14 max-w-[620px] rounded-[28px] border border-d-line bg-white px-6 py-10 text-center md:px-10">
          <p className={kicker}>Nothing published yet</p>
          <p className="mx-auto mt-4 max-w-[46ch] text-[15px] leading-relaxed text-d-muted">
            The first pieces appear here once they have been written, checked and given a
            publication date. Nothing is presented as filler until then.
          </p>
          <Link
            href="/start-a-project"
            className="mt-8 inline-flex rounded-full bg-signal px-5 py-2.5 text-[12px] font-medium text-white"
          >
            Start a project
          </Link>
        </div>
      ) : (
        <ul data-reveal-group="" className="mx-auto mt-14 flex max-w-[1000px] flex-col gap-3">
          {articles.map((article) => (
            <li key={article.slug} data-reveal="">
              <Link
                href={`/insights/${article.slug}`}
                className="group flex flex-col gap-3 rounded-2xl border border-d-line bg-white p-6 transition-transform duration-200 ease-brand hover:-translate-y-1 md:p-8 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <div className="flex flex-wrap items-center gap-x-4">
                  <p className="font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
                    {article.category ?? "Insight"}
                  </p>
                  <p className="font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
                    {formatPublishedDate(article.publishedAt)}
                  </p>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="text-[22px] leading-snug font-medium tracking-[-0.01em]">
                      {article.title}
                    </h2>
                    {article.excerpt ? (
                      <p className="mt-2 max-w-[58ch] text-[14px] leading-relaxed text-d-muted">
                        {article.excerpt}
                      </p>
                    ) : null}
                  </div>
                  <span
                    aria-hidden
                    className="text-[13px] text-d-muted transition-transform duration-150 ease-brand group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                  >
                    →
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
