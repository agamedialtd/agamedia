import "server-only";

import { and, asc, desc, eq, inArray, isNotNull } from "drizzle-orm";
import { cacheLife, cacheTag, updateTag } from "next/cache";
import { getDb } from "@/db";
import {
  articles,
  projectMedia,
  projects,
  services,
  siteSettings,
  testimonials,
} from "@/db/schema";
import {
  defaultHomepageSections,
  homepageSectionSettingKeys,
  parseHomepageSections,
  type HomepageSections,
} from "@/content/site-settings";
import {
  isPublicArticle,
  isPublicProject,
  isPublicProjectMedia,
  isPublicTestimonial,
  toPublishedProject,
  toPublishedTestimonial,
  type PublishedArticle,
  type PublishedProject,
  type PublishedProjectMedia,
  type PublishedTestimonial,
} from "@/content/visibility";

/**
 * The one server-side read path for public content. Every function here returns
 * published-and-permitted rows only, and returns a typed view model rather than
 * a schema row, so a gate column cannot be rendered by accident.
 *
 * Caching: `use cache` plus `cacheLife` gives a bounded lifetime, `cacheTag`
 * gives the on-demand path. Stage 13's publish and unpublish actions call
 * `revalidateTag` with the tags below (DECISIONS D22, D45).
 */

export const contentTags = {
  projects: "content:projects",
  testimonials: "content:testimonials",
  articles: "content:articles",
  settings: "content:settings",
} as const;

/**
 * Invalidate every public read after a content mutation. Call this from a
 * Server Action only: `updateTag` expires the entry immediately, so the very
 * next public request re-renders rather than serving one stale response
 * (DECISIONS D91). Route Handlers must use `revalidateTag` instead.
 *
 * `cacheLife` bounds the lifetime; the tags below are the on-demand path.
 */
export function revalidateContent(): void {
  for (const tag of Object.values(contentTags)) {
    updateTag(tag);
  }
}

/**
 * Imagery for the projects already on the page, in one query. Only ids of
 * published rows are passed in, and the predicate drops files without alt text
 * or known dimensions.
 */
async function readProjectMedia(
  projectIds: string[],
): Promise<Map<string, PublishedProjectMedia[]>> {
  const grouped = new Map<string, PublishedProjectMedia[]>();
  if (projectIds.length === 0) return grouped;

  const rows = await getDb()
    .select({
      projectId: projectMedia.projectId,
      mediaType: projectMedia.mediaType,
      filePath: projectMedia.filePath,
      posterPath: projectMedia.posterPath,
      altText: projectMedia.altText,
      width: projectMedia.width,
      height: projectMedia.height,
    })
    .from(projectMedia)
    .where(inArray(projectMedia.projectId, projectIds))
    .orderBy(asc(projectMedia.projectId), asc(projectMedia.displayOrder));

  for (const row of rows) {
    if (!isPublicProjectMedia(row) || row.width === null || row.height === null) continue;
    const list = grouped.get(row.projectId) ?? [];
    list.push({
      filePath: row.filePath,
      mediaType: row.mediaType,
      posterPath: row.posterPath,
      altText: row.altText,
      width: row.width,
      height: row.height,
    });
    grouped.set(row.projectId, list);
  }

  return grouped;
}

export async function getPublishedProjects(): Promise<PublishedProject[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(contentTags.projects);

  const rows = await getDb()
    .select({
      id: projects.id,
      status: projects.status,
      slug: projects.slug,
      name: projects.name,
      client: projects.client,
      industry: projects.industry,
      category: projects.category,
      summary: projects.summary,
      challenge: projects.challenge,
      approach: projects.approach,
      solution: projects.solution,
      agaRole: projects.agaRole,
      deliverables: projects.deliverables,
      technologyStack: projects.technologyStack,
      verifiedOutcomes: projects.verifiedOutcomes,
      completionYear: projects.completionYear,
      featured: projects.featured,
    })
    .from(projects)
    .where(eq(projects.status, "published"))
    .orderBy(asc(projects.displayOrder), asc(projects.name));

  // The SQL filter and this predicate are deliberately both present: the
  // predicate is the tested rule, the clause keeps the unfiltered rows out of
  // the cache entry.
  const published = rows.filter(isPublicProject);
  const media = await readProjectMedia(published.map((row) => row.id));

  return published.map((row) => ({
    ...toPublishedProject(row),
    media: media.get(row.id) ?? [],
  }));
}

export async function getProjectBySlug(slug: string): Promise<PublishedProject | null> {
  "use cache";
  cacheLife("days");
  cacheTag(contentTags.projects);

  const rows = await getDb()
    .select({
      id: projects.id,
      status: projects.status,
      slug: projects.slug,
      name: projects.name,
      client: projects.client,
      industry: projects.industry,
      category: projects.category,
      summary: projects.summary,
      challenge: projects.challenge,
      approach: projects.approach,
      solution: projects.solution,
      agaRole: projects.agaRole,
      deliverables: projects.deliverables,
      technologyStack: projects.technologyStack,
      verifiedOutcomes: projects.verifiedOutcomes,
      completionYear: projects.completionYear,
      featured: projects.featured,
    })
    .from(projects)
    .where(and(eq(projects.slug, slug), eq(projects.status, "published")))
    .limit(1);

  const row = rows.find(isPublicProject);
  if (!row) return null;

  const media = await readProjectMedia([row.id]);
  return { ...toPublishedProject(row), media: media.get(row.id) ?? [] };
}

/**
 * Which optional homepage sections the owner has switched on (D146). Cached
 * with the rest of the public reads, and expired by `revalidateContent()` when
 * the dashboard form saves, so a switch is visible on the next request.
 */
export async function getHomepageSections(): Promise<HomepageSections> {
  "use cache";
  cacheLife("hours");
  cacheTag(contentTags.settings);

  try {
    const rows = await getDb()
      .select({ key: siteSettings.key, value: siteSettings.value })
      .from(siteSettings)
      .where(inArray(siteSettings.key, Object.values(homepageSectionSettingKeys)));

    return parseHomepageSections(rows);
  } catch {
    /* A database that has not had migration 0006 applied yet must not take the
       homepage down. Both bands are optional and both default to off, so the
       page renders without them until the switch can be read. */
    return defaultHomepageSections;
  }
}

export async function getPublishedTestimonials(): Promise<PublishedTestimonial[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(contentTags.testimonials);

  // A testimonial may reference a project or a service. The joins are gated on
  // that record being published too, so a quote cannot preview a draft through
  // its attribution line.
  const rows = await getDb()
    .select({
      status: testimonials.status,
      permissionStatus: testimonials.permissionStatus,
      quote: testimonials.quote,
      authorName: testimonials.authorName,
      authorRole: testimonials.authorRole,
      organisation: testimonials.organisation,
      imagePath: testimonials.imagePath,
      featured: testimonials.featured,
      projectSlug: projects.slug,
      projectName: projects.name,
      serviceSlug: services.slug,
      serviceName: services.name,
    })
    .from(testimonials)
    .leftJoin(
      projects,
      and(eq(testimonials.projectId, projects.id), eq(projects.status, "published")),
    )
    .leftJoin(
      services,
      and(eq(testimonials.serviceId, services.id), eq(services.status, "published")),
    )
    .where(
      and(
        eq(testimonials.status, "published"),
        eq(testimonials.permissionStatus, "approved"),
      ),
    )
    .orderBy(asc(testimonials.displayOrder), asc(testimonials.authorName));

  return rows.filter(isPublicTestimonial).map(toPublishedTestimonial);
}

export async function getPublishedArticleBySlug(
  slug: string,
): Promise<PublishedArticle | null> {
  "use cache";
  cacheLife("days");
  cacheTag(contentTags.articles);

  const now = new Date();

  const rows = await getDb()
    .select({
      status: articles.status,
      title: articles.title,
      slug: articles.slug,
      excerpt: articles.excerpt,
      content: articles.content,
      coverImagePath: articles.coverImagePath,
      category: articles.category,
      seoTitle: articles.seoTitle,
      seoDescription: articles.seoDescription,
      publishedAt: articles.publishedAt,
    })
    .from(articles)
    .where(and(eq(articles.slug, slug), eq(articles.status, "published")))
    .limit(1);

  const row = rows.find((candidate) => isPublicArticle(candidate, now));
  if (!row || !row.publishedAt) return null;

  return { ...row, publishedAt: row.publishedAt };
}

export async function getPublishedArticles(): Promise<PublishedArticle[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(contentTags.articles);

  // Read once per evaluation, so a cached list does not mix several clocks.
  const now = new Date();

  const rows = await getDb()
    .select({
      status: articles.status,
      title: articles.title,
      slug: articles.slug,
      excerpt: articles.excerpt,
      content: articles.content,
      coverImagePath: articles.coverImagePath,
      category: articles.category,
      seoTitle: articles.seoTitle,
      seoDescription: articles.seoDescription,
      publishedAt: articles.publishedAt,
    })
    .from(articles)
    .where(and(eq(articles.status, "published"), isNotNull(articles.publishedAt)))
    .orderBy(desc(articles.publishedAt));

  const published: PublishedArticle[] = [];
  for (const row of rows) {
    // `row.publishedAt` is narrowed by the check, not by the predicate.
    if (isPublicArticle(row, now) && row.publishedAt) {
      published.push({ ...row, publishedAt: row.publishedAt });
    }
  }
  return published;
}
