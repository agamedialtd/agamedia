import { testContent } from "./content";

/**
 * Direction D — deliberately reference-led. The traits are taken from the two
 * captures in docs/design-references: Osmo's floating pill nav, giant centred
 * display, radial deck and cropped wordmark; Mobbin's soft product frame and
 * restrained sections. The accent stays AGA's blue rather than Osmo's
 * violet/green, so it is a study of the composition, not a copy of the brand.
 */

const deck = [
  { label: "NOC Voting", tone: "dark", x: -430, y: 70, rotate: -30 },
  { label: "Okoiya", tone: "light", x: -225, y: -30, rotate: -15 },
  { label: "Selected work", tone: "ink", x: 0, y: -80, rotate: 0 },
  { label: "Goshbeth", tone: "light", x: 225, y: -30, rotate: 15 },
  { label: "Lush Hairs", tone: "grey", x: 430, y: 70, rotate: 30 },
] as const;

function DeckCard({ tone, label }: { tone: (typeof deck)[number]["tone"]; label: string }) {
  const surface =
    tone === "ink"
      ? "bg-[#101114] text-white"
      : tone === "dark"
        ? "bg-[#1b1d21] text-white/80"
        : tone === "grey"
          ? "bg-[#e4e2dd] text-[#1b1712]"
          : "bg-white text-[#1b1712]";

  return (
    <div className={`h-[210px] w-[320px] overflow-hidden rounded-xl border border-black/10 shadow-[0_18px_40px_rgba(15,15,20,0.14)] ${surface}`}>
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
        <div className="flex items-center justify-between">
          <span className="font-mono text-[9px] tracking-[0.16em] uppercase opacity-70">{label}</span>
          <span aria-hidden className="flex size-5 items-center justify-center rounded-full bg-[#2337ff] text-[10px] text-white">
            ↗
          </span>
        </div>
      </div>
    </div>
  );
}

export function DirectionD() {
  return (
    <div className="min-h-screen bg-[#f3f2ef] text-[#101114]">
      <div className="px-4 pt-5">
        <nav className="mx-auto flex h-12 w-full max-w-[560px] items-center justify-between gap-3 rounded-full bg-[#101114] px-2.5 text-white">
          <span className="hidden rounded-full px-3 font-mono text-[10px] tracking-[0.16em] text-white/70 uppercase sm:block">
            Menu
          </span>
          <span className="flex items-baseline gap-1.5 pl-3 sm:pl-0">
            <span className="text-[15px] font-semibold tracking-[-0.02em]">AGA</span>
            <span className="font-mono text-[9px] tracking-[0.18em] text-white/50 uppercase">Media</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="hidden px-3 font-mono text-[10px] tracking-[0.16em] text-white/70 uppercase sm:block">
              Work
            </span>
            <span className="rounded-full bg-[#2337ff] px-3.5 py-2 text-[11px] font-medium text-white">
              Start a project
            </span>
          </span>
        </nav>
      </div>

      <section className="mx-auto w-full max-w-[1280px] px-5 pt-16 text-center md:px-8 md:pt-20">
        <h1 className="mx-auto max-w-[15ch] text-[clamp(3rem,7.2vw,6.4rem)] leading-[0.95] font-medium tracking-[-0.04em] text-balance">
          Better digital infrastructure.
          <span aria-hidden className="mx-2 inline-block text-[#2337ff]">✳</span>
          Greater room to grow.
        </h1>
        <p className="mx-auto mt-6 flex max-w-[54ch] flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[15px] leading-relaxed text-[#5d5f66]">
          AGA Media helps businesses build the
          <span className="rounded-[4px] border border-black/15 px-1.5 py-0.5 font-mono text-[11px] text-[#101114]">
            experiences
          </span>
          and
          <span className="rounded-[4px] border border-black/15 px-1.5 py-0.5 font-mono text-[11px] text-[#101114]">
            systems
          </span>
          they need to compete, operate and grow.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <span className="rounded-full bg-[#101114] px-6 py-3 text-[13px] font-medium text-white">
            {testContent.primaryCta}
          </span>
          <span className="rounded-full border border-black/15 bg-white px-6 py-3 text-[13px] font-medium">
            {testContent.secondaryCta} <span aria-hidden>→</span>
          </span>
        </div>
      </section>

      <div className="relative mx-auto mt-6 h-[460px] w-full max-w-[1200px] overflow-hidden md:h-[520px]">
        <div aria-hidden className="absolute top-[210px] left-1/2 size-[560px] -translate-x-1/2 rounded-full border border-dashed border-black/20" />
        <div aria-hidden className="absolute top-[300px] left-1/2 size-[300px] -translate-x-1/2 rounded-full border border-dashed border-black/15" />
        {deck.map((card, index) => (
          <div
            key={card.label}
            className={
              index === 2
                ? "absolute top-[190px] left-1/2"
                : "absolute top-[190px] left-1/2 hidden md:block"
            }
            style={{
              transform: `translate(calc(-50% + ${card.x}px), ${card.y}px) rotate(${card.rotate}deg)`,
            }}
          >
            <DeckCard tone={card.tone} label={card.label} />
          </div>
        ))}
      </div>

      <p className="mx-auto mb-10 w-full max-w-[1200px] px-5 text-right font-mono text-[10px] tracking-[0.16em] text-[#2337ff] uppercase md:px-8">
        <span aria-hidden>↳ </span>Five completed projects
      </p>

      <section id="work" className="mx-auto w-full max-w-[1180px] px-5 pb-16 md:px-8">
        <p className="text-center font-mono text-[10px] tracking-[0.2em] text-[#5d5f66] uppercase">
          {testContent.workLabel}
        </p>
        <h2 className="mx-auto mt-4 max-w-[22ch] text-center text-[clamp(2rem,4.2vw,3.6rem)] leading-[1.02] font-medium tracking-[-0.03em] text-balance">
          Work that answers the first question.
        </h2>

        <div className="mt-10 rounded-[28px] border border-black/5 bg-[#e9e7e2] p-2.5 md:p-3">
          <div className="relative overflow-hidden rounded-[20px] bg-[#101114]">
            <div className="aspect-[16/9] w-full bg-[radial-gradient(120%_100%_at_20%_0%,rgba(35,55,255,0.35),transparent_55%),linear-gradient(180deg,#15171b,#0b0c0e)]" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white">
              <div>
                <p className="font-mono text-[10px] tracking-[0.16em] text-white/50 uppercase">
                  {testContent.projects[0].meta.join(" · ")}
                </p>
                <p className="mt-2 text-[22px] font-medium tracking-[-0.01em]">{testContent.projects[0].name}</p>
              </div>
              <p className="hidden max-w-[34ch] text-right text-[12px] leading-relaxed text-white/50 sm:block">
                {testContent.projects[0].summary}
              </p>
            </div>
          </div>
        </div>

        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {testContent.projects.map((project) => (
            <li
              key={project.name}
              className="rounded-2xl border border-black/10 bg-white p-6 transition-colors hover:border-black/25"
            >
              <p className="font-mono text-[10px] tracking-[0.16em] text-[#5d5f66] uppercase">
                {project.meta.join(" · ")}
              </p>
              <h3 className="mt-4 text-[20px] font-medium tracking-[-0.01em]">{project.name}</h3>
              <p className="mt-2 max-w-[46ch] text-[14px] leading-relaxed text-[#5d5f66]">{project.summary}</p>
              <p className="mt-5 font-mono text-[10px] tracking-[0.16em] text-[#2337ff] uppercase">Read the case study →</p>
            </li>
          ))}
        </ul>
      </section>

      <footer className="border-t border-black/10 px-5 pt-12 md:px-8">
        <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-8 pb-12 md:flex-row md:items-start md:justify-between">
          <div className="max-w-[30ch]">
            <p className="text-[18px] font-medium tracking-[-0.01em]">Start with the situation.</p>
            <p className="mt-2 text-[13px] leading-relaxed text-[#5d5f66]">
              We will tell you what we would do, and what we would not.
            </p>
            <span className="mt-5 inline-block rounded-full bg-[#101114] px-5 py-2.5 text-[12px] font-medium text-white">
              {testContent.primaryCta}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-10 text-[13px] text-[#5d5f66] sm:grid-cols-3">
            <div className="flex flex-col gap-2">
              <p className="font-mono text-[10px] tracking-[0.16em] uppercase">Site</p>
              <span>Work</span>
              <span>Solutions</span>
              <span>About</span>
            </div>
            <div className="flex flex-col gap-2">
              <p className="font-mono text-[10px] tracking-[0.16em] uppercase">More</p>
              <span>Insights</span>
              <span>Assessment</span>
              <span>Contact</span>
            </div>
            <div className="flex flex-col gap-2">
              <p className="font-mono text-[10px] tracking-[0.16em] uppercase">Legal</p>
              <span>Privacy</span>
              <span>Terms</span>
            </div>
          </div>
        </div>
        <div className="overflow-hidden">
          <p className="-mb-[4vw] text-center text-[21vw] leading-[0.72] font-semibold tracking-[-0.06em] whitespace-nowrap text-[#101114] select-none">
            AGAMEDIA
          </p>
        </div>
      </footer>
    </div>
  );
}
