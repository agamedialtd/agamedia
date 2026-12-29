import type { Metadata } from "next";
import Link from "next/link";
import { serviceCategories } from "@/content/services";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Solutions",
  description:
    "Four kinds of work: market entry, digital products, business systems and market visibility. What each one covers, what you get, and how it is priced.",
  path: "/solutions",
});

/**
 * Solutions index (29 Dec 2026). The four categories as editorial rows sharing
 * the homepage's grid, so the same names look the same in both places. Every
 * row states the problem before the label: a visitor who does not know the
 * category names can still recognise their own situation.
 */
export default function SolutionsPage() {
  return (
    <>
      <section className="mx-auto w-full max-w-[1280px] px-5 pt-14 pb-10 md:px-8 md:pt-20 md:pb-14">
        <p className="font-mono text-[10px] tracking-[0.22em] text-d-muted uppercase">Solutions</p>
        <h1
          data-reveal=""
          className="mt-6 max-w-[18ch] text-[clamp(2.5rem,6.4vw,5rem)] leading-[0.93] font-medium tracking-[-0.045em] text-balance"
        >
          Pick the problem, not the service.
        </h1>
        <div className="mt-8 grid gap-6 border-t border-d-line pt-7 md:grid-cols-12">
          <p className="md:col-span-6 max-w-[52ch] text-[16px] leading-relaxed text-d-muted">
            Most businesses arrive with a problem and a rough idea, not a service name. These four
            categories cover the work AGA does; if you are not sure which one fits, the short
            enquiry sorts it out.
          </p>
          <p className="md:col-span-4 md:col-start-9">
            <Link
              href="/start-a-project"
              className="inline-flex h-12 items-center rounded-full bg-signal px-6 text-[13px] font-medium text-white transition-colors hover:bg-signal-ink"
            >
              Start a project
            </Link>
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1280px] px-5 pb-16 md:px-8 md:pb-24">
        <ol data-reveal-group="" className="border-t border-d-line">
          {serviceCategories.map((category, index) => (
            <li key={category.id} data-reveal="" className="group border-b border-d-line">
              <Link
                href={`/solutions/${category.id}`}
                className="grid gap-x-6 gap-y-4 py-8 md:grid-cols-12 md:items-baseline md:py-10"
              >
                <span className="font-mono text-[11px] tracking-[0.16em] text-d-muted uppercase transition-colors group-hover:text-signal md:col-span-1">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h2 className="text-[clamp(1.9rem,4.2vw,3.2rem)] leading-[0.98] font-medium tracking-[-0.035em] transition-colors group-hover:text-signal md:col-span-4 md:col-start-2">
                  {category.name}
                </h2>
                <p className="max-w-[44ch] text-[15px] leading-relaxed text-d-muted md:col-span-4 md:col-start-7">
                  {category.purpose}
                </p>
                <ul className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px] tracking-[0.12em] text-d-muted uppercase md:col-span-3 md:col-start-11 md:justify-end md:text-right">
                  {category.services.slice(0, 3).map((service) => (
                    <li key={service}>{service}</li>
                  ))}
                </ul>
              </Link>
            </li>
          ))}
        </ol>

        <p className="mt-8 max-w-[54ch] text-[14px] leading-relaxed text-d-muted">
          Pricing is quoted per project rather than published as a list. The investment guide on the
          homepage explains what changes the figure.
        </p>
      </section>
    </>
  );
}
