import Link from "next/link";
import { testContent } from "./content";

/**
 * Direction A — bold editorial / technical. Hard grid, oversized display type,
 * mono chapter labels, one blue signal. Same family as the current site, taken
 * far enough to stop reading as a wireframe.
 */

function Diagram() {
  return (
    <svg viewBox="0 0 320 320" aria-hidden className="w-full max-w-[320px]">
      <g stroke="#0b0b0c" strokeOpacity="0.3" fill="none">
        <rect x="1" y="1" width="318" height="318" />
      </g>
      <g stroke="#0b0b0c" strokeOpacity="0.1" fill="none">
        <path d="M1 80h318M1 160h318M1 240h318M80 1v318M160 1v318M240 1v318" />
      </g>
      <path d="M60 250 160 70l60 120 40 60" stroke="#1d2bff" strokeWidth="2" fill="none" />
      <circle cx="160" cy="70" r="5" fill="#1d2bff" />
      <circle cx="160" cy="190" r="6" fill="#1d2bff" />
      <g fill="#0b0b0c">
        <circle cx="60" cy="250" r="3" />
        <circle cx="220" cy="190" r="3" />
        <circle cx="260" cy="250" r="3" />
      </g>
    </svg>
  );
}

export function DirectionA() {
  return (
    <div className="min-h-screen bg-[#f4f3ef] text-[#0b0b0c]">
      <header className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-6 border-b border-black/10 px-6 py-5 md:px-10">
        <p className="text-[22px] font-semibold tracking-[-0.03em]">
          AGA <span className="ml-1 font-mono text-[10px] font-normal tracking-[0.16em] text-[#5e6066] uppercase">Media</span>
        </p>
        <nav aria-label="Primary" className="hidden items-center gap-6 font-mono text-[10px] tracking-[0.16em] text-[#5e6066] uppercase sm:flex">
          <span>Work</span>
          <span>Solutions</span>
          <span>About</span>
        </nav>
        <span className="rounded-sm bg-[#0b0b0c] px-4 py-2.5 text-[12px] font-medium text-[#f4f3ef]">
          Start a project
        </span>
      </header>

      <section className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-x-10 gap-y-12 px-6 pt-14 pb-16 md:px-10 lg:grid-cols-12 lg:pt-24 lg:pb-24">
        <div className="lg:col-span-8">
          <p className="font-mono text-[10px] tracking-[0.18em] text-[#5e6066] uppercase">
            01 — {testContent.kicker}
          </p>
          <h1 className="mt-8 max-w-[11ch] text-[clamp(2.9rem,7vw,6.8rem)] leading-[0.9] font-medium tracking-[-0.045em] text-balance">
            Better digital infrastructure. Greater room to grow.
          </h1>
          <p className="mt-8 max-w-[46ch] text-[17px] leading-relaxed text-[#5e6066]">
            {testContent.intro}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <span className="rounded-sm bg-[#0b0b0c] px-5 py-3 text-[13px] font-medium text-[#f4f3ef]">
              {testContent.primaryCta}
            </span>
            <Link href="#work" className="border-b border-black/30 pb-1 text-[13px] font-medium">
              {testContent.secondaryCta} <span aria-hidden>→</span>
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-8 lg:col-span-4 lg:border-l lg:border-black/10 lg:pl-10">
          <Diagram />
          <div>
            <div className="h-px w-full bg-black/20" />
            <p className="mt-4 font-mono text-[10px] leading-relaxed tracking-[0.14em] text-[#5e6066] uppercase">
              Brand and websites · Digital products · Business systems
            </p>
          </div>
        </div>
      </section>

      <section id="work" className="mx-auto w-full max-w-[1440px] px-6 pb-24 md:px-10">
        <div className="flex items-end justify-between gap-6 border-t border-black/15 pt-5">
          <p className="font-mono text-[10px] tracking-[0.18em] text-[#5e6066] uppercase">02 — Selected work</p>
          <p className="font-mono text-[10px] tracking-[0.18em] text-[#5e6066] uppercase">All work →</p>
        </div>

        <ul>
          {testContent.projects.map((project, index) => (
            <li key={project.name} className="border-b border-black/15">
              <Link href="#work" className="group grid grid-cols-12 items-baseline gap-x-6 gap-y-3 py-8">
                <span className="col-span-1 font-mono text-[10px] text-[#5e6066]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h2 className="col-span-11 text-[clamp(1.5rem,2.6vw,2.4rem)] leading-tight font-medium tracking-[-0.02em] lg:col-span-4">
                  {project.name}
                </h2>
                <p className="col-span-12 max-w-[38ch] text-[14px] leading-relaxed text-[#5e6066] lg:col-span-4">
                  {project.summary}
                </p>
                <p className="col-span-11 font-mono text-[10px] tracking-[0.14em] text-[#5e6066] uppercase lg:col-span-2">
                  {project.meta.join(" · ")}
                </p>
                <span
                  aria-hidden
                  className="col-span-1 justify-self-end text-[18px] transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <footer className="bg-[#0b0b0c] text-[#f4f3ef]">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-6 py-10 md:flex-row md:items-center md:justify-between md:px-10">
          <p className="text-[18px] font-semibold tracking-[-0.02em]">
            AGA <span className="ml-1 font-mono text-[10px] font-normal tracking-[0.16em] text-white/50 uppercase">Media</span>
          </p>
          <p className="max-w-[42ch] text-[13px] text-white/60">
            Better digital infrastructure. Greater room to grow.
          </p>
        </div>
      </footer>
    </div>
  );
}
