import Link from "next/link";
import { getPublishedArticles, getPublishedTestimonials } from "@/content/repository";
import { homepageTestimonials } from "@/content/testimonials";
import { formatPublishedDate } from "@/lib/dates";

export async function HomeQuote() {
  const testimonials = homepageTestimonials(await getPublishedTestimonials(), 1);
  const testimonial = testimonials[0];
  if (!testimonial) return null;

  const attribution = [testimonial.authorName, testimonial.authorRole, testimonial.organisation]
    .filter(Boolean)
    .join(" Â· ");

  return (
    <section className="border-y border-d-line bg-d-wash">
      <div className="mx-auto w-full max-w-[900px] px-5 py-16 text-center md:px-8 md:py-24">
        <p className="font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">In their words</p>
        <blockquote data-reveal="" className="mt-6 text-[clamp(1.45rem,3vw,2.3rem)] leading-[1.22] font-medium tracking-[-0.02em] text-balance">
          â€œ{testimonial.quote}â€
        </blockquote>
        <p className="mt-6 font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">{attribution}</p>
      </div>
    </section>
  );
}

export async function HomeInsights() {
  const articles = await getPublishedArticles();
  if (articles.length < 3) return null;

  return (
    <section className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
      <p className="text-center font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">Insights</p>
      <h2 data-reveal="" className="mx-auto mt-4 max-w-[16ch] text-center text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.05] font-medium tracking-[-0.03em] text-balance">
        Written from the work.
      </h2>

      <ul data-reveal-group="" className="mt-10 grid gap-4 md:grid-cols-3">
        {articles.slice(0, 3).map((article) => (
          <li key={article.slug} data-reveal="" className="flex">
            <Link
              href={`/insights/${article.slug}`}
              className="group flex w-full flex-col justify-between rounded-2xl border border-d-line bg-d-surface p-6 transition-[transform,border-color,box-shadow] duration-200 ease-brand hover:-translate-y-1 hover:border-signal/40 hover:shadow-[0_10px_30px_rgba(16,17,20,0.08)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <div>
                <p className="font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
                  {article.category ?? "Insight"}
                </p>
                <h3 className="mt-4 text-[19px] leading-snug font-medium tracking-[-0.01em]">{article.title}</h3>
                {article.excerpt ? (
                  <p className="mt-2 max-w-[42ch] text-[14px] leading-relaxed text-d-muted">{article.excerpt}</p>
                ) : null}
              </div>
              <p className="mt-5 font-mono text-[10px] tracking-[0.14em] text-d-muted uppercase">
                {formatPublishedDate(article.publishedAt)}
              </p>
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-8 text-center">
        <Link href="/insights" className="rounded-full border border-d-line bg-white px-5 py-2.5 text-[12px] font-medium">
          All insights <span aria-hidden>â†’</span>
        </Link>
      </p>
    </section>
  );
}
