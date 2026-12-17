import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { projects } from "@/db/schema";
import { projectSeed } from "@/db/seed-data";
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

  const inserted = await db
    .insert(projects)
    .values(projectSeed)
    .onConflictDoNothing({ target: projects.slug })
    .returning({ slug: projects.slug });

  const rows = await db.select({ slug: projects.slug }).from(projects);

  console.log(
    `Seed complete: ${inserted.length} inserted, ${rows.length} projects in total (all draft).`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
