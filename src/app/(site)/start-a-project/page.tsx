import type { Metadata } from "next";
import { DiscoveryForm } from "@/components/enquiry/discovery-form";
import { Container } from "@/components/ui/container";
import { Section, SectionLabel } from "@/components/ui/section";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Start a project",
  description:
    "The discovery conversation: contact, the business, the situation, the need and the outcome.",
  path: "/start-a-project",
});

export default function StartAProjectPage() {
  return (
    <Section tone="paper" size="hero">
      <Container>
        <SectionLabel index="06">Start a project</SectionLabel>

        <div className="mt-8 grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h1 className="max-w-md text-h1 text-balance">
              Tell us what the business is trying to do.
            </h1>
            <p className="mt-6 max-w-md text-body-lg text-muted">
              Five short steps: who you are, the business, the situation, what it needs and what
              success looks like. You review everything before it is sent.
            </p>
            <ul className="mt-8 flex max-w-md flex-col gap-4 border-t border-line pt-6 text-small text-muted">
              <li>We read every enquiry and reply with a clear next step.</li>
              <li>Nothing is shared with anyone else, and nothing is published.</li>
              <li>Budget and timeline questions are optional.</li>
            </ul>
          </div>

          <div className="rounded-md border border-line bg-paper p-5 sm:p-8">
            <DiscoveryForm />
          </div>
        </div>
      </Container>
    </Section>
  );
}
