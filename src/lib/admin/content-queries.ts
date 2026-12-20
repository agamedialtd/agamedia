import "server-only";

import { asc, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { articles, projectMedia, projects, services, testimonials } from "@/db/schema";
import type { ContentStatus, PermissionStatus } from "./content-schema";

/**
 * Admin reads for content (Stage 13). These are the only queries that are
 * allowed to see drafts, and they are reachable only from gated pages and
 * actions. Nothing here is cached: an editor must see the row as it is.
 */

export type AdminProjectRow = {
  id: string;
  name: string;
  slug: string;
  status: ContentStatus;
  featured: boolean;
  displayOrder: number;
  updatedAt: Date;
  mediaCount: number;
};

export async function listProjectsAdmin(): Promise<AdminProjectRow[]> {
  return getDb()
    .select({
      id: projects.id,
      name: projects.name,
      slug: projects.slug,
      status: projects.status,
      featured: projects.featured,
      displayOrder: projects.displayOrder,
      updatedAt: projects.updatedAt,
      mediaCount: sql<number>`(select count(*) from ${projectMedia} where ${projectMedia.projectId} = ${projects.id})::int`,
    })
    .from(projects)
    .orderBy(asc(projects.displayOrder), asc(projects.name));
}

export type AdminProjectMediaRow = {
  id: string;
  filePath: string;
  mediaType: "image" | "video";
  altText: string;
  width: number | null;
  height: number | null;
  displayOrder: number;
};

export type ProjectEditRecord = {
  project: {
    id: string;
    name: string;
    slug: string;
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
    status: ContentStatus;
    displayOrder: number;
    updatedAt: Date;
  };
  media: AdminProjectMediaRow[];
};

export async function getProjectForEdit(id: string): Promise<ProjectEditRecord | null> {
  const db = getDb();
  const [project] = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
  if (!project) return null;

  const media = await db
    .select({
      id: projectMedia.id,
      filePath: projectMedia.filePath,
      mediaType: projectMedia.mediaType,
      altText: projectMedia.altText,
      width: projectMedia.width,
      height: projectMedia.height,
      displayOrder: projectMedia.displayOrder,
    })
    .from(projectMedia)
    .where(eq(projectMedia.projectId, id))
    .orderBy(asc(projectMedia.displayOrder), asc(projectMedia.createdAt));

  return { project, media };
}

export type AdminTestimonialRow = {
  id: string;
  quote: string;
  authorName: string;
  organisation: string | null;
  status: ContentStatus;
  permissionStatus: PermissionStatus;
  featured: boolean;
  displayOrder: number;
  projectName: string | null;
  serviceName: string | null;
};

export async function listTestimonialsAdmin(): Promise<AdminTestimonialRow[]> {
  return getDb()
    .select({
      id: testimonials.id,
      quote: testimonials.quote,
      authorName: testimonials.authorName,
      organisation: testimonials.organisation,
      status: testimonials.status,
      permissionStatus: testimonials.permissionStatus,
      featured: testimonials.featured,
      displayOrder: testimonials.displayOrder,
      projectName: projects.name,
      serviceName: services.name,
    })
    .from(testimonials)
    .leftJoin(projects, eq(testimonials.projectId, projects.id))
    .leftJoin(services, eq(testimonials.serviceId, services.id))
    .orderBy(asc(testimonials.displayOrder), asc(testimonials.authorName));
}

export type TestimonialEditRecord = {
  id: string;
  quote: string;
  authorName: string;
  authorRole: string | null;
  organisation: string | null;
  projectId: string | null;
  serviceId: string | null;
  imagePath: string | null;
  permissionStatus: PermissionStatus;
  featured: boolean;
  status: ContentStatus;
  displayOrder: number;
};

export async function getTestimonialForEdit(id: string): Promise<TestimonialEditRecord | null> {
  const [row] = await getDb()
    .select({
      id: testimonials.id,
      quote: testimonials.quote,
      authorName: testimonials.authorName,
      authorRole: testimonials.authorRole,
      organisation: testimonials.organisation,
      projectId: testimonials.projectId,
      serviceId: testimonials.serviceId,
      imagePath: testimonials.imagePath,
      permissionStatus: testimonials.permissionStatus,
      featured: testimonials.featured,
      status: testimonials.status,
      displayOrder: testimonials.displayOrder,
    })
    .from(testimonials)
    .where(eq(testimonials.id, id))
    .limit(1);

  return row ?? null;
}

export type AdminArticleRow = {
  id: string;
  title: string;
  slug: string;
  status: ContentStatus;
  publishedAt: Date | null;
  updatedAt: Date;
};

export async function listArticlesAdmin(): Promise<AdminArticleRow[]> {
  return getDb()
    .select({
      id: articles.id,
      title: articles.title,
      slug: articles.slug,
      status: articles.status,
      publishedAt: articles.publishedAt,
      updatedAt: articles.updatedAt,
    })
    .from(articles)
    .orderBy(desc(articles.updatedAt));
}

export type ArticleEditRecord = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  coverImagePath: string | null;
  category: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  status: ContentStatus;
  publishedAt: Date | null;
};

export async function getArticleForEdit(id: string): Promise<ArticleEditRecord | null> {
  const [row] = await getDb()
    .select({
      id: articles.id,
      title: articles.title,
      slug: articles.slug,
      excerpt: articles.excerpt,
      content: articles.content,
      coverImagePath: articles.coverImagePath,
      category: articles.category,
      seoTitle: articles.seoTitle,
      seoDescription: articles.seoDescription,
      status: articles.status,
      publishedAt: articles.publishedAt,
    })
    .from(articles)
    .where(eq(articles.id, id))
    .limit(1);

  return row ?? null;
}

export type Choice = { id: string; name: string; status?: ContentStatus };

export async function listProjectChoices(): Promise<Choice[]> {
  return getDb()
    .select({ id: projects.id, name: projects.name, status: projects.status })
    .from(projects)
    .orderBy(asc(projects.displayOrder), asc(projects.name));
}

export async function listServiceChoices(): Promise<Choice[]> {
  return getDb()
    .select({ id: services.id, name: services.name, status: services.status })
    .from(services)
    .orderBy(asc(services.displayOrder), asc(services.name));
}

