import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getPublishedArticles, getPublishedProjects } from "@/content/repository";
import { serviceCategories } from "@/content/services";
import { absoluteUrl } from "@/lib/site";

/**
 * The public sitemap (Stage 16). Static routes are the ones that must never be
 * missing, so they are built without touching the database. Published case
 * studies and articles are added when the read path answers; if it does not
 * (a build or an outage without a database), the sitemap still serves the
 * static set rather than failing the route.
 *
 * `connection()` keeps the published list out of the build: slugs are read per
 * request, so a new case study appears without a redeploy.
 */
const staticRoutes: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "monthly", priority: 1 },
  { path: "/solutions", changeFrequency: "monthly", priority: 0.9 },
  { path: "/work", changeFrequency: "monthly", priority: 0.9 },
  { path: "/about", changeFrequency: "yearly", priority: 0.7 },
  { path: "/insights", changeFrequency: "weekly", priority: 0.7 },
  { path: "/start-a-project", changeFrequency: "yearly", priority: 0.8 },
  { path: "/assessment", changeFrequency: "yearly", priority: 0.6 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: absoluteUrl(route.path),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  for (const category of serviceCategories) {
    entries.push({
      url: absoluteUrl(`/solutions/${category.id}`),
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  try {
    const [projects, articles] = await Promise.all([
      getPublishedProjects(),
      getPublishedArticles(),
    ]);

    for (const project of projects) {
      entries.push({
        url: absoluteUrl(`/work/${project.slug}`),
        changeFrequency: "yearly",
        priority: 0.6,
      });
    }

    for (const article of articles) {
      entries.push({
        url: absoluteUrl(`/insights/${article.slug}`),
        lastModified: article.publishedAt,
        changeFrequency: "yearly",
        priority: 0.6,
      });
    }
  } catch {
    // Fixed message only: a driver error can echo connection details.
    console.error("sitemap: published content unavailable; serving the static routes only");
  }

  return entries;
}
