import Link from "next/link";
import { SoftFrame } from "@/components/ui/soft-frame";
import type { ProjectCardVariant } from "@/content/portfolio";
import type { PublishedProject } from "@/content/visibility";

/**
 * Direction D listing presentations. The variant is still decided by what the
 * record actually contains, never by position (portfolio.ts, D34), so a
 * name-only record cannot be dressed up as a finished case study. The
 * presentation changed; the rule did not.
 */

function facts(project: PublishedProject): string[] {
  const entries: string[] = [];
  if (project.client) entries.push(project.client);
  if (project.industry) entries.push(project.industry);
  if (project.category) entries.push(project.category);
  if (project.completionYear !== null) entries.push(String(project.completionYear));
  return entries;
}

const arrow =
  "text-[13px] text-signal transition-transform duration-150 ease-brand group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0";

const blueLink =
  "flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-signal uppercase";

export function ProjectCard({
  project,
  variant = "list",
  index,
}: {
  project: PublishedProject;
  variant?: ProjectCardVariant;
  index: number;
}) {
  const href = `/work/${project.slug}`;
  const ordinal = String(index + 1).padStart(2, "0");
  const cover = project.media[0];
  const entries = facts(project);

  if (variant === "large" && cover) {
    return (
      <Link href={href} data-cursor="" className="group flex h-full w-full flex-col">
        <SoftFrame
          media={cover}
          meta={entries.length > 0 ? entries.join(" · ") : null}
          title={project.name}
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 600px"
          className="w-full transition-transform duration-200 ease-brand group-hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
        />
        {project.summary ? (
          <p className="mt-4 max-w-[52ch] text-[14px] leading-relaxed text-d-muted">
            {project.summary}
          </p>
        ) : null}
        <p className={`${blueLink} mt-3`}>
          Read the case study <span aria-hidden className={arrow}>→</span>
        </p>
      </Link>
    );
  }

  if (variant === "row") {
    return (
      <Link
        href={href}
        data-cursor=""
        className="group flex h-full w-full flex-col justify-between gap-6 rounded-2xl border border-d-line bg-d-surface p-6 transition-transform duration-200 ease-brand hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
      >
        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
            {entries.length > 0 ? entries.join(" · ") : "Case study"}
          </p>
          <h2 className="mt-3 text-[20px] leading-snug font-medium tracking-[-0.01em]">
            {project.name}
          </h2>
          {project.summary ? (
            <p className="mt-2 max-w-[46ch] text-[14px] leading-relaxed text-d-muted">
              {project.summary}
            </p>
          ) : null}
        </div>
        <p className={blueLink}>
          Read the case study <span aria-hidden className={arrow}>→</span>
        </p>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      data-cursor=""
      className="group flex min-h-14 w-full items-center justify-between gap-4 rounded-2xl border border-d-line bg-d-surface px-6 py-4 transition-transform duration-200 ease-brand hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <span className="font-mono text-[10px] tracking-[0.16em] text-d-muted">{ordinal}</span>
      <h2 className="min-w-0 flex-1 text-[17px] font-medium">{project.name}</h2>
      {entries.length > 0 ? (
        <span className="font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase max-sm:hidden">
          {entries.join(" · ")}
        </span>
      ) : null}
      <span aria-hidden className={arrow}>→</span>
    </Link>
  );
}
