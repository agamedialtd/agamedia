import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projectsForCategory } from "@/content/portfolio";
import { getPublishedProjects, getPublishedTestimonials } from "@/content/repository";
import { serviceCategories, serviceCategoryById } from "@/content/services";
import { testimonialsForService } from "@/content/testimonials";
import { pageMetadata } from "@/lib/metadata";

/**
 * One template, four pages (blueprint section 5, direction D since Stage 18C).
 * Each page answers the nine questions: problem, audience, deliverables,
 * process, what is received, related projects, related testimonial, pricing
 * approach and CTA. No figure is published (D4). The four slugs are prerendered;
 * anything else is a 404.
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

const kicker = "font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase";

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
  const attribution = testimonial
    ? [testimonial.authorName, testimonial.authorRole, testimonial.organisation]
        .filter(Boolean)
        .join(" · ")
    : "";

  return (
    <>
      <section className="mx-auto w-full max-w-[1280px] px-5 pt-24 pb-14 md:px-8 md:pt-28 md:pb-20">
        <p className={`text-center ${kicker}`}>Solutions</p>
        <h1
          data-reveal=""
          className="mx-auto mt-5 max-w-[20ch] text-center text-d-display text-balance"
        >
          {category.name}
        </h1>
        <p className="mx-auto mt-6 max-w-[52ch] text-center text-[15px] leading-relaxed text-d-muted">
          {category.purpose}
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/start-a-project"
            className="rounded-full bg-signal px-5 py-2.5 text-[12px] font-medium text-white"
          >
            Start a project
          </Link>
          <Link href="/solutions" className="border-b border-d-ink/30 pb-1 text-[13px] font-medium">
            All solutions
          </Link>
        </div>
      </section>

      <section className="border-y border-d-line bg-d-wash">
        <div className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
          <p className={`text-center ${kicker}`}>The problem</p>
          <p className="mx-auto mt-8 max-w-[24ch] text-center text-[clamp(1.6rem,3.4vw,2.6rem)] leading-[1.08] font-medium tracking-[-0.025em] text-balance">
            {category.problem}
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
        <p className={`text-center ${kicker}`}>Who it is for</p>
        <div className="mx-auto mt-10 grid max-w-[1000px] gap-8 md:grid-cols-2">
          <ul className="flex flex-col">
            {category.audience.map((item) => (
              <li key={item} className="border-t border-d-line py-4 text-[16px] leading-relaxed">
                {item}
              </li>
            ))}
          </ul>
          <div className="rounded-2xl border border-d-line bg-white p-6 md:p-8">
            <h2 className="font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
              What AGA delivers
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {category.services.map((service) => (
                <li
                  key={service}
                  className="rounded-full border border-d-line bg-d-wash px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-d-muted uppercase"
                >
                  {service}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="border-y border-d-line bg-d-wash">
        <div className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
          <p className={`text-center ${kicker}`}>How it works</p>
          <ol className="mx-auto mt-10 grid max-w-[1000px] gap-8 md:grid-cols-2">
            {category.process.map((step, index) => (
              <li key={step} data-reveal="" className="border-t border-d-line pt-6">
                <p className="font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
                  Step {String(index + 1).padStart(2, "0")}
                </p>
                <p className="mt-3 max-w-[42ch] text-[15px] leading-relaxed">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
        <p className={`text-center ${kicker}`}>What you receive</p>
        <ul className="mx-auto mt-10 grid max-w-[1000px] gap-4 md:grid-cols-3">
          {category.receives.map((item) => (
            <li
              key={item}
              className="rounded-2xl border border-d-line bg-white p-6 text-[15px] leading-relaxed"
            >
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-d-line bg-d-wash">
        <div className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
          <p className={`text-center ${kicker}`}>Relevant projects</p>
          {projects.length > 0 ? (
            <ul data-reveal-group="" className="mx-auto mt-10 flex max-w-[1000px] flex-col gap-3">
              {projects.map((project) => (
                <li key={project.slug} data-reveal="">
                  <Link
                    href={`/work/${project.slug}`}
                    className="group flex flex-col gap-2 rounded-2xl border border-d-line bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                  >
                    <span className="min-w-0 text-[17px] leading-snug font-medium tracking-[-0.01em]">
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
                    <span
                      aria-hidden
                      className="text-[13px] text-d-muted transition-transform duration-150 ease-brand group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                    >
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mx-auto mt-8 max-w-[52ch] text-center text-[14px] leading-relaxed text-d-muted">
              No published case study in this category yet. A project appears here once its
              write-up, imagery and framing are confirmed, not when the category needs filling.
            </p>
          )}
          <p className="mt-10 text-center">
            <Link href="/work" className="border-b border-d-ink/30 pb-1 text-[13px] font-medium">
              All work <span aria-hidden>→</span>
            </Link>
          </p>
        </div>
      </section>

      {testimonial ? (
        <section className="mx-auto w-full max-w-[900px] px-5 py-16 text-center md:px-8 md:py-24">
          <p className={kicker}>In their words</p>
          <blockquote className="mt-6 text-[clamp(1.4rem,2.6vw,2rem)] leading-[1.25] font-medium tracking-[-0.02em] text-balance">
            “{testimonial.quote}”
          </blockquote>
          <p className="mt-6 font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
            {attribution}
          </p>
        </section>
      ) : null}

      <section className="border-y border-d-line bg-d-wash">
        <div className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
          <p className={`text-center ${kicker}`}>Pricing approach</p>
          <p className="mx-auto mt-8 max-w-[52ch] text-center text-[16px] leading-relaxed">
            {category.pricingApproach}
          </p>
          <p className="mx-auto mt-5 max-w-[46ch] text-center text-[13px] leading-relaxed text-d-muted">
            No figure is published before discovery. The scope is agreed first, then priced.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
        <div className="rounded-[32px] bg-signal px-6 py-14 text-center text-white md:px-10 md:py-20">
          <h2 className="mx-auto max-w-[22ch] text-[clamp(2rem,4.4vw,3.4rem)] leading-[1.02] font-medium tracking-[-0.03em] text-balance">
            Start with the problem, not the service.
          </h2>
          <p className="mx-auto mt-5 max-w-[48ch] text-[15px] leading-relaxed text-white/85">
            Tell us what the business is trying to do and what is currently in the way. The
            category can wait until the answer is clear.
          </p>
          <Link
            href="/start-a-project"
            className="mt-8 inline-flex rounded-full bg-white px-6 py-3 text-[13px] font-medium text-d-ink"
          >
            Start a project <span aria-hidden className="ml-1">→</span>
          </Link>
          <ul className="mx-auto mt-10 flex max-w-[720px] flex-wrap justify-center gap-x-6 gap-y-2 border-t border-white/25 pt-6">
            {otherCategories.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/solutions/${item.id}`}
                  className="text-[12px] text-white/80 underline underline-offset-4 hover:text-white"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
