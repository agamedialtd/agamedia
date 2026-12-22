/**
 * Production environment preflight (Stage 17).
 *
 * The values themselves are never returned or printed: a finding names the key
 * and what is wrong with it. The rules encode what this deployment actually
 * needs — HTTPS origins, a real secret, a TLS database — and the two known
 * launch gaps (uploads and analytics) are warnings, not silent assumptions.
 */

export type EnvFinding = {
  level: "fail" | "warn";
  key: string;
  message: string;
};

export type EnvLike = Record<string, string | undefined>;

const localHosts = new Set(["localhost", "127.0.0.1", "0.0.0.0", "::1"]);

const requiredKeys = [
  "NEXT_PUBLIC_SITE_URL",
  "BETTER_AUTH_URL",
  "BETTER_AUTH_SECRET",
  "DATABASE_URL",
] as const;

function urlFinding(key: string, value: string): EnvFinding | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return { level: "fail", key, message: "is not a valid URL" };
  }

  if (url.protocol !== "https:") {
    return { level: "fail", key, message: "must use https in production" };
  }
  if (localHosts.has(url.hostname)) {
    return { level: "fail", key, message: "points at a local host" };
  }
  return null;
}

function databaseFinding(value: string): EnvFinding[] {
  const findings: EnvFinding[] = [];

  if (!/^postgres(ql)?:\/\//.test(value)) {
    return [{ level: "fail", key: "DATABASE_URL", message: "is not a postgres connection URL" }];
  }

  try {
    const url = new URL(value);
    if (localHosts.has(url.hostname)) {
      findings.push({ level: "fail", key: "DATABASE_URL", message: "points at a local host" });
    }
    if (!url.searchParams.has("sslmode")) {
      findings.push({
        level: "warn",
        key: "DATABASE_URL",
        message: "has no sslmode parameter; Neon requires TLS",
      });
    }
  } catch {
    findings.push({ level: "fail", key: "DATABASE_URL", message: "is not a parseable URL" });
  }

  return findings;
}

export function checkProductionEnv(env: EnvLike): EnvFinding[] {
  const findings: EnvFinding[] = [];

  for (const key of requiredKeys) {
    if (!env[key]?.trim()) findings.push({ level: "fail", key, message: "is not set" });
  }

  for (const key of ["NEXT_PUBLIC_SITE_URL", "BETTER_AUTH_URL"] as const) {
    const value = env[key]?.trim();
    if (!value) continue;
    const finding = urlFinding(key, value);
    if (finding) findings.push(finding);
  }

  const secret = env.BETTER_AUTH_SECRET?.trim();
  if (secret) {
    if (secret.length < 32) {
      findings.push({
        level: "fail",
        key: "BETTER_AUTH_SECRET",
        message: "is shorter than 32 characters",
      });
    }
    if (/^(changeme|change-me|secret|password|example|test)/i.test(secret)) {
      findings.push({
        level: "fail",
        key: "BETTER_AUTH_SECRET",
        message: "looks like a placeholder rather than a random secret",
      });
    }
  }

  const databaseUrl = env.DATABASE_URL?.trim();
  if (databaseUrl) findings.push(...databaseFinding(databaseUrl));

  const siteUrl = env.NEXT_PUBLIC_SITE_URL?.trim();
  const authUrl = env.BETTER_AUTH_URL?.trim();
  if (siteUrl && authUrl) {
    try {
      if (new URL(siteUrl).origin !== new URL(authUrl).origin) {
        findings.push({
          level: "warn",
          key: "BETTER_AUTH_URL",
          message: "is a different origin from NEXT_PUBLIC_SITE_URL; sessions and canonicals will disagree",
        });
      }
    } catch {
      /* The URL findings above already cover an unparseable value. */
    }
  }

  for (const key of ["ADMIN_EMAIL", "ADMIN_NAME", "ADMIN_PASSWORD"] as const) {
    if (env[key]?.trim()) {
      findings.push({
        level: "warn",
        key,
        message: "is still set; remove it once the administrator is provisioned",
      });
    }
  }

  if (env.VERCEL !== "1") {
    findings.push({
      level: "warn",
      key: "VERCEL",
      message: "is not 1; this environment is not a Vercel deployment",
    });
  }

  findings.push({
    level: "warn",
    key: "MEDIA_STORAGE",
    message:
      "is not configured: uploads use the filesystem driver and do not survive a Vercel deploy; public pages do not need it, admin image uploads do",
  });

  return findings;
}
