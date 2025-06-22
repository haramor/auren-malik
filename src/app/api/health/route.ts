import { NextRequest, NextResponse } from 'next/server'
import { serverSanityClient } from '@/lib/sanity'
import { auth } from '@/lib/auth'

export async function GET(_request: NextRequest) {
    try {
        const healthCheck = {
            timestamp: new Date().toISOString(),
            status: 'healthy',
            environment: process.env.NODE_ENV,
            checks: {
                sanityProjectId: !!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
                sanityApiToken: !!process.env.SANITY_API_TOKEN,
                sanityDataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
                authGoogleId: !!process.env.AUTH_GOOGLE_ID,
                authGoogleSecret: !!process.env.AUTH_GOOGLE_SECRET,
                nextAuthSecret: !!process.env.NEXTAUTH_SECRET,
                nextAuthUrl: !!process.env.NEXTAUTH_URL,
            },
            sanityConnection: false,
            authSession: false
        }

        // Test Sanity connection
        try {
            await serverSanityClient.fetch('*[_type == "site"] | order(_createdAt desc) [0..0]')
            healthCheck.sanityConnection = true
        } catch (sanityError) {
            console.error('Sanity connection test failed:', sanityError)
            healthCheck.sanityConnection = false
        }

        // Test auth session (if user is logged in)
        try {
            const session = await auth()
            healthCheck.authSession = !!session?.user?.id
        } catch (authError) {
            console.error('Auth session test failed:', authError)
            healthCheck.authSession = false
        }

        // Set overall status
        const criticalChecks = [
            healthCheck.checks.sanityProjectId,
            healthCheck.checks.sanityApiToken,
            healthCheck.sanityConnection
        ]

        if (criticalChecks.some(check => !check)) {
            healthCheck.status = 'unhealthy'
        }

        return NextResponse.json(healthCheck, {
            status: healthCheck.status === 'healthy' ? 200 : 503
        })
    } catch (error) {
        console.error('Health check error:', error)
        return NextResponse.json({
            timestamp: new Date().toISOString(),
            status: 'error',
            error: error instanceof Error ? error.message : 'Unknown error',
            checks: {
                sanityProjectId: !!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
                sanityApiToken: !!process.env.SANITY_API_TOKEN,
            }
        }, { status: 500 })
    }
} 