import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

/** Better Auth's own endpoints: sign in, sign out, session. Nothing custom. */
export const { GET, POST } = toNextJsHandler(auth);
