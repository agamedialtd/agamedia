import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLink } from "@/components/ui/arrow-link";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section, SectionLabel } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import { Testimonial } from "@/components/testimonial/testimonial";
import { projectsForCategory } from "@/content/portfolio";
import { getPublishedProjects, getPublishedTestimonials } from "@/content/repository";
import { serviceCategories, serviceCategoryById } from "@/content/services";
import { testimonialsForService } from "@/content/testimonials";
import { pageMetadata } from "@/lib/metadata";

/**
 * One template, four pages, blueprint section 5. Each page answers the nine
 * questions: problem, audience, deliverables, process, what is received, related
 * projects, related testimonial, pricing approach and CTA. No figure is
 * published (D4). The four slugs are prerendered; anything else is a 404.
 */
export function generateStaticParams() {
  return serviceCategories.map((category) => ({ slug: category.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/solutions/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = serviceCategoryById(slug);

  if (!category) return { title: "Solution not found", robots: { index: false, follow: false } };

  return pageMetadata({
    title: category.name,
    description: category.purpose,
    path: `/solutions/${category.id}`,
  });
}

export default async function SolutionPage({ params }: PageProps<"/solutions/[slug]">) {
  const { slug } = await params;
  const category = serviceCategoryById(slug);

  if (!category) {
    notFound();
  }

  const projects = projectsForCategory(await getPublishedProjects(), category.name);
  const testimonial =
    testimonialsForService(await getPublishedTestimonials(), category.id)[0] ?? null;
  const otherCategories = serviceCategories.filter((item) => item.id !== category.id);

  return (
    <>
      <Section tone="paper" size="hero">
        <Container>
          <SectionLabel index="02">Solutions</SectionLabel>
          <h1 className="mt-8 max-w-3xl text-h1">{category.name}</h1>
          <p className="mt-6 max-w-xl text-body-lg text-muted">{category.purpose}</p>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
            <ButtonLink href="/start-a-project">Start a project</ButtonLink>
            <ArrowLink href="/solutions">All solutions</ArrowLink>
          </div>
        </Container>
      </Section>

      <Section tone="alt">
        <Container>
          <SectionLabel>The problem</SectionLabel>
          <p className="mt-8 max-w-3xl text-h2 text-balance">{category.problem}</p>
        </Container>
      </Section>
      <Section tone="paper">
        <Container>
          <SectionLabel>Who it is for</SectionLabel>
          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.2fr]">
            <ul className="flex flex-col">
              {category.audience.map((item) => (
                <li key={item} className="border-t border-line py-4 text-body-lg">
                  {item}
                </li>
              ))}
            </ul>
            <div>
              <h2 className="font-mono text-label uppercase text-muted">What AGA delivers</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {category.services.map((service) => (
                  <li key={service}>
                    <Tag>{service}</Tag>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </Section>

      <Section tone="alt">
        <Container>
          <SectionLabel>How it works</SectionLabel>
          <ol className="mt-10 grid gap-8 md:grid-cols-2">
            {category.process.map((step, index) => (
              <li key={step} className="border-t border-line pt-6">
                <p className="font-mono text-label text-muted">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <p className="mt-3 max-w-md text-body">{step}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      <Section tone="paper">
        <Container>
          <SectionLabel>What you receive</SectionLabel>
          <ul className="mt-8 grid gap-6 md:grid-cols-3">
            {category.receives.map((item) => (
              <li key={item} className="border-t border-line pt-4 text-body-lg">
                {item}
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section tone="alt">
        <Container>
          <SectionLabel>Relevant projects</SectionLabel>
          {projects.length > 0 ? (
            <ul className="mt-10 flex flex-col">
              {projects.map((project) => (
                <li key={project.slug}>
                  <Link
                    href={`/work/${project.slug}`}
                    className="group flex min-h-16 w-full items-center justify-between gap-4 border-b border-line py-4 transition-colors duration-150 ease-brand hover:border-ink motion-reduce:transition-none"
                  >
                    <span className="min-w-0 text-body font-medium">{project.name}</span>
                    <span className="font-mono text-label uppercase text-muted">
                      {[project.industry, project.completionYear === null ? null : String(project.completionYear)]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                    <span
                      aria-hidden
                      className="text-body text-muted transition-transform duration-150 ease-brand group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                    >
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-8 max-w-xl text-body text-muted">
              No published case study in this category yet. A project appears here once its
              write-up, imagery and framing are confirmed, not when the category needs filling.
            </p>
          )}
          <div className="mt-8">
            <ArrowLink href="/work">All work</ArrowLink>
          </div>
        </Container>
      </Section>

      {testimonial ? (
        <Section tone="paper">
          <Container>
            <SectionLabel>In their words</SectionLabel>
            <div className="mt-10 max-w-3xl">
              <Testimonial testimonial={testimonial} variant="inline" />
            </div>
          </Container>
        </Section>
      ) : null}

      <Section tone="alt">
        <Container>
          <SectionLabel>Pricing approach</SectionLabel>
          <p className="mt-8 max-w-3xl text-body-lg">{category.pricingApproach}</p>
          <p className="mt-6 max-w-xl text-small text-muted">
            No figure is published before discovery. The scope is agreed first, then priced.
          </p>
        </Container>
      </Section>

      <Section tone="ink">
        <Container>
          <SectionLabel tone="ink">Next</SectionLabel>
          <h2 className="mt-8 max-w-2xl text-h2 text-paper">
            Start with the problem, not the service.
          </h2>
          <p className="mt-6 max-w-xl text-body text-paper/70">
            Tell us what the business is trying to do and what is currently in the way. The
            category can wait until the answer is clear.
          </p>
          <div className="mt-8">
            <ButtonLink href="/start-a-project" variant="inverse">
              Start a project
            </ButtonLink>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-paper/20 pt-6">
            {otherCategories.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/solutions/${item.id}`}
                  className="text-small text-paper/70 underline underline-offset-4 hover:text-paper"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
    </>
  );
}
