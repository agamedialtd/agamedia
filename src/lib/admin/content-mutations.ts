import "server-only";

import { randomUUID } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { articles, mediaAssets, projectMedia, projects, testimonials } from "@/db/schema";
import { isUniqueViolation } from "@/lib/db-errors";
import { removeUpload } from "@/lib/media/storage";
import {
  articlePublishBlockers,
  projectPublishBlockers,
  testimonialPublishBlockers,
  type ArticleInput,
  type ContentStatus,
  type ProjectInput,
  type TestimonialInput,
} from "./content-schema";

/**
 * The one write path for content (D90). Server Actions call these; each one
 * re-validates what it needs, so a forged form cannot publish a record that the
 * publish rules refuse.
 *
 * Nothing here is a hard delete except imagery: content is archived, because an
 * accidental click must not destroy a case study.
 */
export type ContentResult =
  | { ok: true; id: string }
  | { ok: false; code: "duplicate-slug" | "not-found" | "blocked" | "error"; blockers?: string[] };

/* ------------------------------------------------------------------ project */

function projectValues(input: ProjectInput) {
  return {
    name: input.name,
    slug: input.slug,
    client: input.client,
    industry: input.industry,
    category: input.category,
    summary: input.summary,
    challenge: input.challenge,
    approach: input.approach,
    solution: input.solution,
    agaRole: input.agaRole,
    deliverables: input.deliverables,
    technologyStack: input.technologyStack,
    verifiedOutcomes: input.verifiedOutcomes,
    completionYear: input.completionYear,
    featured: input.featured,
    displayOrder: input.displayOrder,
  };
}

export async function createProject(input: ProjectInput): Promise<ContentResult> {
  try {
    const [row] = await getDb()
      .insert(projects)
      .values({ ...projectValues(input), status: "draft" })
      .returning({ id: projects.id });
    return row ? { ok: true, id: row.id } : { ok: false, code: "error" };
  } catch (error) {
    if (isUniqueViolation(error, "project_slug_key")) return { ok: false, code: "duplicate-slug" };
    return { ok: false, code: "error" };
  }
}

export async function updateProject(id: string, input: ProjectInput): Promise<ContentResult> {
  try {
    const [row] = await getDb()
      .update(projects)
      .set(projectValues(input))
      .where(eq(projects.id, id))
      .returning({ id: projects.id });
    return row ? { ok: true, id: row.id } : { ok: false, code: "not-found" };
  } catch (error) {
    if (isUniqueViolation(error, "project_slug_key")) return { ok: false, code: "duplicate-slug" };
    return { ok: false, code: "error" };
  }
}

/**
 * Publishing re-reads the stored row and its imagery count, so the blockers are
 * applied to what is actually in the database rather than to what the form
 * submitted a moment earlier.
 */
export async function setProjectStatus(
  id: string,
  status: ContentStatus,
): Promise<ContentResult> {
  const db = getDb();

  if (status === "published") {
    const [row] = await db
      .select({
        name: projects.name,
        slug: projects.slug,
        summary: projects.summary,
        challenge: projects.challenge,
        approach: projects.approach,
        solution: projects.solution,
        mediaCount: sql<number>`(select count(*) from ${projectMedia} where ${projectMedia.projectId} = ${projects.id})::int`,
      })
      .from(projects)
      .where(eq(projects.id, id))
      .limit(1);

    if (!row) return { ok: false, code: "not-found" };

    const blockers = projectPublishBlockers({ ...row, mediaCount: row.mediaCount ?? 0 });
    if (blockers.length > 0) return { ok: false, code: "blocked", blockers };
  }

  const [updated] = await db
    .update(projects)
    .set({ status })
    .where(eq(projects.id, id))
    .returning({ id: projects.id });

  return updated ? { ok: true, id: updated.id } : { ok: false, code: "not-found" };
}

export async function setProjectFeatured(id: string, featured: boolean): Promise<ContentResult> {
  const [row] = await getDb()
    .update(projects)
    .set({ featured })
    .where(eq(projects.id, id))
    .returning({ id: projects.id });
  return row ? { ok: true, id: row.id } : { ok: false, code: "not-found" };
}

/* -------------------------------------------------------------- testimonial */

function testimonialValues(input: TestimonialInput) {
  return {
    quote: input.quote,
    authorName: input.authorName,
    authorRole: input.authorRole,
    organisation: input.organisation,
    projectId: input.projectId,
    serviceId: input.serviceId,
    imagePath: input.imagePath,
    permissionStatus: input.permissionStatus,
    featured: input.featured,
    displayOrder: input.displayOrder,
  };
}

export async function createTestimonial(input: TestimonialInput): Promise<ContentResult> {
  try {
    const [row] = await getDb()
      .insert(testimonials)
      .values({ ...testimonialValues(input), status: "draft" })
      .returning({ id: testimonials.id });
    return row ? { ok: true, id: row.id } : { ok: false, code: "error" };
  } catch {
    return { ok: false, code: "error" };
  }
}

export async function updateTestimonial(
  id: string,
  input: TestimonialInput,
): Promise<ContentResult> {
  try {
    const [row] = await getDb()
      .update(testimonials)
      .set(testimonialValues(input))
      .where(eq(testimonials.id, id))
      .returning({ id: testimonials.id });
    return row ? { ok: true, id: row.id } : { ok: false, code: "not-found" };
  } catch {
    return { ok: false, code: "error" };
  }
}

export async function setTestimonialStatus(
  id: string,
  status: ContentStatus,
): Promise<ContentResult> {
  const db = getDb();

  if (status === "published") {
    const [row] = await db
      .select({
        quote: testimonials.quote,
        authorName: testimonials.authorName,
        permissionStatus: testimonials.permissionStatus,
      })
      .from(testimonials)
      .where(eq(testimonials.id, id))
      .limit(1);

    if (!row) return { ok: false, code: "not-found" };

    const blockers = testimonialPublishBlockers(row);
    if (blockers.length > 0) return { ok: false, code: "blocked", blockers };
  }

  const [updated] = await db
    .update(testimonials)
    .set({ status })
    .where(eq(testimonials.id, id))
    .returning({ id: testimonials.id });

  return updated ? { ok: true, id: updated.id } : { ok: false, code: "not-found" };
}

/* ------------------------------------------------------------------ article */

function articleValues(input: ArticleInput) {
  return {
    title: input.title,
    slug: input.slug,
    excerpt: input.excerpt,
    content: input.content,
    coverImagePath: input.coverImagePath,
    category: input.category,
    seoTitle: input.seoTitle,
    seoDescription: input.seoDescription,
  };
}

export async function createArticle(input: ArticleInput): Promise<ContentResult> {
  try {
    const [row] = await getDb()
      .insert(articles)
      .values({ ...articleValues(input), status: "draft" })
      .returning({ id: articles.id });
    return row ? { ok: true, id: row.id } : { ok: false, code: "error" };
  } catch (error) {
    if (isUniqueViolation(error, "article_slug_key")) return { ok: false, code: "duplicate-slug" };
    return { ok: false, code: "error" };
  }
}

export async function updateArticle(id: string, input: ArticleInput): Promise<ContentResult> {
  try {
    const [row] = await getDb()
      .update(articles)
      .set(articleValues(input))
      .where(eq(articles.id, id))
      .returning({ id: articles.id });
    return row ? { ok: true, id: row.id } : { ok: false, code: "not-found" };
  } catch (error) {
    if (isUniqueViolation(error, "article_slug_key")) return { ok: false, code: "duplicate-slug" };
    return { ok: false, code: "error" };
  }
}

/**
 * Publishing stamps `published_at` once. Re-publishing after an unpublish keeps
 * the original date, so an article never appears to be newer than it is.
 */
export async function setArticleStatus(
  id: string,
  status: ContentStatus,
  now: Date,
): Promise<ContentResult> {
  const db = getDb();

  const [row] = await db
    .select({
      title: articles.title,
      slug: articles.slug,
      excerpt: articles.excerpt,
      content: articles.content,
      publishedAt: articles.publishedAt,
    })
    .from(articles)
    .where(eq(articles.id, id))
    .limit(1);

  if (!row) return { ok: false, code: "not-found" };

  if (status === "published") {
    const blockers = articlePublishBlockers(row);
    if (blockers.length > 0) return { ok: false, code: "blocked", blockers };
  }

  const [updated] = await db
    .update(articles)
    .set({
      status,
      publishedAt: status === "published" ? (row.publishedAt ?? now) : row.publishedAt,
    })
    .where(eq(articles.id, id))
    .returning({ id: articles.id });

  return updated ? { ok: true, id: updated.id } : { ok: false, code: "not-found" };
}

/* -------------------------------------------------------------------- media */

export type MediaKind = "project" | "testimonial" | "article";

/**
 * Records an upload that has already been validated and written to storage.
 * The asset row and its owner are written in one batch, so a half-linked image
 * cannot exist. When a single-image owner replaces its image, the old file is
 * removed after the new path is stored.
 */
export async function recordUpload({
  kind,
  ownerId,
  filePath,
  fileSize,
  altText,
  width,
  height,
  displayOrder,
  now,
}: {
  kind: MediaKind;
  ownerId: string;
  filePath: string;
  fileSize: number;
  altText: string;
  width: number;
  height: number;
  displayOrder: number;
  now: Date;
}): Promise<ContentResult> {
  const db = getDb();
  const assetId = randomUUID();
  const asset = {
    id: assetId,
    filePath,
    fileType: "image",
    fileSize,
    altText,
    width,
    height,
    createdAt: now,
  };

  try {
    if (kind === "project") {
      const [project] = await db
        .select({ id: projects.id })
        .from(projects)
        .where(eq(projects.id, ownerId))
        .limit(1);
      if (!project) return { ok: false, code: "not-found" };

      const mediaId = randomUUID();
      await db.batch([
        db.insert(mediaAssets).values(asset),
        db.insert(projectMedia).values({
          id: mediaId,
          projectId: ownerId,
          filePath,
          mediaType: "image",
          altText,
          width,
          height,
          displayOrder,
          createdAt: now,
        }),
      ]);
      return { ok: true, id: mediaId };
    }

    if (kind === "testimonial") {
      const [row] = await db
        .select({ imagePath: testimonials.imagePath })
        .from(testimonials)
        .where(eq(testimonials.id, ownerId))
        .limit(1);
      if (!row) return { ok: false, code: "not-found" };

      await db.batch([
        db.insert(mediaAssets).values(asset),
        db.update(testimonials).set({ imagePath: filePath }).where(eq(testimonials.id, ownerId)),
      ]);

      if (row.imagePath && row.imagePath !== filePath) await removeUpload(row.imagePath);
      return { ok: true, id: assetId };
    }

    const [row] = await db
      .select({ coverImagePath: articles.coverImagePath })
      .from(articles)
      .where(eq(articles.id, ownerId))
      .limit(1);
    if (!row) return { ok: false, code: "not-found" };

    await db.batch([
      db.insert(mediaAssets).values(asset),
      db.update(articles).set({ coverImagePath: filePath }).where(eq(articles.id, ownerId)),
    ]);

    if (row.coverImagePath && row.coverImagePath !== filePath) {
      await removeUpload(row.coverImagePath);
    }
    return { ok: true, id: assetId };
  } catch {
    return { ok: false, code: "error" };
  }
}

/**
 * Deletes one project image: the row, its asset record and the file. Only the
 * imagery is ever hard-deleted; the project itself is archived.
 */
export async function deleteProjectMedia(mediaId: string): Promise<ContentResult> {
  const db = getDb();

  const [row] = await db
    .select({ filePath: projectMedia.filePath })
    .from(projectMedia)
    .where(eq(projectMedia.id, mediaId))
    .limit(1);

  if (!row) return { ok: false, code: "not-found" };

  try {
    await db.batch([
      db.delete(projectMedia).where(eq(projectMedia.id, mediaId)),
      db.delete(mediaAssets).where(eq(mediaAssets.filePath, row.filePath)),
    ]);
    await removeUpload(row.filePath);
    return { ok: true, id: mediaId };
  } catch {
    return { ok: false, code: "error" };
  }
}


