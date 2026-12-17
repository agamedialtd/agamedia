import { Container } from "@/components/ui/container";
import { projects } from "@/content/projects";

/**
 * Early confidence, using only what the founder has confirmed: project names and
 * their completed status. No logos, no industries and no partnerships are shown
 * because none are verified yet (blueprint 3.1, section 2).
 */
export function CredibilityStrip() {
  return (
    <section aria-label="Completed projects" className="w-full border-b border-line bg-paper-2">
      <Container className="flex flex-col gap-4 py-6 lg:flex-row lg:items-center lg:gap-10 lg:py-7">
        <p className="font-mono text-label uppercase text-muted lg:shrink-0">Completed projects</p>
        <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 lg:flex-1">
          {projects.map((project) => (
            <li key={project.slug} className="text-small text-ink">
              {project.name}
            </li>
          ))}
        </ul>
        <p className="text-small text-muted lg:shrink-0">Case studies in preparation</p>
      </Container>
    </section>
  );
}
