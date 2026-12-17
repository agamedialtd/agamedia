import { ArrowLink } from "@/components/ui/arrow-link";
import { Container } from "@/components/ui/container";
import { Section, SectionLabel } from "@/components/ui/section";

/**
 * Honest stand-in for a route whose page ships in a later stage. It links
 * onward instead of pretending the page is finished.
 */
export function PageStub({
  index,
  label,
  title,
  description,
  stage,
}: {
  index: string;
  label: string;
  title: string;
  description: string;
  stage: string;
}) {
  return (
    <Section tone="paper" size="hero" className="flex flex-1 flex-col justify-center">
      <Container>
        <SectionLabel index={index}>{label}</SectionLabel>
        <h1 className="mt-8 max-w-3xl text-h1">{title}</h1>
        <p className="mt-6 max-w-xl text-body-lg text-muted">{description}</p>
        <p className="mt-10 font-mono text-label uppercase text-muted">Ships in stage {stage}</p>
        <div className="mt-8">
          <ArrowLink href="/start-a-project">Start a project</ArrowLink>
        </div>
      </Container>
    </Section>
  );
}
