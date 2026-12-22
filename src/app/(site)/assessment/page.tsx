import type { Metadata } from "next";
import { Assessment } from "@/components/assessment/assessment";
import { Container } from "@/components/ui/container";
import { Section, SectionLabel } from "@/components/ui/section";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Business assessment",
  description:
    "A short, preliminary assessment: choose the problem holding the business back, answer a few follow-ups and see which of the four categories of work fits closest. No contact details required.",
  path: "/assessment",
});

export default function AssessmentPage() {
  return (
    <Section tone="paper" size="hero">
      <Container>
        <SectionLabel>Business assessment</SectionLabel>

        <div className="mt-8 grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h1 className="max-w-md text-h1 text-balance">
              Find out where the business is stuck.
            </h1>
            <p className="mt-6 max-w-md text-body-lg text-muted">
              Choose the problem that fits best, then answer two or three follow-ups. The result
              appears immediately, before anything is asked of you.
            </p>
            <ul className="mt-8 flex max-w-md flex-col gap-4 border-t border-line pt-6 text-small text-muted">
              <li>No contact details, no account and no email gate.</li>
              <li>
                A preliminary direction rather than an audit: it reflects only the answers you give
                here.
              </li>
              <li>Taking it further with us is your choice, not a condition of seeing the result.</li>
            </ul>
          </div>

          <div className="rounded-md border border-line bg-paper p-5 sm:p-8">
            <Assessment />
          </div>
        </div>
      </Container>
    </Section>
  );
}
