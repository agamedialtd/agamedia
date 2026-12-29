import Link from "next/link";
import { ProjectDeck, type DeckSlide } from "@/components/home-d/project-deck";
import { getPublishedProjects } from "@/content/repository";

/**
 * The work band (29 Dec 2026). Dark, so the deck is the brightest thing on the
 * page and the client's own screens carry the section. The five projects, their
 * order and their media come from the repository; nothing is renamed, rewritten
 * or replaced, and a project without published media still appears (the deck
 * prints its name instead of an invented frame).
 */
export async function HomeShowcase() {
  const projects = await getPublishedProjects();
  if (projects.length === 0) return null;

  const slides: DeckSlide[] = projects.map((project) => ({
    slug: project.slug,
    name: project.name,
    category: project.category,
    year: project.completionYear,
    cover: project.media[0] ?? null,
  }));

  return (
    <section className="bg-d-ink text-white">
      <div className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-20">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-white/65 uppercase">
              Selected work
            </p>
            <h2
              data-reveal=""
              className="mt-4 max-w-[20ch] text-[clamp(2.1rem,4.8vw,3.8rem)] leading-[0.96] font-medium tracking-[-0.04em] text-balance"
            >
              Five <span className="text-signal-light">projects</span>, built for{" "}
              <span className="text-signal-light">real businesses</span>.
            </h2>
          </div>
          <p className="max-w-[36ch] text-[14px] leading-relaxed text-white/60">
            Move through the deck, or open any project for the problem, the build and the result.
          </p>
        </div>

        <div data-reveal="wipe" className="mt-10 md:mt-12">
          <ProjectDeck slides={slides} />
        </div>

        <p className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/15 pt-6">
          <Link
            href="/work"
            className="inline-flex items-center gap-2 text-[13px] font-medium text-white transition-colors hover:text-white/70"
          >
            View all five case studies <span aria-hidden>→</span>
          </Link>
          <span className="font-mono text-[10px] tracking-[0.16em] text-white/60 uppercase">
            {projects.length} completed projects
          </span>
        </p>
      </div>
    </section>
  );
}
