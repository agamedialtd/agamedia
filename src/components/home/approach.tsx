import { Container } from "@/components/ui/container";
import { Section, SectionLabel } from "@/components/ui/section";

const steps = [
  {
    name: "Discover",
    body: "Start with the business: what it sells, who it serves, and what is actually in the way.",
  },
  {
    name: "Strategise",
    body: "Decide what to build and what to leave alone, then put a sequence around it before anything is made.",
  },
  {
    name: "Build",
    body: "Design and build in reviewable stages, so each piece can be used as it lands.",
  },
  {
    name: "Optimise",
    body: "Look at what changed, fix what did not, and leave the foundation maintainable.",
  },
];

export function Approach() {
  return (
    <Section tone="alt">
      <Container>
        <SectionLabel index="04">Approach</SectionLabel>

        <h2 className="mt-8 max-w-2xl text-h2 text-balance">How the work happens.</h2>

        <ol className="mt-12 grid gap-10 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.name} className="border-t border-line pt-6">
              <p className="font-mono text-label text-muted">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-3 text-h3">{step.name}</h3>
              <p className="mt-3 text-body text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
