import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

import { isPublicPath } from "@/lib/route-access";

/**
 * Optimistic auth gate: Better Auth's session cookie is checked for presence
 * only (no database call), as recommended by the Next.js/Better Auth docs.
 * The dashboard role checks and the Express API perform the authoritative
 * session/role verification.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (!getSessionCookie(request) && !isPublicPath(pathname)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Run on every page request except API routes, Next.js assets, metadata
     * files and static files (any path with a file extension).
     */
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\..*).*)",
  ],
};
