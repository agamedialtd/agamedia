import { connection, NextResponse } from "next/server";
import { checkDatabase } from "@/db";

/**
 * Configuration and connectivity check. Runs at request time (not prerendered)
 * so the values reflect the deployment rather than the build machine.
 * Never returns credentials, connection strings, error text or environment
 * values — only the words "ok", "error" and "not-configured".
 */
export async function GET() {
  await connection();

  const database = await checkDatabase();

  const checks = {
    app: "ok" as const,
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL ? "configured" : "default",
    database,
    auth: process.env.BETTER_AUTH_SECRET ? "configured" : "not-configured",
  };

  // A configured-but-unreachable database is an outage; a missing one is the
  // expected state before Stage 5 credentials exist.
  const status = database === "error" ? 503 : 200;

  return NextResponse.json(
    {
      status: status === 200 ? "ok" : "degraded",
      service: "agamedia",
      checks,
    },
    { status, headers: { "cache-control": "no-store" } },
  );
}

