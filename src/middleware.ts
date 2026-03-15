import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth(function middleware(req) {
  const session = req.auth;
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!session;

  // Already on the login page and not logged in → let through
  if (pathname.startsWith("/auth")) {
    if (isLoggedIn) {
      // Logged in user visiting /auth/login → send to dashboard
      return NextResponse.redirect(new URL("/", req.nextUrl));
    }
    return NextResponse.next();
  }

  // Protected routes: not logged in → send to login
  if (!isLoggedIn) {
    const loginUrl = new URL("/auth/login", req.nextUrl);
    // Avoid adding callbackUrl to prevent chained redirects
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
});

export const config = {
  /*
   * Match ONLY dashboard and root routes.
   * Explicitly exclude:
   *   - /auth/* (login page — handled above but belt-and-suspenders)
   *   - /api/*
   *   - /_next/* (Next.js internals)
   *   - Static files (favicon, icons, manifest, sw, etc.)
   */
  matcher: [
    "/",
    "/dashboard/:path*",
  ],
};
