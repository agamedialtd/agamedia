import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SoftFrame } from "@/components/ui/soft-frame";
import { pageMetadata } from "@/lib/metadata";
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
 * The content gates are blueprint 4.3 and unchanged by Stage 18B. Every part is
 * conditional: a section with no verified content is absent, never an empty
 * heading (DESIGN_DIRECTION_V2 rule 6). Only the presentation changed.
 */
export const instant = false;

const kicker = "font-mono text-[10px] tracking-[0.18em] text-d-muted uppercase";
const body = "mt-4 text-[17px] leading-[1.65]";
const arrow =
  "text-[13px] text-signal transition-transform duration-150 ease-brand group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0";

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

  if (!project) return { title: "Case study not found", robots: { index: false, follow: false } };

  return pageMetadata({
    title: project.name,
    description: project.summary ?? `${project.name}: a completed AGA Media project.`,
    path: `/work/${project.slug}`,
  });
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

  /* The cover sits in the hero; anything after it becomes the gallery, so a
     single image is never printed twice. */
  const cover = project.media[0] ?? null;
  const gallery = project.media.slice(1);
  const attribution = testimonial
    ? [testimonial.authorName, testimonial.authorRole, testimonial.organisation]
        .filter(Boolean)
        .join(" · ")
    : "";

  return (
    <>
      <section className="mx-auto w-full max-w-[1280px] px-5 pt-24 pb-14 md:px-8 md:pt-28 md:pb-20">
        <p className="text-center font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">
          Case study
        </p>
        <h1 data-reveal="" className="mx-auto mt-5 max-w-[22ch] text-center text-[clamp(2rem,4.6vw,3.6rem)] leading-[1.02] font-medium tracking-[-0.03em] text-balance">
          {project.name}
        </h1>
        {project.summary ? (
          <p className="mx-auto mt-5 max-w-[48ch] text-center text-[16px] leading-relaxed text-d-muted">
            {project.summary}
          </p>
        ) : null}

        {cover ? (
          <div data-scrub="cover" className="mx-auto mt-10 max-w-[1100px]">
            <SoftFrame media={cover} sizes="(max-width: 1280px) 100vw, 1100px" eager playable />
          </div>
        ) : null}

        {sections.facts ? (
          <dl data-scrub="facts" className="mx-auto mt-12 grid max-w-[1000px] gap-x-8 gap-y-6 rounded-2xl border border-d-line bg-white px-6 py-6 sm:grid-cols-2 md:px-8 md:py-8 lg:grid-cols-3">
            {rows.map(([label, value]) => (
              <div key={label}>
                <dt className="font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
                  {label}
                </dt>
                <dd className="mt-1.5 text-[15px]">{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        <p className="mt-10 text-center">
          <Link
            href="/work"
            className="inline-flex items-center gap-2 border-b border-d-ink/30 pb-1 text-[13px] font-medium"
          >
            All work <span aria-hidden>→</span>
          </Link>
        </p>
      </section>

      {sections.challenge || sections.approach || sections.solution ? (
        <section className="border-y border-d-line bg-d-wash">
          <div className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
            <p className="text-center font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">
              The work
            </p>
            <div className="mx-auto mt-10 flex max-w-[820px] flex-col gap-10">
              {sections.challenge ? (
                <article className="border-t border-d-line pt-8">
                  <h2 className={kicker}>The challenge</h2>
                  <p className={body}>{project.challenge}</p>
                </article>
              ) : null}
              {sections.approach ? (
                <article className="border-t border-d-line pt-8">
                  <h2 className={kicker}>The approach</h2>
                  <p className={body}>{project.approach}</p>
                </article>
              ) : null}
              {sections.solution ? (
                <article className="border-t border-d-line pt-8">
                  <h2 className={kicker}>The solution</h2>
                  <p className={body}>{project.solution}</p>
                </article>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {sections.deliverables || sections.technology ? (
        <section className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
          <p className="text-center font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">
            Scope and stack
          </p>
          <div className="mx-auto mt-10 grid max-w-[820px] gap-10 md:grid-cols-2">
            {sections.deliverables ? (
              <div>
                <h2 className={kicker}>Deliverables</h2>
                <ul className="mt-4 flex flex-col gap-2">
                  {project.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 border-b border-d-line pb-2 text-[15px]"
                    >
                      <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-signal" />
                      <span className="min-w-0">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {sections.technology ? (
              <div>
                <h2 className={kicker}>Technology</h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {project.technologyStack.map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-d-line bg-white px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-d-muted uppercase"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {gallery.length > 0 ? (
        <section className="mx-auto w-full max-w-[1280px] px-5 pb-16 md:px-8 md:pb-24">
          <p className="text-center font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">
            Visuals
          </p>
          <div className="mt-10 grid gap-4 items-start md:grid-cols-2">
            {gallery.map((item) => {
              /* Every capture keeps its own shape. A 2:1 desktop screen cropped
                 into 4:3 loses a third of its width; a phone screen cropped into
                 4:3 loses the screen it is meant to show. Portrait shots are
                 capped so they do not tower over the wide ones beside them. */
              const portrait = (item.height ?? 0) > (item.width ?? 0);
              return (
                <SoftFrame
                  key={item.filePath}
                  media={item}
                  ratio="natural"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  playable
                  className={portrait ? "mx-auto w-full max-w-[420px]" : undefined}
                />
              );
            })}
          </div>
        </section>
      ) : null}

      {sections.outcomes ? (
        <section className="border-y border-d-line bg-d-wash">
          <div className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
            <p className="text-center font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">
              Verified outcomes
            </p>
            <ul className="mx-auto mt-10 grid max-w-[1000px] gap-4 md:grid-cols-2">
              {project.verifiedOutcomes.map((outcome) => (
                <li
                  key={outcome}
                  className="rounded-2xl border border-d-line bg-white p-6 text-[17px] leading-snug"
                >
                  {outcome}
                </li>
              ))}
            </ul>
            <p className="mx-auto mt-8 max-w-[52ch] text-center text-[13px] leading-relaxed text-d-muted">
              Only outcomes that can be evidenced appear here.
            </p>
          </div>
        </section>
      ) : null}

      {sections.testimonial && testimonial ? (
        <section className="mx-auto w-full max-w-[900px] px-5 py-16 text-center md:px-8 md:py-24">
          <p className="font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">
            In their words
          </p>
          <blockquote className="mt-6 text-[clamp(1.4rem,2.6vw,2rem)] leading-[1.25] font-medium tracking-[-0.02em] text-balance">
            “{testimonial.quote}”
          </blockquote>
          <p className="mt-6 font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
            {attribution}
          </p>
        </section>
      ) : null}

      {sections.related || (sections.next && next) ? (
        <section className="border-y border-d-line bg-d-wash">
          <div className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
            <p className="text-center font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">
              {sections.related ? "Related work" : "Next project"}
            </p>
            {sections.related ? (
              <ul data-reveal-group="" className="mt-10 grid gap-4 md:grid-cols-3">
                {related.map((item) => (
                  <li key={item.slug} data-reveal="" className="flex">
                    <Link
                      href={`/work/${item.slug}`}
                      className="group flex h-full w-full flex-col justify-between gap-6 rounded-2xl border border-d-line bg-white p-6 transition-transform duration-200 ease-brand hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                    >
                      <div>
                        <p className="font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
                          {[
                            item.category,
                            item.completionYear === null ? null : String(item.completionYear),
                          ]
                            .filter(Boolean)
                            .join(" · ") || "Case study"}
                        </p>
                        <h2 className="mt-3 text-[19px] leading-snug font-medium tracking-[-0.01em]">
                          {item.name}
                        </h2>
                      </div>
                      <span aria-hidden className={arrow}>→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
            {next ? (
              <p className="mt-10 text-center">
                <Link
                  href={`/work/${next.slug}`}
                  className="inline-flex items-center gap-2 rounded-full bg-d-ink px-5 py-2.5 text-[12px] font-medium text-white"
                >
                  Next project: {next.name} <span aria-hidden>→</span>
                </Link>
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      {sections.cta ? (
        <section className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
          <div className="rounded-[32px] bg-signal px-6 py-14 text-center text-white md:px-10 md:py-20">
            <h2 className="mx-auto max-w-[22ch] text-[clamp(2rem,4.4vw,3.4rem)] leading-[1.02] font-medium tracking-[-0.03em] text-balance">
              A similar problem, in a different business?
            </h2>
            <p className="mx-auto mt-5 max-w-[48ch] text-[15px] leading-relaxed text-white/85">
              The starting point is the same: what the business is trying to do, and what is
              currently in the way.
            </p>
            <Link
              href="/start-a-project"
              className="mt-8 inline-flex rounded-full bg-white px-6 py-3 text-[13px] font-medium text-d-ink"
            >
              Start a project <span aria-hidden className="ml-1">→</span>
            </Link>
          </div>
        </section>
      ) : null}
    </>
  );
}
