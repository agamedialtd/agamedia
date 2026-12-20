import "server-only";

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { getDb } from "@/db";
import { authAccounts, authSessions, authUsers, authVerifications } from "@/db/schema";
import { site } from "@/lib/site";
import { authCookiePrefix } from "@/lib/auth-cookie";

/**
 * Better Auth, self-hosted with the Drizzle adapter (D71, D79).
 *
 * - `disableSignUp` is the only account-creation gate: accounts are provisioned
 *   by `npm run db:admin`, never by a public endpoint.
 * - Sessions last eight hours and refresh hourly. Cookie caching is off so a
 *   revoked session stops working immediately instead of at the next refresh.
 * - The adapter runs without transactions because the Neon HTTP driver has no
 *   interactive transaction; Better Auth executes its statements sequentially.
 */
const baseURL = process.env.BETTER_AUTH_URL ?? site.url;
const isProduction = process.env.NODE_ENV === "production";

export const auth = betterAuth({
  appName: site.name,
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(getDb(), {
    provider: "pg",
    transaction: false,
    schema: {
      user: authUsers,
      session: authSessions,
      account: authAccounts,
      verification: authVerifications,
    },
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 12,
    maxPasswordLength: 200,
    autoSignIn: true,
  },
  session: {
    expiresIn: 60 * 60 * 8,
    updateAge: 60 * 60,
    cookieCache: { enabled: false },
  },
  advanced: {
    useSecureCookies: isProduction,
    cookiePrefix: authCookiePrefix,
    defaultCookieAttributes: {
      httpOnly: true,
      sameSite: "lax",
      secure: isProduction,
      path: "/",
    },
  },
  trustedOrigins: [baseURL, site.url],
  /* Must stay last: without it Better Auth cannot write its cookie from a
     Server Action, and sign-in would create a session nobody receives (D84). */
  plugins: [nextCookies()],
});
