import Link from "next/link";
import { MagneticArrow } from "@/components/ui/magnetic-arrow";

export function HomeStudio() {
  return (
    <section className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
        <h2 data-reveal="" className="text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[1.08] font-medium tracking-[-0.02em] text-balance lg:col-span-6">
          Technology should make the business easier to run, not harder to explain.
        </h2>
        <div className="lg:col-span-5 lg:col-start-8">
          <p className="text-[16px] leading-relaxed">
            AGA Media is a founder-led studio combining strategy, design and technology. The work
            starts with the commercial problem, not the tooling, and ends with something the
            business can operate and extend without a translator.
          </p>
          <p className="mt-4 text-[14px] leading-relaxed text-d-muted">
            That means plain language, decisions written down, and a build that holds up after the
            launch. If a tool is not the answer, we say so before the invoice.
          </p>
          <Link href="/about" className="mt-6 inline-block border-b border-d-ink/30 pb-1 text-[13px] font-medium">
            About AGA Media <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

export function HomeCta() {
  return (
    <section className="mx-auto w-full max-w-[1280px] px-5 pb-16 md:px-8 md:pb-24">
      <div data-reveal="" className="rounded-[32px] bg-signal px-6 py-14 text-center text-white md:px-10 md:py-20">
        <h2 className="mx-auto max-w-[18ch] text-[clamp(2rem,4.4vw,3.4rem)] leading-[1.02] font-medium tracking-[-0.03em] text-balance">
          Let’s solve something important.
        </h2>
        <p className="mx-auto mt-5 max-w-[48ch] text-[15px] leading-relaxed text-white/85">
          Tell us what the business is trying to achieve, and what is currently in the way. We will
          tell you how we would approach it, and whether we are the right studio for it.
        </p>
        <Link href="/start-a-project" className="mt-8 inline-flex rounded-full bg-white px-6 py-3 text-[13px] font-medium text-d-ink">
          Start a conversation <MagneticArrow className="ml-1" />
        </Link>
      </div>
    </section>
  );
}
