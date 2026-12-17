import { defineConfig } from "drizzle-kit";

/**
 * Used by `drizzle-kit generate` (offline) and, if ever needed, `push`/`studio`.
 * Applying migrations goes through `scripts/db-migrate.ts` so the Neon HTTP
 * driver and the .env.local loader are the same for every path.
 */
export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  strict: true,
  verbose: true,
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
});
