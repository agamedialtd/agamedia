import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLink } from "@/components/ui/arrow-link";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section, SectionLabel } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import { Testimonial } from "@/components/testimonial/testimonial";
import { absoluteUrl } from "@/lib/site";
import {
  caseStudySections,
  nextProject,
  relatedProjects,
} from "@/content/portfolio";
import { getProjectBySlug, getPublishedProjects, getPublishedTestimonials } from "@/content/repository";
import { testimonialsForProject } from "@/content/testimonials";
import type { PublishedProject } from "@/content/visibility";

/**
 * The public gate for a case study. A draft, archived or missing slug must
 * answer 404, so the slug is resolved before the response starts.
 * `instant = false` is deliberate: this route has no meaningful static shell
 * because visibility has to be decided first (DECISIONS D48).
 *
 * The template is blueprint 4.3. Every part is conditional: a section with no
 * verified content is absent, never an empty heading.
 */
export const instant = false;

function facts(project: PublishedProject): Array<[string, string]> {
  const rows: Array<[string, string]> = [];
  if (project.client) rows.push(["Client", project.client]);
  if (project.industry) rows.push(["Industry", project.industry]);
  if (project.category) rows.push(["Category", project.category]);
  if (project.completionYear !== null) rows.push(["Year", String(project.completionYear)]);
  if (project.agaRole) rows.push(["AGA's role", project.agaRole]);
  return rows;
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) return { title: "Case study not found", robots: { index: false } };

  return {
    title: project.name,
    description: project.summary ?? `${project.name}: a completed AGA Media project.`,
    alternates: { canonical: absoluteUrl(`/work/${project.slug}`) },
  };
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const projects = await getPublishedProjects();
  const related = relatedProjects(projects, project);
  const next = nextProject(projects, project.slug);
  const testimonials = testimonialsForProject(
    await getPublishedTestimonials(),
    project.slug,
  );
  const testimonial = testimonials[0] ?? null;
  const sections = caseStudySections(project, related, next, testimonial !== null);
  const rows = facts(project);

  return (
    <>
      <Section tone="paper" size="hero">
        <Container>
          <SectionLabel>Case study</SectionLabel>
          <h1 className="mt-8 max-w-3xl text-h1">{project.name}</h1>
          {project.summary ? (
            <p className="mt-6 max-w-xl text-body-lg text-muted">{project.summary}</p>
          ) : null}

          {sections.facts ? (
            <dl className="mt-12 grid gap-x-8 gap-y-6 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-3">
              {rows.map(([label, value]) => (
                <div key={label}>
                  <dt className="font-mono text-label uppercase text-muted">{label}</dt>
                  <dd className="mt-1 text-body">{value}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          <div className="mt-10">
            <ArrowLink href="/work">All work</ArrowLink>
          </div>
        </Container>
      </Section>

      {sections.challenge || sections.approach || sections.solution ? (
        <Section tone="alt">
          <Container>
            <SectionLabel>The work</SectionLabel>
            <div className="mt-10 grid gap-10 lg:grid-cols-3">
              {sections.challenge ? (
                <article>
                  <h2 className="font-mono text-label uppercase text-muted">The challenge</h2>
                  <p className="mt-4 text-body-lg">{project.challenge}</p>
                </article>
              ) : null}
              {sections.approach ? (
                <article>
                  <h2 className="font-mono text-label uppercase text-muted">The approach</h2>
                  <p className="mt-4 text-body-lg">{project.approach}</p>
                </article>
              ) : null}
              {sections.solution ? (
                <article>
                  <h2 className="font-mono text-label uppercase text-muted">The solution</h2>
                  <p className="mt-4 text-body-lg">{project.solution}</p>
                </article>
              ) : null}
            </div>
          </Container>
        </Section>
      ) : null}

      {sections.deliverables || sections.technology ? (
        <Section tone="paper">
          <Container>
            <SectionLabel>Scope and stack</SectionLabel>
            <div className="mt-10 grid gap-10 md:grid-cols-2">
              {sections.deliverables ? (
                <div>
                  <h2 className="font-mono text-label uppercase text-muted">Deliverables</h2>
                  <ul className="mt-4 flex flex-col gap-2">
                    {project.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-body">
                        <Tag>Delivered</Tag>
                        <span className="min-w-0">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {sections.technology ? (
                <div>
                  <h2 className="font-mono text-label uppercase text-muted">Technology</h2>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {project.technologyStack.map((item) => (
                      <li key={item}>
                        <Tag>{item}</Tag>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </Container>
        </Section>
      ) : null}

      {sections.media ? (
        <Section tone="alt">
          <Container>
            <SectionLabel>Visuals</SectionLabel>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {project.media.map((image) => (
                <figure
                  key={image.filePath}
                  className="overflow-hidden rounded-lg border border-line bg-paper-2"
                >
                  <Image
                    src={image.filePath}
                    alt={image.altText}
                    width={image.width}
                    height={image.height}
                    sizes="(max-width: 768px) 100vw, 640px"
                    loading="lazy"
                    className="h-auto w-full"
                  />
                </figure>
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      {sections.outcomes ? (
        <Section tone="paper">
          <Container>
            <SectionLabel>Verified outcomes</SectionLabel>
            <ul className="mt-8 grid gap-4 md:grid-cols-2">
              {project.verifiedOutcomes.map((outcome) => (
                <li key={outcome} className="border-t border-line pt-4 text-body-lg">
                  {outcome}
                </li>
              ))}
            </ul>
            <p className="mt-8 max-w-xl text-small text-muted">
              Only outcomes that can be evidenced appear here.
            </p>
          </Container>
        </Section>
      ) : null}


      {sections.testimonial && testimonial ? (
        <Section tone="paper">
          <Container>
            <SectionLabel>In their words</SectionLabel>
            <div className="mt-10 max-w-3xl">
              <Testimonial testimonial={testimonial} variant="inline" />
            </div>
          </Container>
        </Section>
      ) : null}

      {sections.related || (sections.next && next) ? (
        <Section tone="alt">
          <Container>
            <SectionLabel>
              {sections.related ? "Related work" : "Next project"}
            </SectionLabel>
            {sections.related ? (
              <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item) => (
                  <li key={item.slug} className="flex">
                    <a
                      href={`/work/${item.slug}`}
                      className="group flex min-h-24 w-full flex-col justify-between rounded-md border border-line bg-paper p-6 transition-colors duration-200 ease-brand hover:border-line-strong motion-reduce:transition-none"
                    >
                      <h2 className="text-h3">{item.name}</h2>
                      <p className="mt-4 font-mono text-label uppercase text-muted">
                        {[item.category, item.completionYear === null ? null : String(item.completionYear)]
                          .filter(Boolean)
                          .join(" · ") || "Case study"}
                      </p>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="mt-10">
              {next ? (
                <ArrowLink href={`/work/${next.slug}`}>Next project: {next.name}</ArrowLink>
              ) : null}
            </div>
          </Container>
        </Section>
      ) : null}

      <Section tone="ink">
        <Container>
          <SectionLabel tone="ink">
            Start a project
          </SectionLabel>
          <h2 className="mt-8 max-w-2xl text-h2 text-paper">
            A similar problem, in a different business?
          </h2>
          <p className="mt-6 max-w-xl text-body text-paper/70">
            The starting point is the same: what the business is trying to do, and what is currently
            in the way.
          </p>
          <div className="mt-8">
            <ButtonLink href="/start-a-project" variant="inverse">
              Start a project
            </ButtonLink>
          </div>
        </Container>
      </Section>
    </>
  );
}

