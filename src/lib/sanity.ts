import { createClient } from '@sanity/client'

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'influencerdb'
const apiVersion = '2023-12-01'

// Public client — read-only (for use in client-side pages/components)
export const publicSanityClient = createClient({
    projectId,
    dataset,
    apiVersion,
    useCdn: true,
})

// Authenticated client — read+write (for use in server-side API routes)
export const serverSanityClient = createClient({
    projectId,
    dataset,
    apiVersion,
    token: process.env.SANITY_API_TOKEN || process.env.SANITY_API_KEY,
    useCdn: false, // Always false for fresh reads + writes
})
