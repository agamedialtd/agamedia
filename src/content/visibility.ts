import type { Article, Project, Testimonial } from "@/db/schema";

/**
 * The published-content read path. This module is pure: no database, no cache,
 * no clock of its own. The repository calls these predicates on every row it
 * fetches, so a route can never render a record the rule below excludes, and
 * the rules can be unit-tested without a database.
 */

/** A project as a public route is allowed to see it. Gate columns are stripped. */
export type PublishedProject = {
  slug: string;
  name: string;
  client: string | null;
  industry: string | null;
  category: string | null;
  summary: string | null;
  challenge: string | null;
  approach: string | null;
  solution: string | null;
  deliverables: string[];
  technologyStack: string[];
  verifiedOutcomes: string[];
  completionYear: number | null;
  featured: boolean;
};

/** A testimonial as a public route is allowed to see it. */
export type PublishedTestimonial = {
  quote: string;
  authorName: string;
  authorRole: string | null;
  organisation: string | null;
  imagePath: string | null;
  featured: boolean;
};

/** An article as a public route is allowed to see it. */
export type PublishedArticle = {
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  coverImagePath: string | null;
  category: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  publishedAt: Date;
};

/** Drafts and archived records never reach a public route. */
export function isPublicProject(project: Pick<Project, "status">): boolean {
  return project.status === "published";
}

/**
 * Two gates, not one: the record must be published and the person quoted must
 * have approved publication. A published row with pending or declined
 * permission stays private (blueprint 8, Stage 8).
 */
export function isPublicTestimonial(
  testimonial: Pick<Testimonial, "status" | "permissionStatus">,
): boolean {
  return testimonial.status === "published" && testimonial.permissionStatus === "approved";
}

/**
 * An article needs a publication timestamp, and that timestamp must have
 * arrived. `now` is passed in rather than read here so the boundary behaviour
 * is testable: the article is public at exactly its timestamp, not a second
 * after it.
 */
export function isPublicArticle(
  article: Pick<Article, "status" | "publishedAt">,
  now: Date,
): boolean {
  if (article.status !== "published" || article.publishedAt === null) return false;
  return article.publishedAt.getTime() <= now.getTime();
}

/** Remove gate columns before a row crosses into a public view model. */
function stripGates<T extends Record<string, unknown>, K extends keyof T>(
  row: T,
  gates: readonly K[],
): Omit<T, K> {
  const entries = Object.entries(row).filter(([key]) => !gates.includes(key as K));
  return Object.fromEntries(entries) as Omit<T, K>;
}

export function toPublishedProject(
  row: PublishedProject & Pick<Project, "status">,
): PublishedProject {
  return stripGates(row, ["status"]);
}

export function toPublishedTestimonial(
  row: PublishedTestimonial & Pick<Testimonial, "status" | "permissionStatus">,
): PublishedTestimonial {
  return stripGates(row, ["status", "permissionStatus"]);
}
