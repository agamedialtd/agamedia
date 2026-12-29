import Image from "next/image";
import Link from "next/link";
import { AutoVideo } from "@/components/media/auto-video";
import { MagneticArrow } from "@/components/ui/magnetic-arrow";
import { getPublishedProjects } from "@/content/repository";
import type { PublishedProject } from "@/content/visibility";
import { site } from "@/lib/site";

/**
 * Direction D hero: one centred statement, two chip nouns, two buttons, then the
 * radial deck of the completed projects. Content is visible without JavaScript
 * (D111); the deck is a static composition, not a scroll gate.
 *
 * A deck card carries the project's own cover: a video cover plays muted and
 * looping in place, a still cover renders as an image (D112, D114). A project
 * with no published media keeps the typographic card rather than an empty shell.
 */

const positions = [
  { x: -430, y: 70, rotate: -30 },
  { x: -225, y: -30, rotate: -15 },
  { x: 0, y: -80, rotate: 0 },
  { x: 225, y: -30, rotate: 15 },
  { x: 430, y: 70, rotate: 30 },
];

function DeckCard({ project }: { project: PublishedProject }) {
  const cover = project.media[0] ?? null;
  const isVideo = cover?.mediaType === "video";

  return (
    <div
      className={`relative h-[210px] w-[320px] overflow-hidden rounded-2xl border border-black/10 shadow-[0_18px_40px_rgba(15,15,20,0.14)] ${cover ? "bg-d-ink" : "bg-[#e4e2dd]"}`}
    >
      {cover ? (
        isVideo ? (
          <AutoVideo media={cover} sizes="320px" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <Image
            src={cover.filePath}
            alt={cover.altText}
            width={cover.width}
            height={cover.height}
            sizes="320px"
            className="absolute inset-0 h-full w-full object-cover"
          />
        )
      ) : (
        <div className="flex h-[calc(100%-1.5rem)] flex-col justify-between p-3 pt-9">
          <div className="flex flex-1 flex-col gap-2">
            <div className="h-2.5 w-1/3 rounded-full bg-d-ink/25" />
            <div className="h-2.5 w-2/3 rounded-full bg-d-ink/15" />
            <div className="mt-2 h-14 rounded-md bg-d-ink/10" />
            <div className="flex gap-2">
              <div className="h-8 flex-1 rounded-md bg-d-ink/10" />
              <div className="h-8 flex-1 rounded-md bg-d-ink/10" />
            </div>
          </div>
        </div>
      )}

      {isVideo ? (
        <span className="absolute top-3 right-3 rounded-full bg-d-ink/85 px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] text-white uppercase">
          Video
        </span>
      ) : null}

      <div
        className={`absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 px-3 py-2.5 ${
          cover
            ? "bg-[linear-gradient(to_top,rgba(0,0,0,0.88)_0%,rgba(0,0,0,0.5)_60%,rgba(0,0,0,0)_100%)]"
            : ""
        }`}
      >
        <span
          className={`truncate font-mono text-[9px] tracking-[0.14em] uppercase ${cover ? "text-white/85" : "text-d-ink/70"}`}
        >
          {project.name}
        </span>
        <span
          aria-hidden
          className="flex size-5 shrink-0 items-center justify-center rounded-full bg-signal text-[10px] text-white"
        >
          ↗
        </span>
      </div>
    </div>
  );
}

export async function HomeHero() {
  const [first, second] = site.tagline.split(". ");
  const projects = (await getPublishedProjects()).slice(0, positions.length);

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
            Explore our work <MagneticArrow />
          </Link>
        </div>
      </section>

      <div className="relative mx-auto mt-6 h-[440px] w-full max-w-[1200px] overflow-hidden md:h-[520px]">
        <div aria-hidden className="absolute top-[200px] left-1/2 size-[560px] -translate-x-1/2 rounded-full border border-dashed border-d-line" />
        <div aria-hidden className="absolute top-[290px] left-1/2 size-[300px] -translate-x-1/2 rounded-full border border-dashed border-d-line" />
        {projects.map((project, index) => {
          const slot = positions[index] ?? positions[2];
          return (
            <Link
              key={project.slug}
              href={`/work/${project.slug}`}
              className={
                (index === 2
                  ? "absolute top-[180px] left-1/2 block"
                  : "absolute top-[180px] left-1/2 hidden md:block") +
                " transition-transform duration-200 ease-brand hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              }
              style={{
                transform: `translate(calc(-50% + ${slot.x}px), ${slot.y}px) rotate(${slot.rotate}deg)`,
              }}
            >
              <div
                className="deck-card"
                style={{ animationDelay: `${Math.abs(index - 2) * 70}ms` }}
              >
                <DeckCard project={project} />
              </div>
            </Link>
          );
        })}
      </div>

      <p className="mx-auto mb-12 w-full max-w-[1200px] px-5 text-right font-mono text-[10px] tracking-[0.16em] text-signal uppercase md:px-8">
        <span aria-hidden>↳ </span>
        {projects.length} completed projects
      </p>
    </>
  );
}
