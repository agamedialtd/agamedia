import { ArrowLink } from "@/components/ui/arrow-link";
import { Container } from "@/components/ui/container";
import { Section, SectionLabel } from "@/components/ui/section";

/**
 * About excerpt. Philosophy and approach only: no founder photograph exists yet
 * (D17), so the copy carries the section and /about holds the detail.
 */
export function Studio() {
  return (
    <Section tone="paper">
      <Container>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div>
            <SectionLabel index="05">The studio</SectionLabel>
            <h2 className="mt-8 max-w-md text-h2 text-balance">
              Technology should make the business easier to run, not harder to explain.
            </h2>
          </div>

          <div className="max-w-[62ch] lg:pt-2">
            <p className="text-body-lg">
              AGA Media is a founder-led studio combining strategy, design and technology. The
              work starts with the commercial problem, not the tooling, and ends with something
              the business can operate and extend without a translator.
            </p>
            <p className="mt-5 text-body text-muted">
              That means plain language, decisions written down, and a build that holds up after
              the launch. If a tool is not the answer, we say so before the invoice.
            </p>
            <div className="mt-8">
              <ArrowLink href="/about">About AGA Media</ArrowLink>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
