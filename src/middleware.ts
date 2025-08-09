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

// --- Simple in-memory rate limiter (per deployment instance) ---
// NOTE: For production scale move to Redis/Upstash.
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 10;

// Stricter rate limiting for testpage and image generation only
const TESTPAGE_RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const TESTPAGE_RATE_LIMIT_MAX_REQUESTS = 5; // More restrictive for testpage

type RateEntry = { count: number; expires: number };
const rateLimitStore = new Map<string, RateEntry>();
const testpageRateLimitStore = new Map<string, RateEntry>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);
  if (entry && entry.expires > now) {
    if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
      return true;
    }
    entry.count += 1;
    rateLimitStore.set(ip, entry);
    return false;
  }
  // new window
  rateLimitStore.set(ip, { count: 1, expires: now + RATE_LIMIT_WINDOW_MS });
  return false;
}

function isTestpageRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = testpageRateLimitStore.get(ip);
  if (entry && entry.expires > now) {
    if (entry.count >= TESTPAGE_RATE_LIMIT_MAX_REQUESTS) {
      return true;
    }
    entry.count += 1;
    testpageRateLimitStore.set(ip, entry);
    return false;
  }
  // new window
  testpageRateLimitStore.set(ip, { count: 1, expires: now + TESTPAGE_RATE_LIMIT_WINDOW_MS });
  return false;
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  // nextRequest ip field (requires middleware config in vercel edge runtime)
  // @ts-expect-error -- `ip` is available in edge runtime but not typed in NextRequest
  return req.ip || "unknown";
}

const mainDomainAuth = nextAuthHandler(async (req) => {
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

  // Admin route protection (both frontend and API)
  if (nextUrl.pathname.startsWith("/admin") || nextUrl.pathname.startsWith("/api/admin")) {
    if (!isLoggedIn) {
      if (nextUrl.pathname.startsWith("/api/admin")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      return NextResponse.redirect(new URL("/auth/login", nextUrl));
    }

    const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || '').split(',').filter(Boolean);
    const userEmail = req.auth?.user?.email;
    
    if (!userEmail || !ADMIN_EMAILS.includes(userEmail)) {
      if (nextUrl.pathname.startsWith("/api/admin")) {
        return NextResponse.json({ error: "Unauthorized: Admin access required" }, { status: 403 });
      }
      return NextResponse.redirect(new URL("/dashboard", nextUrl));
    }
  }

  const isTenantSite = nextUrl.pathname.startsWith("/sites/");
  if (!isLoggedIn && !isPublicRoute && !isTenantSite) {
    // protect all non-public, non-tenant routes
    return NextResponse.redirect(new URL("/auth/login", nextUrl));
  }

  return; // allow the request through
});

// Main middleware function to handle subdomain routing
export default async function middleware(
  req: NextRequest,
  ctx: unknown
) {
  const { pathname } = req.nextUrl;

  // Apply rate limiting to specific public APIs
  if (
    (pathname.startsWith("/api/stripe/checkout") ||
      pathname.startsWith("/api/image-gen") ||
      pathname.startsWith("/api/design-v2/generate-custom") ||
      pathname.startsWith("/api/design-v2/generate-element")) &&
    req.method === "POST"
  ) {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }
  }

  // Apply rate limiting specifically for testpage and image generation
  if (pathname === "/testpage" || (pathname.startsWith("/api/image-gen") && req.method === "POST")) {
    const ip = getClientIp(req);
    if (isTestpageRateLimited(ip)) {
      return NextResponse.json(
        { error: "Testpage rate limit exceeded. Please wait 5 minutes before trying again." },
        { status: 429 }
      );
    }
  }

  // Apply CSRF Origin check for checkout POSTs
  if (pathname.startsWith("/api/stripe/checkout") && req.method === "POST") {
    const origin = req.headers.get("origin") || "";
    const host = req.headers.get("host") || "";

    const isAllowed =
      // Allow same-origin (including sub-domains) in production
      origin.endsWith(`.${host}`) ||
      origin === `https://${host}` ||
      // Allow local dev
      origin.startsWith("http://localhost") ||
      origin.startsWith("http://127.0.0.1");

    if (!isAllowed) {
      return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    }
  }

  // Check if this is a public API route that should bypass auth
  // console.log("pathname", pathname);
  const PUBLIC_API_PREFIXES = [
    "/api/auth",
    "/api/health",
    "/api/sites/",
    "/api/products",
    "/api/search",
    "/api/cart",
    "/api/orders",
    "/api/stripe/checkout",
    "/api/stripe/webhook",
    "/api/stripe/connect-webhook",
    "/api/waitlist",
    "/api/check-subdomain",
    "/api/site-owner",
    "/api/instagram",      // optional
    "/api/image-gen",      // optional
  ];

  // Special handling for /api/builder - only public for subdomain requests
  if (pathname.startsWith("/api/builder")) {
    const url = new URL(req.url);
    const subdomain = url.searchParams.get('subdomain');
    // const siteId = url.searchParams.get('siteId');
    
    // If it's a subdomain request (public), allow it
    if (subdomain) {
      // console.log("🔍 Middleware: Allowing public subdomain request:", subdomain);
      return NextResponse.next();
    }
    
    // For all other /api/builder requests (siteId, pageId, etc.), require auth
    // console.log("🔍 Middleware: Requiring auth for builder request:", { siteId, pathname });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return mainDomainAuth(req, ctx as any);
  }

  // request is public if path starts with any prefix above
  const isPublicApiRoute = PUBLIC_API_PREFIXES.some(p => pathname.startsWith(p));

  // For non-public API routes, apply authentication checks
  if (pathname.startsWith("/api") && !isPublicApiRoute) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return mainDomainAuth(req, ctx as any);
  }

  // For public API routes, allow through with no auth
  if (pathname.startsWith("/api") && isPublicApiRoute) {
    return NextResponse.next();
  }

  const host = req.headers.get("host") || "";
  const subdomainMatch = host.match(/^([^.]+)\.auren\.co$/);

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

    // console.log(`🔍 Middleware: Rewriting ${host}${pathname} → ${rewritePath}`);
    return NextResponse.rewrite(new URL(rewritePath, req.url));
  }

  // otherwise—no subdomain—apply NextAuth
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return mainDomainAuth(req, ctx as any);
}

export const config = {
  matcher: [
    "/((?!.+\\.[\\w]+$|_next).*)", // everything except assets/_next
    "/",
    "/(api|trpc)(.*)",
  ],
};
