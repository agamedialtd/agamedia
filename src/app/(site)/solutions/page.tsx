import type { Metadata } from "next";
import Link from "next/link";
import { serviceCategories } from "@/content/services";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Solutions",
  description:
    "Four categories of work: market entry, digital products, business systems and market visibility. Each answers the same questions about the problem, the audience, the process and the price approach.",
  path: "/solutions",
});

/**
 * Direction D solutions index (Stage 18C): one centred statement, then the four
 * categories as cards, then the one way to find the closest fit. The list is in
 * the document, not behind a click.
 */
export default function SolutionsPage() {
  return (
    <section className="mx-auto w-full max-w-[1280px] px-5 pt-24 pb-16 md:px-8 md:pt-28 md:pb-24">
      <p className="text-center font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">
        Solutions
      </p>
      <h1
        data-reveal=""
        className="mx-auto mt-5 max-w-[16ch] text-center text-d-display text-balance"
      >
        Four categories of work.
      </h1>
      <p className="mx-auto mt-6 max-w-[54ch] text-center text-[15px] leading-relaxed text-d-muted">
        Each one answers the same questions: the problem, who it is for, what we deliver, how it
        works, what you receive and how it is priced. Choose the one that matches the problem in
        front of you.
      </p>

      <ul data-reveal-group="" className="mt-14 grid gap-4 md:grid-cols-2">
        {serviceCategories.map((category, index) => (
          <li key={category.id} data-reveal="" className="flex">
            <Link
              href={`/solutions/${category.id}`}
              className="group flex w-full flex-col justify-between gap-8 rounded-2xl border border-d-line bg-white p-6 transition-transform duration-200 ease-brand hover:-translate-y-1 md:p-8 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <div>
                <p className="font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
                  {String(index + 1).padStart(2, "0")} · {category.services.length} services
                </p>
                <h2 className="mt-3 text-[22px] leading-snug font-medium tracking-[-0.01em]">
                  {category.name}
                </h2>
                <p className="mt-3 max-w-[42ch] text-[14px] leading-relaxed text-d-muted">
                  {category.purpose}
                </p>
              </div>
              <span className="text-[13px] font-medium">
                Read the category <span aria-hidden className="ml-1">→</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mx-auto mt-14 flex max-w-[560px] flex-col items-center gap-5 rounded-[28px] border border-d-line bg-d-wash px-6 py-8 text-center">
        <p className="max-w-[44ch] text-[15px] leading-relaxed text-d-muted">
          Not sure which category fits? Four questions point to the closest one.
        </p>
        <Link
          href="/assessment"
          className="rounded-full border border-d-line bg-white px-5 py-2.5 text-[12px] font-medium"
        >
          Take the business assessment
        </Link>
        <Link
          href="/start-a-project"
          className="border-b border-d-ink/30 pb-1 text-[13px] font-medium"
        >
          Start a project <span aria-hidden>→</span>
        </Link>
      </div>
    </section>
  );
}
