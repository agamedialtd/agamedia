import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq, inArray } from "drizzle-orm";
import { articles, projects, services, testimonials } from "@/db/schema";
import {
  articleDemo,
  demoArticleSlugs,
  demoAuthorNames,
  projectDemo,
  testimonialDemo,
} from "@/db/demo-data";
import { loadEnvFile } from "@/lib/env-file";

/**
 * Preview content, not seed content. `db:demo` fills the five confirmed project
 * slugs with sample copy and adds three approved sample testimonials so every
 * template can be seen before real write-ups arrive. `db:demo:clear` returns the
 * database to five drafts and removes the sample quotes.
 *
 * Never prints a connection string or a row's text.
 */
async function main() {
  loadEnvFile();

  const url = process.env.DATABASE_URL;
  if (!url || url.trim().length === 0) {
    throw new Error("DATABASE_URL is not set. Add it to .env.local (see .env.example).");
  }

  const db = drizzle(neon(url));
  const slugs = projectDemo.map((project) => project.slug);
  const clearing = process.argv.includes("--clear");

  if (clearing) {
    await db.delete(testimonials).where(inArray(testimonials.authorName, demoAuthorNames));
    await db.delete(articles).where(inArray(articles.slug, demoArticleSlugs));
    await db
      .update(projects)
      .set({
        status: "draft",
        client: null,
        industry: null,
        category: null,
        summary: null,
        challenge: null,
        approach: null,
        solution: null,
        agaRole: null,
        deliverables: [],
        technologyStack: [],
        verifiedOutcomes: [],
        completionYear: null,
        featured: false,
      })
      .where(inArray(projects.slug, slugs));

    console.log("Demo content cleared: five projects back to draft, sample testimonials and articles removed.");
    return;
  }

  for (const demo of projectDemo) {
    await db
      .update(projects)
      .set({
        status: "published",
        client: demo.client,
        industry: demo.industry,
        category: demo.category,
        summary: demo.summary,
        challenge: demo.challenge,
        approach: demo.approach,
        solution: demo.solution,
        agaRole: demo.agaRole,
        deliverables: demo.deliverables,
        technologyStack: demo.technologyStack,
        verifiedOutcomes: demo.verifiedOutcomes,
        completionYear: demo.completionYear,
        featured: demo.featured,
      })
      .where(eq(projects.slug, demo.slug));
  }

  const ids = await db
    .select({ id: projects.id, slug: projects.slug })
    .from(projects)
    .where(inArray(projects.slug, slugs));
  const bySlug = new Map(ids.map((row) => [row.slug, row.id]));

  const serviceSlugs = testimonialDemo
    .map((testimonial) => testimonial.serviceSlug)
    .filter((slug): slug is string => Boolean(slug));
  const serviceIds = await db
    .select({ id: services.id, slug: services.slug })
    .from(services)
    .where(inArray(services.slug, serviceSlugs));
  const serviceBySlug = new Map(serviceIds.map((row) => [row.slug, row.id]));

  await db.delete(testimonials).where(inArray(testimonials.authorName, demoAuthorNames));
  await db.insert(testimonials).values(
    testimonialDemo.map((testimonial, index) => ({
      quote: testimonial.quote,
      authorName: testimonial.authorName,
      authorRole: testimonial.authorRole,
      organisation: testimonial.organisation,
      permissionStatus: "approved" as const,
      status: "published" as const,
      featured: testimonial.featured,
      displayOrder: index,
      projectId: testimonial.projectSlug ? bySlug.get(testimonial.projectSlug) ?? null : null,
      serviceId: testimonial.serviceSlug ? serviceBySlug.get(testimonial.serviceSlug) ?? null : null,
    })),
  );

  await db.delete(articles).where(inArray(articles.slug, demoArticleSlugs));
  await db.insert(articles).values(
    articleDemo.map((article) => ({
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      content: article.content,
      category: article.category,
      status: "published" as const,
      publishedAt: new Date(article.publishedAt),
    })),
  );

  console.log(
    `Demo content inserted: ${projectDemo.length} published projects, ${testimonialDemo.length} approved testimonials, ${articleDemo.length} published articles. Run npm run db:demo:clear to undo.`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
