/**
 * Production environment preflight (Stage 17).
 *
 * Run it against the values the deployment will actually use: either export
 * them, or pull them from the project and point the script at the file.
 * Values are read, never printed.
 *
 *   vercel env pull .env.production.local
 *   npm run check:prod -- .env.production.local
 *
 * Exit code 1 on any blocking issue. Warnings are launch decisions, not errors.
 */

import { loadEnvFile } from "@/lib/env-file";
import { checkProductionEnv } from "@/lib/prod-env";

const file = process.argv[2];
if (file) {
  const keys = loadEnvFile(file);
  console.log(`Read ${file}: ${keys.length} keys (values not printed).`);
} else {
  console.log("Reading process.env only.");
  console.log("For a deployment, pull the project environment first:");
  console.log("  vercel env pull .env.production.local");
  console.log("  npm run check:prod -- .env.production.local");
}

const findings = checkProductionEnv(process.env);
const blocking = findings.filter((finding) => finding.level === "fail");
const warnings = findings.filter((finding) => finding.level === "warn");

console.log("");
for (const finding of blocking) console.log(`  FAIL  ${finding.key} ${finding.message}`);
for (const finding of warnings) console.log(`  WARN  ${finding.key} ${finding.message}`);
console.log("");

if (blocking.length > 0) {
  console.log(`${blocking.length} blocking issue(s) in the production environment.`);
  process.exit(1);
}

console.log(`No blocking issues. ${warnings.length} warning(s) to read before launch.`);
