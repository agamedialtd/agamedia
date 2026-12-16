import { connection, NextResponse } from "next/server";

/**
 * Configuration check. Runs at request time (not prerendered) so the values
 * reflect the deployment rather than the build machine.
 * Never returns credentials, connection strings or environment values.
 */
export async function GET() {
  await connection();

  const checks = {
    app: "ok" as const,
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL ? "configured" : "default",
    database: process.env.DATABASE_URL ? "configured" : "not-configured",
    auth: process.env.AUTH_SECRET ? "configured" : "not-configured",
  };

  return NextResponse.json(
    {
      status: checks.app,
      service: "agamedia",
      checks,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
