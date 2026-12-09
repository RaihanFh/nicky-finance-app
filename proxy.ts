import { NextResponse, type NextRequest } from "next/server";

import { auth } from "@/src/server/auth";

/**
 * Next.js 16 renamed middleware to proxy. This is the first of two checks: it
 * keeps signed-out visitors off the app pages. Every page and Server Action still
 * verifies the session itself (AUTH-5), because a proxy alone is not a guarantee.
 */
export default async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = await auth();

  const isPublic = pathname === "/login" || pathname.startsWith("/api/auth");

  if (!session?.user?.person && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = pathname === "/" ? "" : `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }

  if (session?.user?.person && pathname === "/login") {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
