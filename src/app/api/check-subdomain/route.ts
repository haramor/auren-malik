import { NextRequest, NextResponse } from 'next/server'
import { serverSanityClient } from '@/lib/sanity'

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const subdomain = searchParams.get('subdomain')

        if (!subdomain) {
            return NextResponse.json({ error: 'Subdomain parameter required' }, { status: 400 })
        }

        // Validate subdomain format
        const subdomainRegex = /^[a-z0-9][a-z0-9-]*[a-z0-9]$|^[a-z0-9]$/
        if (!subdomainRegex.test(subdomain)) {
            return NextResponse.json({
                available: false,
                error: 'Invalid subdomain format. Use only lowercase letters, numbers, and hyphens.'
            })
        }

        // Check if subdomain already exists
        const existingSubdomain = await serverSanityClient.fetch(
            `*[_type == "site" && subdomain == $subdomain][0]`,
            { subdomain }
        )

        return NextResponse.json({
            available: !existingSubdomain,
            subdomain: subdomain
        })
    } catch (error) {
        console.error('Check subdomain error:', error)
        return NextResponse.json({ error: 'Failed to check subdomain' }, { status: 500 })
    }
} 