import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { authCookiePrefix } from "@/lib/auth-cookie";

/**
 * The optimistic half of the admin gate (D83). `getSessionCookie` only reads a
 * cookie; it proves nothing. It exists so an unauthenticated request is
 * redirected before any admin HTML is generated, which is what the acceptance
 * asks for. The real check is `requireAdmin()` on the server, in the layout, in
 * every page and in every mutation.
 */
const publicPaths = ["/admin/login"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (publicPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`))) {
    return NextResponse.next();
  }

  if (!getSessionCookie(request, { cookiePrefix: authCookiePrefix })) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
