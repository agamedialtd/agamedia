/**
 * The session cookie prefix, shared by the Better Auth configuration and the
 * proxy. `getSessionCookie` looks for `better-auth.session_token` unless it is
 * told otherwise, so both sides read this constant rather than repeating the
 * string (D83).
 */
export const authCookiePrefix = "aga";
