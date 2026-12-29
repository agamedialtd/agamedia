import Link from "next/link";

/**
 * "How we work" (29 Dec 2026). Four steps on one row with oversized pale
 * numerals, no borders and no card: it reads as a sequence rather than a set of
 * services, which is what it is.
 */
const steps = [
  {
    name: "Understand",
    body: "We start with the business: what it sells, who buys it, and what is actually in the way.",
  },
  {
    name: "Decide",
    body: "We agree what to build and what to leave alone, and what it will cost, before anything is made.",
  },
  {
    name: "Build",
    body: "Design and development land in reviewable stages, so each piece can be used as it arrives.",
  },
  {
    name: "Improve",
    body: "After launch we look at what changed, fix what did not, and hand over something you can run.",
  },
];

export function HomeProcess() {
  return (
    <section className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
      <div className="grid gap-6 md:grid-cols-12 md:items-end">
        <h2
          data-reveal=""
          className="md:col-span-6 text-[clamp(2rem,4.4vw,3.4rem)] leading-[0.96] font-medium tracking-[-0.035em] text-balance"
        >
          How a project runs.
        </h2>
        <p className="md:col-span-5 md:col-start-8 max-w-[40ch] text-[15px] leading-relaxed text-d-muted">
          Same four steps every time, whether the work is a two-page site or a platform people use
          every day.
        </p>
      </div>

      <ol data-reveal-group="" className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.name} data-reveal="" className="group">
            <p className="font-mono text-[10px] tracking-[0.18em] text-signal uppercase">
              Step {String(index + 1).padStart(2, "0")}
            </p>
            <p
              aria-hidden
              className="mt-5 text-[clamp(2.6rem,4vw,3.4rem)] leading-none font-medium tracking-[-0.04em] text-d-line transition-colors group-hover:text-signal/40 motion-reduce:transition-none"
            >
              {String(index + 1).padStart(2, "0")}
            </p>
            <h3 className="mt-4 text-[19px] font-medium tracking-[-0.01em]">{step.name}</h3>
            <p className="mt-2 max-w-[34ch] text-[14px] leading-relaxed text-d-muted">{step.body}</p>
          </li>
        ))}
      </ol>

      <p className="mt-10">
        <Link
          href="/about"
          className="inline-flex items-center gap-2 border-b border-d-ink/25 pb-1 text-[13px] font-medium transition-colors hover:border-signal hover:text-signal"
        >
          More about how we work <span aria-hidden>→</span>
        </Link>
      </p>
    </section>
  );
}
