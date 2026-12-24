import Link from "next/link";
import { projectHref, projects } from "@/content/projects";
import { site } from "@/lib/site";

/**
 * Direction D hero: one centred statement, two chip nouns, two buttons, then the
 * radial deck of the five completed projects. Content is visible without
 * JavaScript (D111); the deck is a static composition, not a scroll gate.
 */

const positions = [
  { x: -430, y: 70, rotate: -30 },
  { x: -225, y: -30, rotate: -15 },
  { x: 0, y: -80, rotate: 0 },
  { x: 225, y: -30, rotate: 15 },
  { x: 430, y: 70, rotate: 30 },
];

function DeckCard({ name, index }: { name: string; index: number }) {
  const tone = index === 2 ? "bg-d-ink text-white" : index % 2 === 0 ? "bg-[#e4e2dd] text-d-ink" : "bg-white text-d-ink";

  return (
    <div
      className={`h-[210px] w-[320px] overflow-hidden rounded-2xl border border-black/10 shadow-[0_18px_40px_rgba(15,15,20,0.14)] ${tone}`}
    >
      <div className="flex h-6 items-center gap-1.5 border-b border-current/10 px-3">
        <span className="size-1.5 rounded-full bg-current opacity-30" />
        <span className="size-1.5 rounded-full bg-current opacity-30" />
        <span className="size-1.5 rounded-full bg-current opacity-30" />
      </div>
      <div className="flex h-[calc(100%-1.5rem)] flex-col justify-between p-3">
        <div className="flex flex-1 flex-col gap-2">
          <div className="h-2.5 w-1/3 rounded-full bg-current opacity-25" />
          <div className="h-2.5 w-2/3 rounded-full bg-current opacity-15" />
          <div className="mt-2 h-14 rounded-md bg-current opacity-10" />
          <div className="flex gap-2">
            <div className="h-8 flex-1 rounded-md bg-current opacity-10" />
            <div className="h-8 flex-1 rounded-md bg-current opacity-10" />
          </div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="truncate font-mono text-[9px] tracking-[0.14em] uppercase opacity-70">{name}</span>
          <span aria-hidden className="flex size-5 shrink-0 items-center justify-center rounded-full bg-signal text-[10px] text-white">
            ↗
          </span>
        </div>
      </div>
    </div>
  );
}

export function HomeHero() {
  const [first, second] = site.tagline.split(". ");

  return (
    <>
      <section data-reveal="" className="mx-auto w-full max-w-[1280px] px-5 pt-24 text-center md:px-8 md:pt-28">
        <h1 className="mx-auto max-w-[15ch] text-d-display text-balance">
          {first}.
          <span aria-hidden className="mx-2 inline-block text-signal">✳</span>
          {second}
        </h1>
        <p className="mx-auto mt-6 flex max-w-[54ch] flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[15px] leading-relaxed text-d-muted">
          AGA Media helps businesses build the
          <span className="rounded-[4px] border border-d-line px-1.5 py-0.5 font-mono text-[11px] text-d-ink">
            experiences
          </span>
          and
          <span className="rounded-[4px] border border-d-line px-1.5 py-0.5 font-mono text-[11px] text-d-ink">
            systems
          </span>
          they need to compete, operate and grow.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/start-a-project" className="rounded-full bg-signal px-6 py-3 text-[13px] font-medium text-white transition-colors hover:bg-signal-ink">
            Start a project
          </Link>
          <Link href="/work" className="rounded-full border border-d-line bg-white px-6 py-3 text-[13px] font-medium transition-colors hover:border-signal hover:text-signal">
            Explore our work <span aria-hidden>→</span>
          </Link>
        </div>
      </section>

      <div className="relative mx-auto mt-6 h-[440px] w-full max-w-[1200px] overflow-hidden md:h-[520px]">
        <div aria-hidden className="absolute top-[200px] left-1/2 size-[560px] -translate-x-1/2 rounded-full border border-dashed border-d-line" />
        <div aria-hidden className="absolute top-[290px] left-1/2 size-[300px] -translate-x-1/2 rounded-full border border-dashed border-d-line" />
        {projects.map((project, index) => (
          <Link
            key={project.slug}
            href={projectHref(project)}
            className={
              (index === 2
                ? "absolute top-[180px] left-1/2 block"
                : "absolute top-[180px] left-1/2 hidden md:block") +
              " transition-transform duration-200 ease-brand hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            }
            style={{
              transform: `translate(calc(-50% + ${positions[index].x}px), ${positions[index].y}px) rotate(${positions[index].rotate}deg)`,
            }}
          >
            <DeckCard name={project.name} index={index} />
          </Link>
        ))}
      </div>

      <p className="mx-auto mb-12 w-full max-w-[1200px] px-5 text-right font-mono text-[10px] tracking-[0.16em] text-signal uppercase md:px-8">
        <span aria-hidden>↳ </span>Five completed projects
      </p>
    </>
  );
}
