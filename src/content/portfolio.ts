import type { PublishedProject } from "@/content/visibility";

/**
 * Pure portfolio selection rules (Stage 7). The pages and the tests use the
 * same functions, so "which projects appear, in what order, as which card" is
 * decided in one readable place rather than in JSX conditionals.
 */

export type ProjectCardVariant = "large" | "row" | "list";

export type CaseStudySectionKey =
  | "facts"
  | "challenge"
  | "approach"
  | "solution"
  | "deliverables"
  | "technology"
  | "media"
  | "outcomes"
  | "testimonial"
  | "related"
  | "next"
  | "cta";

/** Categories actually present, in first-appearance order. No invented taxonomy. */
export function projectCategories(projects: PublishedProject[]): string[] {
  const categories: string[] = [];
  for (const project of projects) {
    if (project.category && !categories.includes(project.category)) {
      categories.push(project.category);
    }
  }
  return categories;
}

/** An unknown or empty category shows everything rather than an empty page. */
export function filterProjectsByCategory(
  projects: PublishedProject[],
  category?: string,
): PublishedProject[] {
  if (!category) return projects;
  return projects.filter((project) => project.category === category);
}

/**
 * Large when real imagery exists. Row when there is a summary or facts to show.
 * List when the record holds only a name — the honest minimum (D34).
 */
export function projectCardVariant(project: PublishedProject): ProjectCardVariant {
  if (project.media.length > 0) return "large";
  if (project.summary || project.category || project.industry || project.client) return "row";
  return "list";
}

/** Same category, never the project itself, at most `limit`. */
export function relatedProjects(
  projects: PublishedProject[],
  project: PublishedProject,
  limit = 3,
): PublishedProject[] {
  if (!project.category) return [];
  return projects
    .filter((candidate) => candidate.slug !== project.slug && candidate.category === project.category)
    .slice(0, limit);
}

/** Same category name as the service page it belongs to; order is preserved. */
export function projectsForCategory(
  projects: PublishedProject[],
  category: string,
): PublishedProject[] {
  return projects.filter((project) => project.category === category);
}

/** The next published project in display order, wrapping once. */
export function nextProject(
  projects: PublishedProject[],
  slug: string,
): PublishedProject | null {
  if (projects.length < 2) return null;
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) return null;
  return projects[(index + 1) % projects.length];
}

/**
 * Which of the sixteen blueprint sections (4.3) this record can actually
 * support. A false entry means the section is absent, not empty: no heading
 * without content, per the content rule.
 */
export function caseStudySections(
  project: PublishedProject,
  related: PublishedProject[],
  next: PublishedProject | null,
  testimonial: boolean,
): Record<CaseStudySectionKey, boolean> {
  return {
    facts:
      Boolean(project.client) ||
      Boolean(project.industry) ||
      Boolean(project.category) ||
      project.completionYear !== null ||
      Boolean(project.agaRole),
    challenge: Boolean(project.challenge),
    approach: Boolean(project.approach),
    solution: Boolean(project.solution),
    deliverables: project.deliverables.length > 0,
    technology: project.technologyStack.length > 0,
    media: project.media.length > 0,
    outcomes: project.verifiedOutcomes.length > 0,
    testimonial,
    related: related.length > 0,
    next: next !== null,
    cta: true,
  };
}
