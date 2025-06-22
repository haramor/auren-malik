import { createClient } from '@sanity/client'

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'
const apiVersion = '2023-12-01'

// Validate required environment variables
if (!projectId) {
    console.error('Missing NEXT_PUBLIC_SANITY_PROJECT_ID environment variable')
}

if (typeof window === 'undefined' && !process.env.SANITY_API_TOKEN) {
    console.error('Missing SANITY_API_TOKEN environment variable for server-side operations')
}

// Public client — read-only (for use in client-side pages/components)
export const publicSanityClient = createClient({
    projectId,
    dataset,
    apiVersion,
    useCdn: true,
})

// Authenticated client — read+write (for use in server-side API routes)
export const serverSanityClient = createClient({
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
    apiVersion: '2024-01-01',
    token: process.env.SANITY_API_TOKEN,
    useCdn: false,
})

export const clientSanityClient = createClient({
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
    apiVersion: '2024-01-01',
    useCdn: true,
})
