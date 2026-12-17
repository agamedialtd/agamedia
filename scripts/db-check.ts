import { neon } from "@neondatabase/serverless";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { loadEnvFile } from "@/lib/env-file";

/**
 * Read-only database report used by the Stage 5 and Stage 17 runbooks:
 * which tables exist, how many projects sit in each publication state, and
 * how many migrations have been recorded. Never prints row contents or PII.
 */
async function main() {
  loadEnvFile();

  const url = process.env.DATABASE_URL;
  if (!url || url.trim().length === 0) {
    throw new Error("DATABASE_URL is not set. Add it to .env.local (see .env.example).");
  }

  const db = drizzle(neon(url));

  const tables = (await db.execute(sql`
    select table_name
    from information_schema.tables
    where table_schema = 'public' and table_type = 'BASE TABLE'
    order by table_name
  `)) as unknown as { rows: Array<{ table_name: string }> };

  const statuses = (await db.execute(sql`
    select status, count(*)::int as count from project group by status order by status
  `)) as unknown as { rows: Array<{ status: string; count: number }> };

  const serviceStatuses = (await db.execute(sql`
    select status, count(*)::int as count from service group by status order by status
  `)) as unknown as { rows: Array<{ status: string; count: number }> };

  const migrations = (await db.execute(sql`
    select count(*)::int as count from drizzle.__drizzle_migrations
  `)) as unknown as { rows: Array<{ count: number }> };

  console.log(`tables (${tables.rows.length}): ${tables.rows.map((row) => row.table_name).join(", ")}`);
  for (const row of statuses.rows) console.log(`project ${row.status}: ${row.count}`);
  for (const row of serviceStatuses.rows) console.log(`service ${row.status}: ${row.count}`);
  console.log(`migrations recorded: ${migrations.rows[0]?.count ?? 0}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
