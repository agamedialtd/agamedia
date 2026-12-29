import Image from "next/image";
import Link from "next/link";
import { getPublishedArticles, getPublishedTestimonials } from "@/content/repository";
import { homepageTestimonials } from "@/content/testimonials";
import { formatPublishedDate } from "@/lib/dates";

/** One quote, at display scale, with the attribution as the only small type. */
export async function HomeQuote() {
  const testimonials = homepageTestimonials(await getPublishedTestimonials(), 1);
  const testimonial = testimonials[0];
  if (!testimonial) return null;

  const attribution = [testimonial.authorName, testimonial.authorRole, testimonial.organisation]
    .filter(Boolean)
    .join(" · ");

  return (
    <section className="border-y border-d-line bg-d-surface">
      <div className="mx-auto w-full max-w-[1000px] px-5 py-16 md:px-8 md:py-24">
        <p className="font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">
          In their words
        </p>
        <blockquote
          data-reveal=""
          className="mt-6 max-w-[26ch] text-[clamp(1.7rem,4vw,3rem)] leading-[1.1] font-medium tracking-[-0.03em] text-balance"
        >
          “{testimonial.quote}”
        </blockquote>
        <p className="mt-8 font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
          {attribution}
        </p>
      </div>
    </section>
  );
}

/**
 * Three articles, each with a cover frame (29 Dec 2026). The frame is always
 * present, so the section is a picture-led row rather than three columns of
 * text; when an article has no cover yet the frame is a quiet placeholder with
 * the article's category in it. Upload a cover in `/admin/insights/<id>` and the
 * same frame shows the image — no code change, no layout shift.
 */
export async function HomeInsights() {
  const articles = await getPublishedArticles();
  if (articles.length < 3) return null;

  return (
    <section className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">Insights</p>
          <h2
            data-reveal=""
            className="mt-4 text-[clamp(2rem,4.4vw,3.4rem)] leading-[0.96] font-medium tracking-[-0.035em]"
          >
            Written from the work.
          </h2>
        </div>
        <Link
          href="/insights"
          className="inline-flex items-center gap-2 border-b border-d-ink/25 pb-1 text-[13px] font-medium transition-colors hover:border-signal hover:text-signal"
        >
          All insights <span aria-hidden>→</span>
        </Link>
      </div>

      <ul data-reveal-group="" className="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-3">
        {articles.slice(0, 3).map((article) => (
          <li key={article.slug} data-reveal="" className="group">
            <Link href={`/insights/${article.slug}`} className="flex h-full flex-col">
              <span
                data-reveal="wipe"
                className="relative block aspect-[16/10] w-full overflow-hidden rounded-[16px] border border-d-line bg-d-wash"
              >
                {article.coverImagePath ? (
                  <Image
                    src={article.coverImagePath}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 400px"
                    className="object-cover transition-transform duration-700 ease-brand group-hover:scale-[1.03] motion-reduce:transition-none"
                  />
                ) : (
                  <span className="absolute inset-3 rounded-[10px] border border-dashed border-d-line-strong/50" />
                )}
                <span className="absolute bottom-3 left-4 font-mono text-[10px] tracking-[0.18em] text-d-muted uppercase">
                  {article.category ?? "Insight"}
                </span>
              </span>

              <div className="mt-4 flex flex-1 flex-col">
                <h3 className="text-[19px] leading-snug font-medium tracking-[-0.015em] transition-colors group-hover:text-signal">
                  {article.title}
                </h3>
                {article.excerpt ? (
                  <p className="mt-2 max-w-[42ch] text-[14px] leading-relaxed text-d-muted">
                    {article.excerpt}
                  </p>
                ) : null}
                <p className="mt-4 font-mono text-[10px] tracking-[0.14em] text-d-muted uppercase">
                  {formatPublishedDate(article.publishedAt)}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

