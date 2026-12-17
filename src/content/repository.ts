import "server-only";

import { and, asc, desc, eq, isNotNull } from "drizzle-orm";
import { cacheLife, cacheTag, revalidateTag } from "next/cache";
import { getDb } from "@/db";
import { articles, projects, testimonials } from "@/db/schema";
import {
  isPublicArticle,
  isPublicProject,
  isPublicTestimonial,
  toPublishedProject,
  toPublishedTestimonial,
  type PublishedArticle,
  type PublishedProject,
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
} as const;

/**
 * Invalidate every public read after a content mutation. Call this from a
 * Server Action; `revalidateTag` is not available in the browser or in proxy.
 * `max` serves stale content while revalidation runs, which is the right
 * trade-off for editorially updated pages.
 */
export function revalidateContent(): void {
  for (const tag of Object.values(contentTags)) {
    revalidateTag(tag, "max");
  }
}

export async function getPublishedProjects(): Promise<PublishedProject[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(contentTags.projects);

  const rows = await getDb()
    .select({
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
  return rows.filter(isPublicProject).map(toPublishedProject);
}

export async function getProjectBySlug(slug: string): Promise<PublishedProject | null> {
  "use cache";
  cacheLife("days");
  cacheTag(contentTags.projects);

  const rows = await getDb()
    .select({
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
  return row ? toPublishedProject(row) : null;
}

export async function getPublishedTestimonials(): Promise<PublishedTestimonial[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(contentTags.testimonials);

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
    })
    .from(testimonials)
    .where(
      and(
        eq(testimonials.status, "published"),
        eq(testimonials.permissionStatus, "approved"),
      ),
    )
    .orderBy(asc(testimonials.displayOrder), asc(testimonials.authorName));

  return rows.filter(isPublicTestimonial).map(toPublishedTestimonial);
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
