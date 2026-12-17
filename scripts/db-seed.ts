import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { projects, services } from "@/db/schema";
import { projectSeed, serviceSeed } from "@/db/seed-data";
import { loadEnvFile } from "@/lib/env-file";

/**
 * Idempotent seed: re-running inserts nothing new because the conflict target is
 * the unique project slug. Never prints a connection string or row contents.
 */
async function main() {
  loadEnvFile();

  const url = process.env.DATABASE_URL;
  if (!url || url.trim().length === 0) {
    throw new Error("DATABASE_URL is not set. Add it to .env.local (see .env.example).");
  }

  const db = drizzle(neon(url));

  const projectsInserted = await db
    .insert(projects)
    .values(projectSeed)
    .onConflictDoNothing({ target: projects.slug })
    .returning({ slug: projects.slug });

  const servicesInserted = await db
    .insert(services)
    .values(serviceSeed)
    .onConflictDoNothing({ target: services.slug })
    .returning({ slug: services.slug });

  const projectRows = await db.select({ slug: projects.slug }).from(projects);
  const serviceRows = await db.select({ slug: services.slug }).from(services);

  console.log(
    `Seed complete: ${projectsInserted.length} projects inserted (${projectRows.length} total, all draft), ${servicesInserted.length} service categories inserted (${serviceRows.length} total, published).`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
