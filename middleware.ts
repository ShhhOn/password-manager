import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

const protectedRoutes = ["/dashboard", "/vault", "/approvals", "/settings"];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isProtected = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );
  const session = req.auth as Record<string, unknown> | null;
  const awaiting2FA = session?.awaiting2FA === true;

  // If user has a partial session (awaiting 2FA), only allow /verify
  if (session && awaiting2FA) {
    if (pathname === "/verify") {
      return NextResponse.next();
    }
    // Block access to protected routes and redirect to verify
    if (isProtected || pathname === "/login" || pathname === "/register") {
      return NextResponse.redirect(new URL("/verify", req.url));
    }
  }

  // Protect app routes
  if (isProtected && !session) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect authenticated (fully verified) users away from auth pages
  if (session && !awaiting2FA && (pathname === "/login" || pathname === "/register" || pathname === "/verify")) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/vault/:path*",
    "/approvals/:path*",
    "/settings/:path*",
    "/login",
    "/register",
    "/verify",
  ],
};
