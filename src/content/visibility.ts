import type { Article, Project, ProjectMedia, Testimonial } from "@/db/schema";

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
  agaRole: string | null;
  deliverables: string[];
  technologyStack: string[];
  verifiedOutcomes: string[];
  completionYear: number | null;
  featured: boolean;
  media: PublishedProjectMedia[];
};

/**
 * Publishable project imagery. Dimensions are required so a frame never shifts
 * when an image loads, and alt text is required so an image is never announced
 * as nothing (DESIGN_DIRECTION 10). A video carries a poster still and is
 * published only with one, because a player without a poster is a black box
 * until it loads (DECISIONS D114).
 */
export type PublishedProjectMedia = {
  filePath: string;
  mediaType: "image" | "video";
  posterPath: string | null;
  altText: string;
  width: number;
  height: number;
};

/** A testimonial as a public route is allowed to see it. */
export type PublishedTestimonial = {
  quote: string;
  authorName: string;
  authorRole: string | null;
  organisation: string | null;
  imagePath: string | null;
  featured: boolean;
  /** Only set when the related project or service is itself published. */
  projectSlug: string | null;
  projectName: string | null;
  serviceSlug: string | null;
  serviceName: string | null;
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
 * An image may be published only when it has a path, real alt text and known
 * dimensions. Anything else stays out rather than rendering a guessed frame.
 */
export function isPublicProjectMedia(
  media: Pick<
    ProjectMedia,
    "mediaType" | "filePath" | "posterPath" | "altText" | "width" | "height"
  >,
): boolean {
  if (media.filePath.trim().length === 0) return false;
  if (media.altText.trim().length === 0) return false;
  if (media.width === null || media.height === null) return false;
  if (media.width <= 0 || media.height <= 0) return false;
  if (media.mediaType === "video") {
    return media.posterPath !== null && media.posterPath.trim().length > 0;
  }
  return media.mediaType === "image";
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
  row: Omit<PublishedProject, "media"> & Pick<Project, "status" | "id">,
): Omit<PublishedProject, "media"> {
  return stripGates(row, ["status", "id"]);
}

export function toPublishedTestimonial(
  row: PublishedTestimonial & Pick<Testimonial, "status" | "permissionStatus">,
): PublishedTestimonial {
  return stripGates(row, ["status", "permissionStatus"]);
}
