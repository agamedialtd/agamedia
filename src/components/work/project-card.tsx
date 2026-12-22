import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import type { ProjectCardVariant } from "@/content/portfolio";
import type { PublishedProject } from "@/content/visibility";

/**
 * The three listing presentations from DESIGN_DIRECTION 7. The variant is
 * decided by what the record actually contains, never by position, so a
 * name-only record cannot be dressed up as a finished case study.
 */

function facts(project: PublishedProject): string[] {
  const entries: string[] = [];
  if (project.client) entries.push(project.client);
  if (project.industry) entries.push(project.industry);
  if (project.category) entries.push(project.category);
  if (project.completionYear !== null) entries.push(String(project.completionYear));
  return entries;
}

function Facts({ project, className }: { project: PublishedProject; className?: string }) {
  const entries = facts(project);
  if (entries.length === 0) return null;
  return (
    <div className={cn("flex items-center gap-3", className)}>
      {/* Hover treatment for Stage 14: an accent rule draws in and the metadata
          lifts 2px. Transform-only, and the facts stay at full contrast and in
          the document, so nothing is hover-only information (D98). */}
      <span
        aria-hidden
        className="h-px w-6 origin-left scale-x-0 bg-signal transition-transform duration-200 ease-brand group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:scale-x-100 motion-reduce:transition-none"
      />
      <p className="font-mono text-label uppercase text-muted transition-transform duration-200 ease-brand group-hover:-translate-y-0.5 group-focus-visible:-translate-y-0.5 motion-reduce:translate-y-0 motion-reduce:transition-none">
        {entries.join(" · ")}
      </p>
    </div>
  );
}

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

  if (variant === "large" && cover) {
    return (
      <Link
        href={href}
        data-cursor=""
        className="group flex flex-col rounded-md border border-line bg-paper p-5 transition-colors duration-200 ease-brand hover:border-line-strong motion-reduce:transition-none sm:p-6"
      >
        <div className="overflow-hidden rounded-sm border border-line bg-paper-2">
          <Image
            src={cover.filePath}
            alt={cover.altText}
            width={cover.width}
            height={cover.height}
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 60vw, 760px"
            loading="lazy"
            className="h-auto w-full"
          />
        </div>
        <div className="mt-6 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-h3">{project.name}</h2>
            {project.summary ? (
              <p className="mt-2 max-w-xl text-body text-muted">{project.summary}</p>
            ) : null}
          </div>
          <span className="font-mono text-label text-muted">{ordinal}</span>
        </div>
        <Facts project={project} className="mt-5" />
      </Link>
    );
  }

  if (variant === "row") {
    return (
      <Link
        href={href}
        data-cursor=""
        className="group flex min-h-24 w-full flex-col justify-between gap-4 rounded-md border border-line bg-paper p-5 transition-colors duration-200 ease-brand hover:border-line-strong motion-reduce:transition-none sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="font-mono text-label text-muted">{ordinal}</p>
            <h2 className="mt-2 text-h3">{project.name}</h2>
            {project.summary ? (
              <p className="mt-2 max-w-xl text-body text-muted">{project.summary}</p>
            ) : null}
          </div>
          <span
            aria-hidden
            className="text-body text-muted transition-transform duration-150 ease-brand group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
          >
            →
          </span>
        </div>
        <Facts project={project} className="mt-4" />
      </Link>
    );
  }

  return (
    <Link
      href={href}
      data-cursor=""
      className="group flex min-h-14 w-full items-center justify-between gap-4 border-b border-line py-4 transition-colors duration-150 ease-brand hover:border-ink motion-reduce:transition-none"
    >
      <span className="font-mono text-label text-muted">{ordinal}</span>
      <h2 className="min-w-0 text-body font-medium">{project.name}</h2>
      <Facts project={project} className="hidden sm:flex" />
      <span
        aria-hidden
        className="text-body text-muted transition-transform duration-150 ease-brand group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
      >
        →
      </span>
    </Link>
  );
}
