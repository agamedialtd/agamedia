import Link from "next/link";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Container } from "@/components/ui/container";
import { Section, SectionLabel } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import { projectHref, projects } from "@/content/projects";

/**
 * The portfolio section. Until Stage 7 supplies write-ups and imagery, the cards
 * are typographic: name, confirmed status and a route onward. No mockups, no
 * invented industry or category.
 */
export function SelectedWork() {
  return (
    <Section id="work" tone="paper">
      <Container>
        <SectionLabel index="03">Selected work</SectionLabel>

        <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="md:max-w-xl">
            <h2 className="text-h2">Selected projects.</h2>
            <p className="mt-6 text-body text-muted">
              Five completed projects. Each case study is published once its write-up, imagery
              and framing are confirmed.
            </p>
          </div>
          <ArrowLink href="/work" className="shrink-0">
            All work
          </ArrowLink>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <li key={project.slug} className="flex">
              <Link
                href={projectHref(project)}
                className="group flex min-h-36 w-full flex-col justify-between rounded-md border border-line bg-paper p-6 transition-colors duration-200 ease-brand hover:border-line-strong motion-reduce:transition-none md:min-h-44"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-label text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <Tag>Completed</Tag>
                </div>
                <div className="mt-10 flex items-end justify-between gap-4">
                  <h3 className="text-h3">{project.name}</h3>
                  <span
                    aria-hidden
                    className="text-body text-muted transition-transform duration-150 ease-brand group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                  >
                    →
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
