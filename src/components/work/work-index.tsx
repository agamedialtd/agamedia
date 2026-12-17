import Link from "next/link";
import { ArrowLink } from "@/components/ui/arrow-link";
import { EmptyState } from "@/components/ui/empty-state";
import { ProjectCard } from "@/components/work/project-card";
import {
  filterProjectsByCategory,
  projectCardVariant,
  projectCategories,
} from "@/content/portfolio";
import { getPublishedProjects } from "@/content/repository";

type WorkQuery = Record<string, string | string[] | undefined>;

function FilterLink({ href, active, children }: { href: string; active: boolean; children: string }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={
        active
          ? "inline-flex min-h-11 items-center rounded-sm border border-ink bg-ink px-4 font-mono text-label uppercase text-paper"
          : "inline-flex min-h-11 items-center rounded-sm border border-line px-4 font-mono text-label uppercase text-muted hover:border-line-strong hover:text-ink"
      }
    >
      {children}
    </Link>
  );
}

/**
 * The listing, resolved inside the page's Suspense boundary because it reads
 * `searchParams`. Filters are plain links, so the list works without
 * JavaScript and every state is a real URL.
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
      <EmptyState
        className="mt-10"
        label="Portfolio"
        title="Case studies are in preparation."
        description="Five projects are completed and confirmed. Each case study is published here once its write-up, imagery and framing are checked. Nothing is presented as finished before then."
        action={<ArrowLink href="/start-a-project">Start a project</ArrowLink>}
      />
    );
  }

  return (
    <div className="mt-10">
      <nav
        aria-label="Filter projects by category"
        className="flex flex-wrap items-center gap-x-2 gap-y-2"
      >
        <FilterLink href="/work" active={requested === undefined}>
          All work
        </FilterLink>
        {categories.map((category) => (
          <FilterLink
            key={category}
            href={`/work?category=${encodeURIComponent(category)}`}
            active={requested === category}
          >
            {category}
          </FilterLink>
        ))}
      </nav>

      <p className="mt-6 font-mono text-label uppercase text-muted">
        {visible.length} published
        {requested === undefined ? "" : ` in ${requested}`}
      </p>

      {visible.length === 0 ? (
        <EmptyState
          className="mt-8"
          label="Filter"
          title="No published case study in this category yet."
          description="The filters only list categories a published project actually uses. Clear the filter to see everything that is live."
          action={<ArrowLink href="/work">All work</ArrowLink>}
        />
      ) : (
        <ul className="mt-8 flex flex-col gap-6">
          {visible.map((project, index) => (
            <li key={project.slug} className="flex">
              <ProjectCard project={project} variant={projectCardVariant(project)} index={index} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
