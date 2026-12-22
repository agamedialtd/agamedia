import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { Section, SectionLabel } from "@/components/ui/section";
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
    <div className="mt-10 rounded-md border border-line bg-paper-2 p-8">
      <p className="font-mono text-label uppercase text-muted">Loading published projects</p>
      <div aria-hidden className="mt-6 h-px w-full bg-line" />
      <div aria-hidden className="mt-6 h-px w-2/3 bg-line" />
    </div>
  );
}

export default function WorkPage({ searchParams }: PageProps<"/work">) {
  return (
    <Section tone="paper" size="hero">
      <Container>
        <SectionLabel index="03">Our work</SectionLabel>

        <div className="mt-8 md:max-w-2xl">
          <h1 className="text-h1">Selected projects.</h1>
          <p className="mt-6 text-body-lg text-muted">
            Five completed projects. Each case study appears once its write-up, imagery and framing
            are checked, so nothing here is presented as finished before it is.
          </p>
        </div>

        <Suspense fallback={<WorkFallback />}>
          <WorkIndex searchParams={searchParams} />
        </Suspense>
      </Container>
      <PortfolioCursor />
    </Section>
  );
}
