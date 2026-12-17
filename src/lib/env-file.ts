import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Minimal .env reader for scripts that run outside Next (`db:migrate`,
 * `db:seed`). Next loads `.env.local` itself; this makes the same file work for
 * both. Deliberately small: no multiline values, no interpolation.
 */
export function parseEnvFile(rawSource: string): Record<string, string> {
  const result: Record<string, string> = {};
  /* Windows editors add a BOM; without stripping it the first key never matches. */
  const source = rawSource.replace(/^\uFEFF/, "");

  for (const rawLine of source.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const assignment = line.startsWith("export ") ? line.slice("export ".length) : line;
    const separator = assignment.indexOf("=");
    if (separator <= 0) continue;

    const key = assignment.slice(0, separator).trim();
    if (!key) continue;

    let value = assignment.slice(separator + 1).trim();
    const quoted =
      value.length >= 2 &&
      ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'")));
    if (quoted) value = value.slice(1, -1);

    result[key] = value;
  }

  return result;
}

/**
 * Loads a dotenv file into the given environment without overwriting values
 * that are already set. Returns the keys that were read — never their values.
 */
export function loadEnvFile(
  path = ".env.local",
  env: NodeJS.ProcessEnv = process.env,
): string[] {
  const absolute = resolve(process.cwd(), path);
  if (!existsSync(absolute)) return [];

  const parsed = parseEnvFile(readFileSync(absolute, "utf8"));
  for (const [key, value] of Object.entries(parsed)) {
    if (env[key] === undefined) env[key] = value;
  }

  return Object.keys(parsed);
}
