// import { NextRequest, NextResponse } from 'next/server'
import { NextResponse } from 'next/server'
import NextAuth from "next-auth";
import authConfig from "../auth.config";
import {
    publicRoutes,
    authRoutes,
    apiAuthPrefix,
    DEFAULT_LOGIN_REDIRECT
} from '@/routes'
import { NextAuthRequest } from 'next-auth/lib';

const { auth } = NextAuth(authConfig);

export default auth((req: NextAuthRequest) => {
    const { nextUrl } = req;
    const isLoggedIn = !!req.auth;

    const host = req.headers.get('host') || ''
    const subdomainMatch = host.match(/^([^.]+)\.getelevyn\.com$/)

    // Handle subdomain rewriting first
    if (subdomainMatch && subdomainMatch[1] !== 'www' && !nextUrl.pathname.startsWith('/sites/') && !nextUrl.pathname.startsWith('/api') && !nextUrl.pathname.startsWith('/trpc')) {
        const subdomain = subdomainMatch[1]
        let rewritePath = `/sites/${subdomain}${nextUrl.pathname}`
        if (nextUrl.pathname === '/') {
            rewritePath = `/sites/${subdomain}`
        }

        console.log(`🔍 Middleware: Rewriting ${host}${nextUrl.pathname} to ${rewritePath}`)
        return NextResponse.rewrite(new URL(rewritePath, req.url))
    }

    // Standard auth logic for the main domain
    const isApiAuthRoute = nextUrl.pathname.startsWith(apiAuthPrefix);
    const isPublicRoute = publicRoutes.some(route =>
        route.endsWith('/**')
            ? nextUrl.pathname.startsWith(route.slice(0, -3))
            : route === nextUrl.pathname
    );
    const isAuthRoute = authRoutes.includes(nextUrl.pathname);

    if (isApiAuthRoute) {
        return;
    }

    if (isAuthRoute) {
        if (isLoggedIn) {
            return Response.redirect(new URL(DEFAULT_LOGIN_REDIRECT, nextUrl));
        }
        return;
    }

    const isTenantSite = nextUrl.pathname.startsWith("/sites/");
    if (!isLoggedIn && !isPublicRoute && !isTenantSite) {
        return NextResponse.redirect(new URL("/auth/login", nextUrl));
    }

    return;
})

export const config = {
    matcher: ['/((?!.+\\.[\\w]+$|_next).*)', '/', '/(api|trpc)(.*)'],
}
