import Link from "next/link";
import { testContent } from "./content";

/**
 * Direction C — warm paper / crafted. A serif display face, a visible editorial
 * grid, catalogue-style project entries and one terracotta accent. Works
 * without photography because the type carries the page.
 */

const serif = { fontFamily: "var(--font-newsreader)" };

export function DirectionC() {
  return (
    <div className="min-h-screen bg-[#f1eadc] text-[#1b1712]">
      <header className="mx-auto w-full max-w-[1240px] px-6 pt-8 md:px-10">
        <div className="flex items-baseline justify-between gap-6 border-b border-[#1b1712]/25 pb-5">
          <p className="text-[24px] leading-none tracking-[-0.02em]" style={serif}>
            AGA <span className="italic">Media</span>
          </p>
          <p className="hidden font-mono text-[10px] tracking-[0.18em] text-[#7c7264] uppercase sm:block">
            Business technology studio
          </p>
          <p className="font-mono text-[10px] tracking-[0.18em] text-[#7c7264] uppercase">Start a project →</p>
        </div>
        <nav aria-label="Primary" className="flex flex-wrap items-center gap-x-5 gap-y-2 py-4 font-mono text-[10px] tracking-[0.16em] text-[#7c7264] uppercase">
          <span className="text-[#1b1712]">Work</span>
          <span>Solutions</span>
          <span>Approach</span>
          <span>About</span>
          <span>Insights</span>
        </nav>
      </header>

      <section className="mx-auto grid w-full max-w-[1240px] grid-cols-1 gap-x-12 gap-y-12 px-6 pt-10 pb-20 md:px-10 lg:grid-cols-12 lg:pt-16">
        <div className="lg:col-span-7">
          <p className="flex items-center gap-3 font-mono text-[10px] tracking-[0.2em] text-[#a9502c] uppercase">
            <span aria-hidden className="inline-block h-px w-8 bg-[#a9502c]" />
            {testContent.kicker}
          </p>
          <h1
            className="mt-7 text-[clamp(2.9rem,6.2vw,5.6rem)] leading-[1.02] font-light tracking-[-0.02em] text-balance"
            style={serif}
          >
            Better digital infrastructure. Greater <span className="italic">room</span> to grow.
          </h1>
          <p className="mt-8 max-w-[48ch] text-[17px] leading-[1.7] text-[#5f574c]">{testContent.intro}</p>
          <div className="mt-9 flex flex-wrap items-center gap-6">
            <span className="bg-[#1b1712] px-5 py-3 text-[13px] font-medium text-[#f1eadc]">
              {testContent.primaryCta}
            </span>
            <Link href="#work" className="border-b border-[#1b1712]/40 pb-1 text-[13px] font-medium">
              {testContent.secondaryCta} <span aria-hidden>→</span>
            </Link>
          </div>
        </div>

        <aside className="lg:col-span-4 lg:col-start-9">
          <div className="border-t border-[#1b1712]/25 pt-4">
            <p className="font-mono text-[10px] tracking-[0.18em] text-[#7c7264] uppercase">What we do</p>
            <ul className="mt-4 flex flex-col gap-2 text-[14px] leading-relaxed">
              <li className="flex justify-between gap-4 border-b border-[#1b1712]/10 pb-2">
                <span>Brand and websites</span>
                <span className="font-mono text-[10px] text-[#7c7264]">01</span>
              </li>
              <li className="flex justify-between gap-4 border-b border-[#1b1712]/10 pb-2">
                <span>Digital products</span>
                <span className="font-mono text-[10px] text-[#7c7264]">02</span>
              </li>
              <li className="flex justify-between gap-4 border-b border-[#1b1712]/10 pb-2">
                <span>Business systems</span>
                <span className="font-mono text-[10px] text-[#7c7264]">03</span>
              </li>
            </ul>
            <div className="mt-8 flex items-center gap-4">
              <span
                aria-hidden
                className="flex size-14 items-center justify-center bg-[#a9502c] text-[22px] text-[#f1eadc]"
                style={serif}
              >
                A
              </span>
              <p className="max-w-[18ch] font-mono text-[10px] leading-relaxed tracking-[0.12em] text-[#7c7264] uppercase">
                The problem first, the technology second.
              </p>
            </div>
          </div>
        </aside>
      </section>

      <section id="work" className="mx-auto w-full max-w-[1240px] px-6 pb-24 md:px-10">
        <div className="flex items-end justify-between gap-6 border-t border-[#1b1712]/25 pt-5">
          <h2 className="text-[28px] leading-none font-light" style={serif}>
            Selected work
          </h2>
          <p className="font-mono text-[10px] tracking-[0.18em] text-[#7c7264] uppercase">All work →</p>
        </div>

        <ul className="mt-6">
          {testContent.projects.map((project, index) => (
            <li key={project.name} className="border-b border-[#1b1712]/15">
              <Link href="#work" className="group grid grid-cols-12 items-baseline gap-x-6 gap-y-2 py-7">
                <span className="col-span-1 font-mono text-[10px] tracking-[0.14em] text-[#7c7264]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3
                  className="col-span-11 text-[clamp(1.6rem,2.8vw,2.4rem)] leading-tight font-light lg:col-span-5"
                  style={serif}
                >
                  {project.name}
                </h3>
                <p className="col-span-12 max-w-[42ch] text-[14px] leading-relaxed text-[#5f574c] lg:col-span-4">
                  {project.summary}
                </p>
                <p className="col-span-10 font-mono text-[10px] tracking-[0.14em] text-[#7c7264] uppercase lg:col-span-1">
                  {project.meta[1]}
                </p>
                <span
                  aria-hidden
                  className="col-span-2 justify-self-end text-[18px] transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <footer className="border-t border-[#1b1712]/25">
        <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-3 px-6 py-10 md:flex-row md:items-center md:justify-between md:px-10">
          <p className="text-[18px]" style={serif}>
            AGA <span className="italic">Media</span>
          </p>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#7c7264] uppercase">
            Better digital infrastructure. Greater room to grow.
          </p>
        </div>
      </footer>
    </div>
  );
}
