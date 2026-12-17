import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { migrate } from "drizzle-orm/neon-http/migrator";
import { loadEnvFile } from "@/lib/env-file";

/**
 * Applies every migration in ./drizzle to the database in DATABASE_URL.
 * Run against a fresh branch first: `npm run db:migrate`.
 */
async function main() {
  loadEnvFile();

  const url = process.env.DATABASE_URL;
  if (!url || url.trim().length === 0) {
    throw new Error("DATABASE_URL is not set. Add it to .env.local (see .env.example).");
  }

  const db = drizzle(neon(url));
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("Migrations applied.");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
