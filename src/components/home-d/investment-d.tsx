import Link from "next/link";
import { investment } from "@/content/investment";

/**
 * The investment guide (29 Dec 2026). There is no approved price anywhere in the
 * business, so this section never prints one: it says what actually moves a
 * figure, and sends the visitor to the questionnaire for a real estimate.
 */
export function HomeInvestment() {
  return (
    <section className="border-y border-d-line bg-d-wash">
      <div className="mx-auto grid w-full max-w-[1280px] gap-10 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <p className="font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">Investment</p>
          <h2
            data-reveal=""
            className="mt-4 text-[clamp(2.1rem,4.6vw,3.6rem)] leading-[0.95] font-medium tracking-[-0.04em] text-balance"
          >
            {investment.title}.
          </h2>
          <p className="mt-5 max-w-[42ch] text-[16px] leading-relaxed text-d-muted">
            {investment.standfirst}
          </p>
          <Link
            href="/start-a-project"
            className="mt-7 inline-flex h-12 items-center rounded-full bg-signal px-6 text-[13px] font-medium text-white transition-colors hover:bg-signal-ink"
          >
            Get an estimate
          </Link>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <dl data-reveal-group="" className="border-t border-d-line">
            {investment.factors.map((factor, index) => (
              <div
                key={factor.title}
                data-reveal="slide"
                className="grid gap-1 border-b border-d-line py-4 sm:grid-cols-[3rem_1fr] sm:gap-4"
              >
                <dt className="font-mono text-[10px] tracking-[0.16em] text-signal uppercase sm:pt-1">
                  {String(index + 1).padStart(2, "0")}
                </dt>
                <dd>
                  <span className="block text-[16px] font-medium tracking-[-0.01em]">
                    {factor.title}
                  </span>
                  <span className="mt-1 block max-w-[46ch] text-[14px] leading-relaxed text-d-muted">
                    {factor.detail}
                  </span>
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {investment.how.map((entry) => (
              <div key={entry.title}>
                <p className="text-[14px] font-medium">{entry.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-d-muted">{entry.detail}</p>
              </div>
            ))}
          </div>

          <p className="mt-7 max-w-[52ch] border-t border-d-line pt-5 text-[14px] leading-relaxed">
            {investment.closing}
          </p>
        </div>
      </div>
    </section>
  );
}
