import { NextResponse, NextRequest } from "next/server";
import NextAuth from "next-auth";
import authConfig from "../auth.config";
import {
  publicRoutes,
  authRoutes,
  apiAuthPrefix,
  DEFAULT_LOGIN_REDIRECT,
} from "@/routes";

const { auth: nextAuthHandler } = NextAuth(authConfig);

const mainDomainAuth = nextAuthHandler((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;

  const isApiAuthRoute = nextUrl.pathname.startsWith(apiAuthPrefix);
  const isPublicRoute = publicRoutes.some((route) =>
    route.endsWith("/**")
      ? nextUrl.pathname.startsWith(route.slice(0, -3))
      : route === nextUrl.pathname
  );
  const isAuthRoute = authRoutes.includes(nextUrl.pathname);

  if (isApiAuthRoute) {
    return; // let NextAuth handle its own auth endpoints
  }

  if (isAuthRoute) {
    if (isLoggedIn) {
      return Response.redirect(new URL(DEFAULT_LOGIN_REDIRECT, nextUrl));
    }
    return; // show sign-in page
  }

  const isTenantSite = nextUrl.pathname.startsWith("/sites/");
  if (!isLoggedIn && !isPublicRoute && !isTenantSite) {
    // protect all non-public, non-tenant routes
    return NextResponse.redirect(new URL("/auth/login", nextUrl));
  }

  return; // allow the request through
});

// Main middleware function to handle subdomain routing
export default function middleware(
  req: NextRequest,
  ctx: any
) {
  const { pathname } = req.nextUrl;

  // Check if this is a public API route that should bypass auth
  // console.log("pathname", pathname);
  const isPublicApiRoute = pathname.startsWith("/api/sites/") || 
                          pathname.startsWith("/api/waitlist") ||
                          pathname.startsWith("/api/auth") ||
                          pathname === "/api/stripe/webhook" ||
                          pathname.startsWith("/api/orders");

  // For non-public API routes, apply authentication checks
  if (pathname.startsWith("/api") && !isPublicApiRoute) {
    return mainDomainAuth(req, ctx);
  }

  // For public API routes, allow through with no auth
  if (pathname.startsWith("/api") && isPublicApiRoute) {
    return NextResponse.next();
  }

  const host = req.headers.get("host") || "";
  const subdomainMatch = host.match(/^([^.]+)\.tryelevyn\.com$/);

  if (
    subdomainMatch &&
    subdomainMatch[1] !== "www" &&
    !pathname.startsWith("/sites/")
  ) {
    const subdomain = subdomainMatch[1];
    const rewritePath =
      pathname === "/"
        ? `/sites/${subdomain}`
        : `/sites/${subdomain}${pathname}`;

    console.log(`🔍 Middleware: Rewriting ${host}${pathname} → ${rewritePath}`);
    return NextResponse.rewrite(new URL(rewritePath, req.url));
  }

  // otherwise—no subdomain—apply NextAuth
  return mainDomainAuth(req, ctx);
}

export const config = {
  matcher: [
    "/((?!.+\\.[\\w]+$|_next).*)", // everything except assets/_next
    "/",
    "/(api|trpc)(.*)",
  ],
};
