import Link from "next/link";
import { projectHref, projects } from "@/content/projects";

const steps = [
  {
    name: "Discover",
    body: "Start with the business: what it sells, who it serves, and what is actually in the way.",
  },
  {
    name: "Strategise",
    body: "Decide what to build and what to leave alone, then put a sequence around it before anything is made.",
  },
  {
    name: "Build",
    body: "Design and build in reviewable stages, so each piece can be used as it lands.",
  },
  {
    name: "Optimise",
    body: "Look at what changed, fix what did not, and leave the foundation maintainable.",
  },
];

export function HomeWork() {
  return (
    <section id="work" className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
      <p className="text-center font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">
        Selected work
      </p>
      <h2 data-reveal="" className="mx-auto mt-4 max-w-[18ch] text-center text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.05] font-medium tracking-[-0.03em] text-balance">
        Five completed projects.
      </h2>
      <p className="mx-auto mt-4 max-w-[52ch] text-center text-[15px] leading-relaxed text-d-muted">
        Each case study is published once its write-up, imagery and framing are confirmed.
      </p>

      <ul data-reveal-group="" className="mt-10 overflow-hidden rounded-2xl border border-d-line bg-d-surface">
        {projects.map((project, index) => (
          <li key={project.slug} data-reveal="" className="border-b border-d-line last:border-b-0">
            <Link
              href={projectHref(project)}
              className="group flex items-center justify-between gap-4 px-5 py-5 transition-colors hover:bg-d-wash md:px-7"
            >
              <span className="font-mono text-[10px] tracking-[0.16em] text-d-muted">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1 text-[18px] font-medium tracking-[-0.01em]">
                {project.name}
              </span>
              <span className="font-mono text-[10px] tracking-[0.14em] text-d-muted uppercase max-sm:hidden">
                Completed
              </span>
              <span aria-hidden className="text-[13px] text-signal transition-transform group-hover:translate-x-0.5">
                â†’
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-8 text-center">
        <Link href="/work" className="rounded-full bg-signal px-5 py-2.5 text-[12px] font-medium text-white transition-colors hover:bg-signal-ink">
          All work <span aria-hidden>â†’</span>
        </Link>
      </p>
    </section>
  );
}

export function HomeApproach() {
  return (
    <section className="border-y border-d-line bg-d-wash">
      <div className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
        <p className="text-center font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">
          Approach
        </p>
        <h2 data-reveal="" className="mx-auto mt-4 max-w-[16ch] text-center text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.05] font-medium tracking-[-0.03em] text-balance">
          How the work happens.
        </h2>

        <ol data-reveal-group="" className="mt-10 overflow-hidden rounded-2xl border border-d-line bg-d-surface">
          {steps.map((step, index) => (
            <li
              key={step.name}
              data-reveal=""
              className="grid gap-2 border-b border-d-line px-5 py-6 last:border-b-0 md:grid-cols-12 md:items-baseline md:gap-6 md:px-7"
            >
              <span className="font-mono text-[10px] tracking-[0.16em] text-signal md:col-span-1">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="text-[18px] font-medium tracking-[-0.01em] md:col-span-3">{step.name}</h3>
              <p className="max-w-[64ch] text-[14px] leading-relaxed text-d-muted md:col-span-8">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
