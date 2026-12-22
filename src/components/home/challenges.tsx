import { ArrowLink } from "@/components/ui/arrow-link";
import { Container } from "@/components/ui/container";
import { Section, SectionLabel } from "@/components/ui/section";

const challenges = [
  {
    name: "Visibility",
    body: "People cannot find the business, or cannot see what it is worth to them.",
    solution: "Market visibility",
  },
  {
    name: "Conversion",
    body: "Prospects arrive, look around and leave without taking the next step.",
    solution: "Market entry",
  },
  {
    name: "Operations",
    body: "Manual processes and disconnected tools make ordinary work harder than it should be.",
    solution: "Business systems",
  },
];

export function Challenges() {
  return (
    <Section id="challenges" tone="paper">
      <Container>
        <SectionLabel index="01">The pattern</SectionLabel>

        <h2 className="mt-8 max-w-3xl text-h2 text-balance">
          Growth creates new demands. Your digital infrastructure should keep up.
        </h2>

        <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {challenges.map((challenge, index) => (
            <article key={challenge.name} className="border-t border-line pt-6">
              <p className="font-mono text-label text-muted">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-3 text-h3">{challenge.name}</h3>
              <p className="mt-3 max-w-[38ch] text-body text-muted">{challenge.body}</p>
              <div className="mt-5">
                <ArrowLink href="/solutions">{challenge.solution}</ArrowLink>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 border-t border-line pt-6">
          <ArrowLink href="/assessment">Not sure which one it is? Take the assessment</ArrowLink>
        </div>
      </Container>
    </Section>
  );
}
