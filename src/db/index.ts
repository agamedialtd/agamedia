import "server-only";

import { neon } from "@neondatabase/serverless";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import type { NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "@/db/schema";

export type Database = NeonHttpDatabase<typeof schema>;

let cached: Database | undefined;

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

/**
 * The pooled Neon HTTP driver. Server-only: `server-only` makes any client
 * import a build error, so the connection string can never reach the browser.
 */
export function getDb(): Database {
  if (cached) return cached;

  const url = process.env.DATABASE_URL;
  if (!url || url.trim().length === 0) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local and add it.");
  }

  cached = drizzle(neon(url), { schema });
  return cached;
}

export type DatabaseStatus = "ok" | "error" | "not-configured";

/**
 * Connectivity for /api/health. Returns a word, never the driver's error, the
 * host or any part of the connection string.
 */
export async function checkDatabase(): Promise<DatabaseStatus> {
  if (!isDatabaseConfigured()) return "not-configured";

  try {
    await getDb().execute(sql`select 1`);
    return "ok";
  } catch {
    return "error";
  }
}
