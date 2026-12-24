import { projects } from "@/content/projects";

/** The completed-project strip, kept from the original home but in D type. */
export function HomeCredibility() {
  return (
    <section data-reveal="" aria-label="Completed projects" className="border-y border-d-line bg-d-wash">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-2 px-5 py-5 md:flex-row md:items-center md:gap-6 md:px-8">
        <p className="font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">Completed projects</p>
        <ul className="flex flex-1 flex-wrap items-center gap-x-5 gap-y-1">
          {projects.map((project) => (
            <li key={project.slug} className="text-[13px] text-d-ink">
              {project.name}
            </li>
          ))}
        </ul>
        <p className="font-mono text-[10px] tracking-[0.14em] text-d-muted uppercase md:ml-auto md:text-right">
          Case studies in preparation
        </p>
      </div>
    </section>
  );
}
