import Link from "next/link";
import { FilterFill } from "@/components/work/filter-fill";
import { ProjectCard } from "@/components/work/project-card";
import {
  filterProjectsByCategory,
  projectCardVariant,
  projectCategories,
} from "@/content/portfolio";
import { getPublishedProjects } from "@/content/repository";
import { cn } from "@/lib/cn";

type WorkQuery = Record<string, string | string[] | undefined>;

const filterBase =
  "relative inline-flex min-h-11 items-center rounded-full px-4 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors";

function FilterLink({
  href,
  active,
  index,
  children,
}: {
  href: string;
  active: boolean;
  index: number;
  children: string;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        filterBase,
        active
          ? "text-white"
          : "border border-d-line bg-white text-d-ink hover:border-d-ink/30",
      )}
    >
      {active ? <FilterFill index={index} /> : null}
      <span className="relative">{children}</span>
    </Link>
  );
}

/**
 * The listing, resolved inside the page's Suspense boundary because it reads
 * `searchParams`. Filters are plain links styled as D pills, so the list works
 * without JavaScript and every state is a real URL (DESIGN_DIRECTION_V2 rule 1).
 */
export async function WorkIndex({ searchParams }: { searchParams: Promise<WorkQuery> }) {
  const query = await searchParams;
  const requested =
    typeof query.category === "string" && query.category.trim().length > 0
      ? query.category
      : undefined;

  const projects = await getPublishedProjects();
  const categories = projectCategories(projects);
  const visible = filterProjectsByCategory(projects, requested);

  if (projects.length === 0) {
    return (
      <div className="mx-auto mt-10 max-w-[820px] rounded-2xl border border-d-line bg-d-surface p-8 text-center md:p-12">
        <p className="font-mono text-[10px] tracking-[0.18em] text-d-muted uppercase">Portfolio</p>
        <h2 className="mx-auto mt-4 max-w-[24ch] text-[22px] leading-snug font-medium tracking-[-0.01em]">
          Case studies are in preparation.
        </h2>
        <p className="mx-auto mt-3 max-w-[52ch] text-[14px] leading-relaxed text-d-muted">
          Five projects are completed and confirmed. Each case study is published here once its
          write-up, imagery and framing are checked. Nothing is presented as finished before then.
        </p>
        <p className="mt-6">
          <Link
            href="/start-a-project"
            className="inline-flex items-center gap-2 rounded-full bg-signal px-5 py-2.5 text-[12px] font-medium text-white transition-colors hover:bg-signal-ink"
          >
            Start a project <span aria-hidden>→</span>
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="mt-10">
      <nav
        aria-label="Filter projects by category"
        className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2"
      >
        <FilterLink href="/work" active={requested === undefined} index={0}>
          All work
        </FilterLink>
        {categories.map((category, index) => (
          <FilterLink
            key={category}
            href={`/work?category=${encodeURIComponent(category)}`}
            active={requested === category}
            index={index + 1}
          >
            {category}
          </FilterLink>
        ))}
      </nav>

      <p className="mt-6 text-center font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
        {visible.length} published
        {requested === undefined ? "" : ` in ${requested}`}
      </p>

      {visible.length === 0 ? (
        <div className="mx-auto mt-8 max-w-[820px] rounded-2xl border border-d-line bg-d-surface p-8 text-center">
          <p className="font-mono text-[10px] tracking-[0.18em] text-d-muted uppercase">Filter</p>
          <h2 className="mx-auto mt-4 max-w-[26ch] text-[20px] leading-snug font-medium tracking-[-0.01em]">
            No published case study in this category yet.
          </h2>
          <p className="mx-auto mt-3 max-w-[52ch] text-[14px] leading-relaxed text-d-muted">
            The filters only list categories a published project actually uses. Clear the filter to
            see everything that is live.
          </p>
          <p className="mt-6">
            <Link
              href="/work"
              className="inline-flex items-center gap-2 rounded-full border border-d-line bg-white px-5 py-2.5 text-[12px] font-medium"
            >
              All work <span aria-hidden>→</span>
            </Link>
          </p>
        </div>
      ) : (
        <ul
          key={requested ?? "all"}
          data-reveal-group=""
          className="filter-grid mt-8 grid gap-4 md:grid-cols-2"
        >
          {visible.map((project, index) => (
            <li key={project.slug} data-reveal="" className="flex">
              <ProjectCard project={project} variant={projectCardVariant(project)} index={index} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
