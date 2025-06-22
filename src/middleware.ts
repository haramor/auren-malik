import { NextRequest, NextResponse } from 'next/server'
import NextAuth from "next-auth";
import authConfig from "../auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req: NextRequest) => {
    const url = req.nextUrl.clone()
    const host = req.headers.get('host') || ''

    console.log('🔍 Middleware: Processing request', {
        host,
        pathname: url.pathname,
        search: url.search
    })

    // Skip internal Next.js routes and API routes
    if (url.pathname.startsWith('/_next') ||
        url.pathname.startsWith('/api') ||
        url.pathname.startsWith('/favicon.ico') ||
        url.pathname.startsWith('/static')) {
        console.log('🔍 Middleware: Skipping internal route')
        return NextResponse.next()
    }

    // Check if this is a subdomain request (not www or main domain)
    const subdomainMatch = host.match(/^([^.]+)\.getelevyn\.com$/)

    if (subdomainMatch && subdomainMatch[1] !== 'www') {
        const subdomain = subdomainMatch[1]
        console.log('🔍 Middleware: Detected subdomain:', subdomain)

        // Rewrite to the sites route
        if (url.pathname === '/') {
            url.pathname = `/sites/${subdomain}`
        } else {
            url.pathname = `/sites/${subdomain}${url.pathname}`
        }

        console.log('🔍 Middleware: Rewriting to:', url.pathname)
        return NextResponse.rewrite(url)
    }

    console.log('🔍 Middleware: No subdomain detected, continuing normally')
    return NextResponse.next()
})

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!_next/static|_next/image|favicon.ico).*)',
    ],
}
