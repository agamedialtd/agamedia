import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Container } from "@/components/ui/container";
import { Section, SectionLabel } from "@/components/ui/section";
import { getProjectBySlug } from "@/content/repository";

/**
 * The public gate for a case study (Stage 6). A draft, archived or missing slug
 * must answer 404, so the slug is resolved before the response starts.
 * `instant = false` is deliberate: this route has no meaningful static shell
 * because visibility has to be decided first (DECISIONS D45).
 *
 * The full sixteen-part case-study template is Stage 7. Until then a published
 * project shows its name, summary and a route onward — never placeholder copy.
 */
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) return { title: "Case study not found", robots: { index: false } };

  return {
    title: project.name,
    description: project.summary ?? `A completed ${project.name} project by AGA Media.`,
  };
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <Section tone="paper" size="hero" className="flex flex-1 flex-col justify-center">
      <Container>
        <SectionLabel index="03">Case study</SectionLabel>
        <h1 className="mt-8 max-w-3xl text-h1">{project.name}</h1>
        {project.summary ? (
          <p className="mt-6 max-w-xl text-body-lg text-muted">{project.summary}</p>
        ) : null}
        <p className="mt-10 font-mono text-label uppercase text-muted">
          Full case study in preparation
        </p>
        <div className="mt-8">
          <ArrowLink href="/work">All work</ArrowLink>
        </div>
      </Container>
    </Section>
  );
}
