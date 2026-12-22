import { describe, expect, it } from "vitest";
import { checkProductionEnv, type EnvFinding, type EnvLike } from "./prod-env";

const validEnv: EnvLike = {
  NEXT_PUBLIC_SITE_URL: "https://aga.example",
  BETTER_AUTH_URL: "https://aga.example",
  BETTER_AUTH_SECRET: "c2VjcmV0LWJ5dGVzLWZvci10aGUtcHJvZHVjdGlvbi1zaXRl",
  DATABASE_URL: "postgresql://user:pass@ep-example.eu-central-1.aws.neon.tech/neondb?sslmode=require",
  VERCEL: "1",
};

function forKey(findings: EnvFinding[], key: string): EnvFinding[] {
  return findings.filter((finding) => finding.key === key);
}

function withEnv(patch: EnvLike): EnvLike {
  return { ...validEnv, ...patch };
}

describe("checkProductionEnv", () => {
  it("accepts a complete production environment, with only the known media warning", () => {
    const findings = checkProductionEnv(validEnv);
    expect(findings.filter((finding) => finding.level === "fail")).toEqual([]);
    expect(findings.map((finding) => finding.key)).toEqual(["MEDIA_STORAGE"]);
  });

  it("fails for each required key that is missing", () => {
    const findings = checkProductionEnv({});
    for (const key of [
      "NEXT_PUBLIC_SITE_URL",
      "BETTER_AUTH_URL",
      "BETTER_AUTH_SECRET",
      "DATABASE_URL",
    ]) {
      expect(forKey(findings, key).some((finding) => finding.level === "fail")).toBe(true);
    }
  });

  it("fails for a local or plain-HTTP origin", () => {
    for (const value of ["http://aga.example", "https://localhost", "https://127.0.0.1"]) {
      const findings = checkProductionEnv(withEnv({ NEXT_PUBLIC_SITE_URL: value }));
      expect(forKey(findings, "NEXT_PUBLIC_SITE_URL")[0]?.level).toBe("fail");
    }
  });

  it("fails for a short or placeholder secret", () => {
    const short = checkProductionEnv(withEnv({ BETTER_AUTH_SECRET: "short" }));
    expect(forKey(short, "BETTER_AUTH_SECRET")[0]?.message).toContain("shorter than 32");

    const placeholder = checkProductionEnv(
      withEnv({ BETTER_AUTH_SECRET: "test-secret-that-is-definitely-long-enough-123" }),
    );
    expect(forKey(placeholder, "BETTER_AUTH_SECRET")[0]?.message).toContain("placeholder");
  });

  it("fails for a non-postgres or local database URL", () => {
    for (const value of ["mysql://user:pass@host/db", "postgresql://user:pass@localhost/db"]) {
      const findings = checkProductionEnv(withEnv({ DATABASE_URL: value }));
      expect(forKey(findings, "DATABASE_URL").some((finding) => finding.level === "fail")).toBe(true);
    }
  });

  it("warns, rather than fails, when sslmode is missing", () => {
    const findings = checkProductionEnv(
      withEnv({ DATABASE_URL: "postgresql://user:pass@ep-example.neon.tech/neondb" }),
    );
    expect(forKey(findings, "DATABASE_URL")).toEqual([
      { level: "warn", key: "DATABASE_URL", message: expect.stringContaining("sslmode") },
    ]);
  });

  it("warns when provisioning credentials are still present", () => {
    const findings = checkProductionEnv(withEnv({ ADMIN_PASSWORD: "a long passphrase" }));
    expect(forKey(findings, "ADMIN_PASSWORD")[0]?.level).toBe("warn");
  });

  it("warns when the origins disagree or the platform is not Vercel", () => {
    const findings = checkProductionEnv(
      withEnv({ BETTER_AUTH_URL: "https://auth.example", VERCEL: "0" }),
    );
    expect(forKey(findings, "BETTER_AUTH_URL")[0]?.message).toContain("different origin");
    expect(forKey(findings, "VERCEL")[0]?.level).toBe("warn");
  });

  it("never repeats a secret or a password in a finding", () => {
    const secret = "c2VjcmV0LWJ5dGVzLWZvci10aGUtcHJvZHVjdGlvbi1zaXRl";
    const database = "postgresql://user:pass@ep-example.neon.tech/neondb?sslmode=require";
    const findings = checkProductionEnv(
      withEnv({ BETTER_AUTH_SECRET: secret, DATABASE_URL: database, ADMIN_PASSWORD: "passphrase-value" }),
    );
    const printed = JSON.stringify(findings);
    expect(printed).not.toContain(secret);
    expect(printed).not.toContain("passphrase-value");
    expect(printed).not.toContain("user:pass");
  });
});
