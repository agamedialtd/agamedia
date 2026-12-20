import { randomUUID } from "node:crypto";
import { eq, ilike } from "drizzle-orm";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { hashPassword } from "better-auth/crypto";
import { adminUsers, authAccounts, authUsers } from "@/db/schema";
import { loadEnvFile } from "@/lib/env-file";

/**
 * Provisions the first administrator (D85). Better Auth's sign-up route is
 * disabled, so accounts are created here, by an operator with database access,
 * and never by a public endpoint.
 *
 * Credentials are read from the environment, never from argv: a password on the
 * command line ends up in shell history and in process listings.
 *
 *   $env:ADMIN_EMAIL="you@example.com"
 *   $env:ADMIN_NAME="Your name"
 *   $env:ADMIN_PASSWORD="a long passphrase"
 *   npm run db:admin
 *
 * Re-running with the same email resets the password and keeps the account.
 */
async function main() {
  loadEnvFile();

  const url = process.env.DATABASE_URL;
  if (!url || url.trim().length === 0) {
    throw new Error("DATABASE_URL is not set. Add it to .env.local (see .env.example).");
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "AGA Media";

  if (!email || !email.includes("@")) {
    throw new Error("Set ADMIN_EMAIL to the administrator's email address.");
  }
  if (!password || password.length < 12) {
    throw new Error("Set ADMIN_PASSWORD to at least 12 characters (Better Auth's minimum).");
  }

  const db = drizzle(neon(url), { schema: { adminUsers, authUsers, authAccounts } });

  const existingAdmin = await db
    .select({ id: adminUsers.id })
    .from(adminUsers)
    .where(ilike(adminUsers.email, email))
    .limit(1);

  const existingAuth = await db
    .select({ id: authUsers.id })
    .from(authUsers)
    .where(eq(authUsers.email, email))
    .limit(1);

  const authUserId = existingAuth[0]?.id ?? randomUUID();
  const passwordHash = await hashPassword(password);

  if (existingAuth.length === 0) {
    await db.batch([
      db.insert(authUsers).values({ id: authUserId, name, email, emailVerified: true }),
      db.insert(authAccounts).values({
        id: randomUUID(),
        accountId: authUserId,
        providerId: "credential",
        userId: authUserId,
        password: passwordHash,
      }),
    ]);
  } else {
    const existingAccount = await db
      .select({ id: authAccounts.id })
      .from(authAccounts)
      .where(eq(authAccounts.userId, authUserId))
      .limit(1);

    if (existingAccount[0]) {
      await db
        .update(authAccounts)
        .set({ password: passwordHash, updatedAt: new Date() })
        .where(eq(authAccounts.id, existingAccount[0].id));
    } else {
      await db.insert(authAccounts).values({
        id: randomUUID(),
        accountId: authUserId,
        providerId: "credential",
        userId: authUserId,
        password: passwordHash,
      });
    }
  }

  if (existingAdmin[0]) {
    await db
      .update(adminUsers)
      .set({ authReference: authUserId, updatedAt: new Date() })
      .where(eq(adminUsers.id, existingAdmin[0].id));
    console.log(`Admin updated: ${email}`);
  } else {
    await db.insert(adminUsers).values({
      name,
      email,
      authReference: authUserId,
      role: "owner",
    });
    console.log(`Admin created: ${email}`);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
