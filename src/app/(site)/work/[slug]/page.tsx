import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactPanel } from "@/components/site/contact-panel";
import { SoftFrame } from "@/components/ui/soft-frame";
import { pageMetadata } from "@/lib/metadata";
import { caseStudySections, nextProject, relatedProjects } from "@/content/portfolio";
import {
  getProjectBySlug,
  getPublishedProjects,
  getPublishedTestimonials,
} from "@/content/repository";
import { testimonialsForProject } from "@/content/testimonials";
import type { PublishedProject } from "@/content/visibility";

/**
 * The public gate for a case study. A draft, archived or missing slug must
 * answer 404, so the slug is resolved before the response starts
 * (`instant = false`, DECISIONS D48).
 *
 * Presentation reworked 29 Dec 2026: left-aligned and editorial instead of
 * centred, one label column rather than a kicker above every block, and the
 * shared contact panel replaces a fifth call-to-action band. The content gates
 * are unchanged — a section with no verified content is absent, and no project
 * description, outcome or testimonial is rewritten here.
 */
export const instant = false;

const label = "font-mono text-[10px] tracking-[0.18em] text-d-muted uppercase";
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
  const testimonial =
    testimonialsForProject(await getPublishedTestimonials(), project.slug)[0] ?? null;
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
  const eyebrow = [project.category, project.completionYear === null ? null : String(project.completionYear)]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <section className="mx-auto w-full max-w-[1280px] px-5 pt-14 pb-10 md:px-8 md:pt-20 md:pb-14">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className={label}>{eyebrow || "Case study"}</p>
          <Link
            href="/work"
            className="border-b border-d-ink/25 pb-0.5 text-[13px] font-medium transition-colors hover:border-signal hover:text-signal"
          >
            All work <span aria-hidden>→</span>
          </Link>
        </div>

        <h1
          data-reveal=""
          className="mt-5 max-w-[20ch] text-[clamp(2.3rem,5.6vw,4.6rem)] leading-[0.94] font-medium tracking-[-0.04em] text-balance"
        >
          {project.name}
        </h1>

        {project.summary ? (
          <p className="mt-5 max-w-[54ch] text-[17px] leading-relaxed text-d-muted">
            {project.summary}
          </p>
        ) : null}

        {cover ? (
          <div data-scrub="cover" className="mt-9">
            <SoftFrame media={cover} sizes="(max-width: 1280px) 100vw, 1200px" eager playable />
          </div>
        ) : null}

        {sections.facts ? (
          <dl
            data-scrub="facts"
            className="mt-10 grid gap-x-8 gap-y-4 border-t border-d-line pt-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {rows.map(([itemLabel, value]) => (
              <div key={itemLabel}>
                <dt className={label}>{itemLabel}</dt>
                <dd className="mt-1.5 text-[15px]">{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </section>

      {sections.challenge || sections.approach || sections.solution ? (
        <section className="border-y border-d-line bg-d-wash">
          <div className="mx-auto grid w-full max-w-[1280px] gap-8 px-5 py-16 md:grid-cols-12 md:gap-6 md:px-8 md:py-20">
            <h2 className={`${label} md:col-span-3`}>The work</h2>
            <div className="flex flex-col gap-8 md:col-span-8 md:col-start-5">
              {sections.challenge ? (
                <article>
                  <h3 className="text-[13px] font-medium text-d-muted">The challenge</h3>
                  <p className="mt-2 max-w-[62ch] text-[17px] leading-[1.6]">{project.challenge}</p>
                </article>
              ) : null}
              {sections.approach ? (
                <article>
                  <h3 className="text-[13px] font-medium text-d-muted">The approach</h3>
                  <p className="mt-2 max-w-[62ch] text-[17px] leading-[1.6]">{project.approach}</p>
                </article>
              ) : null}
              {sections.solution ? (
                <article>
                  <h3 className="text-[13px] font-medium text-d-muted">The solution</h3>
                  <p className="mt-2 max-w-[62ch] text-[17px] leading-[1.6]">{project.solution}</p>
                </article>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {sections.deliverables || sections.technology ? (
        <section className="mx-auto grid w-full max-w-[1280px] gap-8 px-5 py-16 md:grid-cols-12 md:gap-6 md:px-8 md:py-20">
          <h2 className={`${label} md:col-span-3`}>Scope</h2>
          <div className="grid gap-10 md:col-span-8 md:col-start-5 sm:grid-cols-2">
            {sections.deliverables ? (
              <div>
                <h3 className="text-[13px] font-medium text-d-muted">Deliverables</h3>
                <ul className="mt-3 flex flex-col">
                  {project.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 border-b border-d-line py-2.5 text-[15px]"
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
                <h3 className="text-[13px] font-medium text-d-muted">Technology</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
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
        <section className="border-t border-d-line">
          <div className="mx-auto w-full max-w-[1280px] px-5 py-14 md:px-8 md:py-16">
            <div className="grid items-start gap-4 md:grid-cols-2">
              {gallery.map((item) => {
                /* Every capture keeps its own shape. A 2:1 desktop screen
                   cropped into 4:3 loses a third of its width; a phone screen
                   cropped into 4:3 loses the screen it is meant to show.
                   Portrait shots are capped so they do not tower over the wide
                   ones beside them. */
                const portrait = item.height > item.width;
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
          </div>
        </section>
      ) : null}

      {sections.outcomes ? (
        <section className="border-y border-d-line bg-d-wash">
          <div className="mx-auto grid w-full max-w-[1280px] gap-8 px-5 py-16 md:grid-cols-12 md:gap-6 md:px-8 md:py-20">
            <h2 className={`${label} md:col-span-3`}>Outcomes</h2>
            <div className="md:col-span-8 md:col-start-5">
              <ul className="grid gap-4 sm:grid-cols-2">
                {project.verifiedOutcomes.map((outcome) => (
                  <li
                    key={outcome}
                    className="border-t border-d-line pt-4 text-[18px] leading-snug font-medium tracking-[-0.01em]"
                  >
                    {outcome}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[13px] text-d-muted">
                Only outcomes that can be evidenced appear here.
              </p>
            </div>
          </div>
        </section>
      ) : null}

      {sections.testimonial && testimonial ? (
        <section className="mx-auto w-full max-w-[1000px] px-5 py-16 md:px-8 md:py-20">
          <blockquote className="max-w-[28ch] text-[clamp(1.5rem,3.2vw,2.4rem)] leading-[1.12] font-medium tracking-[-0.03em] text-balance">
            “{testimonial.quote}”
          </blockquote>
          <p className="mt-6 font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
            {attribution}
          </p>
        </section>
      ) : null}

      {sections.related || (sections.next && next) ? (
        <section className="border-y border-d-line bg-d-surface">
          <div className="mx-auto grid w-full max-w-[1280px] gap-8 px-5 py-16 md:grid-cols-12 md:gap-6 md:px-8 md:py-20">
            <h2 className={`${label} md:col-span-3`}>
              {sections.related ? "Related work" : "Next project"}
            </h2>
            <div className="md:col-span-8 md:col-start-5">
              {sections.related ? (
                <ul data-reveal-group="" className="border-t border-d-line">
                  {related.map((item) => (
                    <li key={item.slug} data-reveal="" className="border-b border-d-line">
                      <Link
                        href={`/work/${item.slug}`}
                        className="group flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                      >
                        <span className="text-[19px] font-medium tracking-[-0.01em] transition-colors group-hover:text-signal">
                          {item.name}
                        </span>
                        <span className={label}>
                          {[
                            item.category,
                            item.completionYear === null ? null : String(item.completionYear),
                          ]
                            .filter(Boolean)
                            .join(" · ") || "Case study"}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
              {next ? (
                <p className={sections.related ? "mt-6" : undefined}>
                  <Link
                    href={`/work/${next.slug}`}
                    className="inline-flex items-center gap-2 rounded-full bg-d-ink px-5 py-2.5 text-[12px] font-medium text-white"
                  >
                    Next project: {next.name} <span aria-hidden className={arrow}>→</span>
                  </Link>
                </p>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      <div className="pt-16 md:pt-20">
        <ContactPanel
          heading="A similar problem, in a different business?"
          body="Tell us what the business is trying to do and what is in the way. We will say whether we are the right people for it."
        />
      </div>
    </>
  );
}
