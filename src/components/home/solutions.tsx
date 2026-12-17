import { Accordion } from "@/components/ui/accordion";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Container } from "@/components/ui/container";
import { Section, SectionLabel } from "@/components/ui/section";
import { serviceCategories } from "@/content/services";

const problemLabels: Record<string, string> = {
  visibility: "Visibility",
  conversion: "Conversion",
  operations: "Operations",
};

/**
 * The four commercial categories. Native disclosures, all collapsed by default,
 * so the homepage stays a summary and the detail lives on /solutions.
 */
export function Solutions() {
  const items = serviceCategories.map((category) => ({
    id: category.id,
    title: category.name,
    content: (
      <div>
        <p className="text-body text-muted">{category.purpose}</p>
        <ul className="mt-4 grid gap-x-6 gap-y-1 sm:grid-cols-2">
          {category.services.map((service) => (
            <li key={service} className="text-small text-ink">
              {service}
            </li>
          ))}
        </ul>
        <p className="mt-5 font-mono text-label uppercase text-muted">
          Addresses {category.problems.map((problem) => problemLabels[problem]).join(" · ")}
        </p>
      </div>
    ),
  }));

  return (
    <Section tone="alt">
      <Container>
        <SectionLabel index="02">Solutions</SectionLabel>

        <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="md:max-w-xl">
            <h2 className="text-h2 text-balance">
              Four categories of work. One question behind all of them.
            </h2>
            <p className="mt-6 text-body text-muted">
              What is the business trying to do, and what is currently in the way? The category
              follows the answer, not the other way round.
            </p>
          </div>
          <ArrowLink href="/solutions" className="shrink-0">
            Explore solutions
          </ArrowLink>
        </div>

        <div className="mt-12">
          <Accordion items={items} />
        </div>
      </Container>
    </Section>
  );
}
