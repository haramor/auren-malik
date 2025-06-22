import { NextRequest, NextResponse } from 'next/server'
import NextAuth from "next-auth";
import authConfig from "../auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req: NextRequest) => {
    const host = req.headers.get('host') || ''
    const { pathname, search } = req.nextUrl

    console.log('🔍 Middleware: Processing request', {
        host,
        pathname,
        search
    })

    // Skip internal Next.js routes and API routes
    if (pathname.startsWith('/_next') ||
        pathname.startsWith('/api') ||
        pathname.startsWith('/favicon.ico') ||
        pathname.startsWith('/static')) {
        console.log('🔍 Middleware: Skipping internal route')
        return NextResponse.next()
    }

    // Check if this is a subdomain request (not www or main domain)
    const subdomainMatch = host.match(/^([^.]+)\.getelevyn\.com$/)

    if (subdomainMatch && subdomainMatch[1] !== 'www') {
        const subdomain = subdomainMatch[1]
        console.log('🔍 Middleware: Detected subdomain:', subdomain)

        // Create the rewrite destination
        let rewritePath: string
        if (pathname === '/') {
            rewritePath = `/sites/${subdomain}`
        } else {
            rewritePath = `/sites/${subdomain}${pathname}`
        }

        // Add search params if they exist
        const rewriteUrl = new URL(rewritePath + search, req.url)

        console.log('🔍 Middleware: Rewriting to:', rewritePath)
        return NextResponse.rewrite(rewriteUrl)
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
