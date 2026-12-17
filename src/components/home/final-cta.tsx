import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section, SectionLabel } from "@/components/ui/section";

export function FinalCta() {
  return (
    <Section tone="ink">
      <Container>
        <SectionLabel index="06" tone="ink">
          Start
        </SectionLabel>

        <h2 className="mt-8 max-w-3xl text-h2 text-balance text-paper">
          Let’s solve something important.
        </h2>

        <p className="mt-6 max-w-xl text-body-lg text-paper/70">
          Tell us what the business is trying to achieve, and what is currently in the way. We
          will tell you how we would approach it, and whether we are the right studio for it.
        </p>

        <div className="mt-10">
          <ButtonLink href="/start-a-project" variant="inverse" size="lg">
            Start a conversation
          </ButtonLink>
        </div>
      </Container>
    </Section>
  );
}
