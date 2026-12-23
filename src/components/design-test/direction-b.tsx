import Link from "next/link";
import { testContent } from "./content";

/**
 * Direction B — dark cinematic studio. Near-black canvas, warm light, large
 * media frames, quiet type. This direction depends on real project imagery:
 * the frames below are labelled placeholders.
 */

const scene = {
  background:
    "radial-gradient(120% 90% at 18% 8%, rgba(216,178,106,0.30), transparent 55%), radial-gradient(80% 70% at 85% 100%, rgba(120,140,255,0.14), transparent 60%), linear-gradient(180deg, #101113 0%, #070809 100%)",
};

const grid = {
  backgroundImage:
    "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
  backgroundSize: "64px 64px",
};

export function DirectionB() {
  return (
    <div className="min-h-screen bg-[#08090a] text-[#f4f1ea]">
      <header className="mx-auto flex w-full max-w-[1280px] items-center justify-between gap-6 px-6 py-6 md:px-10">
        <p className="text-[18px] tracking-[-0.02em]">
          AGA <span className="ml-1.5 font-mono text-[10px] tracking-[0.18em] text-white/45 uppercase">Media</span>
        </p>
        <nav aria-label="Primary" className="hidden items-center gap-7 font-mono text-[10px] tracking-[0.18em] text-white/45 uppercase sm:flex">
          <span>Work</span>
          <span>Solutions</span>
          <span>About</span>
        </nav>
        <span className="rounded-full border border-white/20 px-4 py-2 text-[12px] text-white/80">
          Start a project
        </span>
      </header>

      <section className="mx-auto w-full max-w-[1280px] px-6 pt-16 pb-10 md:px-10 lg:pt-24">
        <p className="flex items-center gap-3 font-mono text-[10px] tracking-[0.2em] text-white/45 uppercase">
          <span aria-hidden className="size-1.5 rounded-full bg-[#d8b26a]" />
          {testContent.kicker}
        </p>
        <h1 className="mt-7 max-w-[14ch] text-[clamp(2.8rem,6.6vw,6.2rem)] leading-[0.95] font-light tracking-[-0.035em] text-balance">
          Better digital infrastructure. Greater room to grow.
        </h1>
        <div className="mt-7 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <p className="max-w-[48ch] text-[16px] leading-relaxed text-white/55">{testContent.intro}</p>
          <div className="flex items-center gap-6">
            <span className="rounded-full bg-[#f4f1ea] px-5 py-3 text-[13px] font-medium text-[#08090a]">
              {testContent.primaryCta}
            </span>
            <Link href="#work" className="border-b border-white/30 pb-1 text-[13px] text-white/80">
              {testContent.secondaryCta} <span aria-hidden>→</span>
            </Link>
          </div>
        </div>

        <div className="mt-14 overflow-hidden rounded-sm border border-white/10">
          <div className="relative aspect-[16/8]" style={scene}>
            <div className="absolute inset-0 opacity-60" style={grid} />
            <div className="absolute inset-x-0 top-0 h-px bg-white/20" />
            <p className="absolute bottom-5 left-6 font-mono text-[10px] tracking-[0.16em] text-white/35 uppercase">
              Image placeholder — real project imagery required
            </p>
          </div>
        </div>
      </section>

      <section id="work" className="mx-auto w-full max-w-[1280px] px-6 pt-10 pb-24 md:px-10">
        <div className="flex items-end justify-between gap-6 border-t border-white/15 pt-5">
          <p className="font-mono text-[10px] tracking-[0.2em] text-white/45 uppercase">{testContent.workLabel}</p>
          <p className="font-mono text-[10px] tracking-[0.2em] text-white/45 uppercase">All work →</p>
        </div>

        <ul className="mt-8 grid gap-6 md:grid-cols-2">
          {testContent.projects.map((project) => (
            <li key={project.name}>
              <Link href="#work" className="group block">
                <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-white/10">
                  <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03]" style={scene} />
                  <div className="absolute inset-0 opacity-40" style={grid} />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5">
                    <p className="font-mono text-[10px] tracking-[0.16em] text-white/50 uppercase">
                      {project.meta.join(" · ")}
                    </p>
                    <h2 className="mt-2 text-[22px] leading-tight font-light">{project.name}</h2>
                  </div>
                </div>
                <p className="mt-4 max-w-[46ch] text-[14px] leading-relaxed text-white/55">{project.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <footer className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-3 px-6 py-10 md:flex-row md:items-center md:justify-between md:px-10">
          <p className="text-[16px] tracking-[-0.02em]">
            AGA <span className="ml-1.5 font-mono text-[10px] tracking-[0.18em] text-white/45 uppercase">Media</span>
          </p>
          <p className="text-[13px] text-white/45">Better digital infrastructure. Greater room to grow.</p>
        </div>
      </footer>
    </div>
  );
}
