import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projectsForCategory } from "@/content/portfolio";
import { getPublishedProjects, getPublishedTestimonials } from "@/content/repository";
import { serviceCategories, serviceCategoryById } from "@/content/services";
import { testimonialsForService } from "@/content/testimonials";
import { pageMetadata } from "@/lib/metadata";

/**
 * One template, four pages. Rewritten 29 Dec 2026: the page answers four things
 * a visitor needs — what this is, the problem it solves, what they receive and
 * a project that shows it — plus one honest line on pricing and one call to
 * action. The process, audience, "what you receive" and pricing sections were
 * removed because they repeated the homepage and the FAQ.
 */
export function generateStaticParams() {
  return serviceCategories.map((category) => ({ slug: category.id }));
}

/**
 * The slug decides which of the four pages this is, so the URL data is read
 * before anything renders. `instant = false` tells Next 16 that this segment
 * blocks per navigation instead of sharing one app shell across four URLs
 * (node_modules/next/dist/docs/messages/instant-shell-url-data.md).
 */
export const instant = false;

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
  const others = serviceCategories.filter((item) => item.id !== category.id);
  const attribution = testimonial
    ? [testimonial.authorName, testimonial.authorRole, testimonial.organisation]
        .filter(Boolean)
        .join(" · ")
    : "";

  return (
    <>
      <section className="mx-auto w-full max-w-[1280px] px-5 pt-14 pb-14 md:px-8 md:pt-20 md:pb-16">
        <p className="font-mono text-[10px] tracking-[0.22em] text-d-muted uppercase">Solutions</p>
        <h1
          data-reveal=""
          className="mt-6 max-w-[16ch] text-[clamp(2.6rem,7vw,5.4rem)] leading-[0.92] font-medium tracking-[-0.045em] text-balance"
        >
          {category.name}
        </h1>

        <div className="mt-8 grid gap-8 border-t border-d-line pt-7 md:grid-cols-12 md:gap-6">
          <p className="md:col-span-6 max-w-[52ch] text-[17px] leading-relaxed md:text-[18px]">
            {category.purpose}
          </p>
          <div className="md:col-span-5 md:col-start-8">
            <p className="text-[14px] leading-relaxed text-d-muted">{category.pricingApproach}</p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link
                href="/start-a-project"
                className="inline-flex h-12 items-center rounded-full bg-signal px-6 text-[13px] font-medium text-white transition-colors hover:bg-signal-ink"
              >
                Start a project
              </Link>
              <Link
                href="/solutions"
                className="border-b border-d-ink/25 pb-1 text-[13px] font-medium transition-colors hover:border-signal hover:text-signal"
              >
                All solutions
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-d-line bg-d-wash">
        <div className="mx-auto grid w-full max-w-[1280px] gap-6 px-5 py-16 md:grid-cols-12 md:px-8 md:py-20">
          <p className="font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase md:col-span-2">
            The problem
          </p>
          <p className="max-w-[24ch] text-[clamp(1.7rem,3.6vw,2.8rem)] leading-[1.06] font-medium tracking-[-0.03em] text-balance md:col-span-9 md:col-start-4">
            {category.problem}
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-20">
        <div className="grid gap-10 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-4">
            <h2 className="text-[clamp(1.7rem,3.2vw,2.4rem)] leading-[1.02] font-medium tracking-[-0.03em]">
              What you get
            </h2>
            <p className="mt-3 max-w-[34ch] text-[14px] leading-relaxed text-d-muted">
              What this kind of work includes. The exact scope is agreed before anything starts.
            </p>
          </div>
          <ul className="border-t border-d-line md:col-span-7 md:col-start-6">
            {category.services.map((service) => (
              <li
                key={service}
                className="flex items-baseline gap-4 border-b border-d-line py-4 text-[16px]"
              >
                <span aria-hidden className="block size-1.5 shrink-0 translate-y-[-2px] rounded-full bg-signal" />
                {service}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {projects.length > 0 ? (
        <section className="border-y border-d-line bg-d-wash">
          <div className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-[clamp(1.7rem,3.2vw,2.4rem)] leading-[1.02] font-medium tracking-[-0.03em]">
                A project in this category
              </h2>
              <Link
                href="/work"
                className="border-b border-d-ink/25 pb-1 text-[13px] font-medium transition-colors hover:border-signal hover:text-signal"
              >
                All work
              </Link>
            </div>

            <ul data-reveal-group="" className="mt-8 border-t border-d-line">
              {projects.map((project) => (
                <li key={project.slug} data-reveal="" className="border-b border-d-line">
                  <Link
                    href={`/work/${project.slug}`}
                    className="group flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                  >
                    <span className="text-[19px] font-medium tracking-[-0.01em] transition-colors group-hover:text-signal">
                      {project.name}
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
                      {[
                        project.industry,
                        project.completionYear === null ? null : String(project.completionYear),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {testimonial ? (
        <section className="mx-auto w-full max-w-[900px] px-5 py-16 md:px-8 md:py-20">
          <blockquote className="text-[clamp(1.4rem,2.8vw,2.1rem)] leading-[1.2] font-medium tracking-[-0.02em] text-balance">
            “{testimonial.quote}”
          </blockquote>
          <p className="mt-6 font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
            {attribution}
          </p>
        </section>
      ) : null}

      <section className="mx-auto w-full max-w-[1280px] px-5 pb-16 md:px-8 md:pb-24">
        <div className="rounded-[28px] bg-d-ink px-6 py-12 text-white md:rounded-[32px] md:px-12 md:py-14">
          <h2 className="max-w-[20ch] text-[clamp(1.9rem,4.2vw,3.2rem)] leading-[0.98] font-medium tracking-[-0.035em] text-balance">
            Tell us the problem. We will tell you if this is the answer.
          </h2>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              href="/start-a-project"
              className="inline-flex h-12 items-center rounded-full bg-signal px-6 text-[13px] font-medium text-white transition-colors hover:bg-signal-ink"
            >
              Start a project
            </Link>
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              {others.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/solutions/${item.id}`}
                    className="text-[12px] text-white/70 underline underline-offset-4 hover:text-white"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
