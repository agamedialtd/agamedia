import Link from "next/link";
import { serviceCategories } from "@/content/services";

/**
 * "4 ways we help" (reworked 29 Dec 2026).
 *
 * The row now leads with the name and the work, not with a paragraph: the
 * numeral is display size, the category name is the loudest thing on the line,
 * and the deliverables sit in their own column as a connected list — each dot
 * joined to the next by a hairline, so the services read as one short sequence
 * rather than a pile of tags.
 *
 * The description is still there, but it belongs to the name: it unfolds under
 * the heading on hover or keyboard focus, and it stays open on a phone, where
 * there is no hover to give. Nothing is hidden from a screen reader or from a
 * visitor without JavaScript — the text is in the document either way.
 *
 * Alternating rows put the numeral on the right so the section has a rhythm
 * instead of a grid.
 */
export function HomeCategories() {
  return (
    <section
      aria-labelledby="what-we-do"
      className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24"
    >
      <div className="grid gap-6 md:grid-cols-12 md:items-end">
        <h2
          id="what-we-do"
          data-reveal=""
          className="md:col-span-7 text-[clamp(2.2rem,5vw,4.2rem)] leading-[0.94] font-medium tracking-[-0.04em] text-balance"
        >
          4 ways we help.
        </h2>
        <p className="md:col-span-4 md:col-start-9 max-w-[38ch] text-[15px] leading-relaxed text-d-muted">
          Most projects use one or two of these. Start with the problem you have; the category
          follows.
        </p>
      </div>

      <ol className="mt-12 border-t border-d-line md:mt-16">
        {serviceCategories.map((category, index) => {
          const numeralsRight = index % 2 === 1;

          return (
            <li key={category.id} className="group border-b border-d-line">
              <Link
                href={`/solutions/${category.id}`}
                data-reveal="slide"
                className="grid gap-x-6 gap-y-5 py-9 md:grid-cols-12 md:items-start md:gap-x-8 md:py-12"
              >
                <span
                  aria-hidden
                  className={
                    numeralsRight
                      ? "block font-medium tabular-nums text-[clamp(2.6rem,5.2vw,5rem)] leading-[0.78] tracking-[-0.05em] text-d-line transition-colors duration-300 group-hover:text-signal/35 md:order-last md:col-span-2 md:col-start-11 md:text-right"
                      : "block font-medium tabular-nums text-[clamp(2.6rem,5.2vw,5rem)] leading-[0.78] tracking-[-0.05em] text-d-line transition-colors duration-300 group-hover:text-signal/35 md:col-span-2"
                  }
                >
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div
                  className={
                    numeralsRight
                      ? "md:col-span-5 md:col-start-1"
                      : "md:col-span-5 md:col-start-3"
                  }
                >
                  <h3 className="text-[clamp(2rem,4.6vw,3.6rem)] leading-[0.96] font-medium tracking-[-0.035em] transition-colors group-hover:text-signal">
                    {category.name}
                    <span
                      aria-hidden
                      className="ml-3 inline-block translate-y-[-0.06em] text-[0.42em] text-signal opacity-0 transition-[opacity,transform] duration-200 ease-brand group-hover:translate-x-1 group-hover:opacity-100 motion-reduce:transition-none"
                    >
                      →
                    </span>
                  </h3>

                  <p className="mt-3 max-w-[44ch] text-[15px] leading-relaxed text-d-muted md:mt-0 md:max-h-0 md:overflow-hidden md:opacity-0 md:transition-[max-height,opacity,margin] md:duration-300 md:ease-brand md:group-hover:mt-4 md:group-hover:max-h-32 md:group-hover:opacity-100 md:group-focus-within:mt-4 md:group-focus-within:max-h-32 md:group-focus-within:opacity-100 motion-reduce:transition-none">
                    {category.purpose}
                  </p>
                </div>

                <ul
                  className={
                    numeralsRight
                      ? "md:col-span-4 md:col-start-6"
                      : "md:col-span-4 md:col-start-8"
                  }
                >
                  {category.services.map((service, serviceIndex) => (
                    <li key={service} className="relative flex gap-3 pb-4 last:pb-0">
                      {serviceIndex < category.services.length - 1 ? (
                        <span
                          aria-hidden
                          className="absolute top-[17px] -bottom-[6px] left-[5px] w-px bg-d-line"
                        />
                      ) : null}
                      <span
                        aria-hidden
                        className="relative mt-[6px] size-[11px] shrink-0 rounded-full border border-d-line-strong bg-white transition-colors duration-200 group-hover:border-signal motion-reduce:transition-none"
                      />
                      <span className="text-[13.5px] leading-snug text-d-ink/85 md:text-[14px]">
                        {service}
                      </span>
                    </li>
                  ))}
                </ul>
              </Link>
            </li>
          );
        })}
      </ol>

      <p className="mt-8">
        <Link
          href="/solutions"
          className="inline-flex items-center gap-2 border-b border-d-ink/25 pb-1 text-[13px] font-medium transition-colors hover:border-signal hover:text-signal"
        >
          All 4 categories <span aria-hidden>→</span>
        </Link>
      </p>
    </section>
  );
}
