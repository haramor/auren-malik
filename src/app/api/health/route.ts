import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { auth } from '@/lib/auth'

export async function GET(_request: NextRequest) {
    try {
        const healthCheck = {
            timestamp: new Date().toISOString(),
            status: 'healthy',
            environment: process.env.NODE_ENV,
            checks: {
                databaseUrl: !!process.env.DATABASE_URL,
                directUrl: !!process.env.DIRECT_URL,
                authGoogleId: !!process.env.AUTH_GOOGLE_ID,
                authGoogleSecret: !!process.env.AUTH_GOOGLE_SECRET,
                nextAuthSecret: !!process.env.NEXTAUTH_SECRET,
                nextAuthUrl: !!process.env.NEXTAUTH_URL,
            },
            databaseConnection: false,
            authSession: false
        }

        // Test database connection
        try {
            await db.site.findFirst({
                orderBy: { createdAt: 'desc' },
                take: 1
            })
            healthCheck.databaseConnection = true
        } catch (dbError) {
            console.error('Database connection test failed:', dbError)
            healthCheck.databaseConnection = false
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
            healthCheck.checks.databaseUrl,
            healthCheck.checks.directUrl,
            healthCheck.databaseConnection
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
                databaseUrl: !!process.env.DATABASE_URL,
                directUrl: !!process.env.DIRECT_URL,
            }
        }, { status: 500 })
    }
} 