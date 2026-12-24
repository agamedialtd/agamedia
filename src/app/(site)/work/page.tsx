import type { Metadata } from "next";
import { Suspense } from "react";
import { PortfolioCursor } from "@/components/work/portfolio-cursor";
import { WorkIndex } from "@/components/work/work-index";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Our Work",
  description:
    "Completed projects with their own case study: the problem, the approach, what was built and any verified outcome.",
  path: "/work",
});

/** Deterministic loading state: no clock, no random, no layout jump. */
function WorkFallback() {
  return (
    <div className="mx-auto mt-10 max-w-[820px] rounded-2xl border border-d-line bg-white p-8">
      <p className="font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
        Loading published projects
      </p>
      <div aria-hidden className="mt-6 h-px w-full bg-d-line" />
      <div aria-hidden className="mt-6 h-px w-2/3 bg-d-line" />
    </div>
  );
}

/**
 * Direction D work index (Stage 18B): a centred statement, then the filter
 * pills and the two-column listing. Every filter state is a real URL and the
 * list is in the document without JavaScript (DESIGN_DIRECTION_V2 rule 1).
 */
export default function WorkPage({ searchParams }: PageProps<"/work">) {
  return (
    <>
      <section className="mx-auto w-full max-w-[1280px] px-5 pt-24 pb-16 md:px-8 md:pt-28 md:pb-24">
        <p className="text-center font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">
          Our work
        </p>
        <h1 data-reveal="" className="mx-auto mt-5 max-w-[16ch] text-center text-d-display text-balance">
          Selected projects.
        </h1>
        <p className="mx-auto mt-6 max-w-[52ch] text-center text-[15px] leading-relaxed text-d-muted">
          Five completed projects. Each case study appears once its write-up, imagery and framing
          are checked, so nothing here is presented as finished before it is.
        </p>

        <Suspense fallback={<WorkFallback />}>
          <WorkIndex searchParams={searchParams} />
        </Suspense>
      </section>
      <PortfolioCursor />
    </>
  );
}
