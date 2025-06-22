import { headers } from 'next/headers'
import { builderAPI } from '@/lib/api'
import PublicSiteClient from './client'
import type { Metadata } from 'next'

interface PublicSiteProps {
  params: Promise<{
    subdomain: string
  }>
}

export async function generateMetadata({ params }: PublicSiteProps): Promise<Metadata> {
  const { subdomain: paramSubdomain } = await params
  const headersList = await headers()
  const host = headersList.get('host') || ''
  
  let extractedSubdomain = ''
  if (host.includes('.getelevyn.com')) {
    const parts = host.split('.')
    if (parts.length >= 3 && parts[0] !== 'www') {
      extractedSubdomain = parts[0]
    }
  }
  
  const finalSubdomain = paramSubdomain || extractedSubdomain
  
  try {
    const site = await builderAPI.getSiteBySubdomain(finalSubdomain)
    const homePage = site.pages?.find((p: any) => p.isHomePage) || site.pages?.[0]
    
    return {
      title: homePage?.seoTitle || site.title || 'Site',
      description: homePage?.seoDescription || site.description || `Welcome to ${site.title}`,
    }
  } catch {
    return {
      title: 'Site',
      description: 'A beautiful site powered by Elevyn',
    }
  }
}

export default async function PublicSite({ params }: PublicSiteProps) {
  const { subdomain: paramSubdomain } = await params
  const headersList = await headers()
  const host = headersList.get('host') || ''
  
  // Extract subdomain from host header
  let extractedSubdomain = ''
  if (host.includes('.getelevyn.com')) {
    const parts = host.split('.')
    if (parts.length >= 3 && parts[0] !== 'www') {
      extractedSubdomain = parts[0]
    }
  }
  
  const finalSubdomain = paramSubdomain || extractedSubdomain
  
  console.log('🔍 Server-side subdomain extraction:')
  console.log('🔍 Param subdomain:', paramSubdomain)
  console.log('🔍 Host header:', host)
  console.log('🔍 Extracted subdomain:', extractedSubdomain)
  console.log('🔍 Final subdomain:', finalSubdomain)
  
  if (!finalSubdomain) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center max-w-md mx-auto p-8">
          <h1 className="text-2xl font-bold mb-4 text-gray-900">Site not found</h1>
          <p className="text-gray-600 mb-4">No subdomain detected.</p>
          <div className="mt-4 text-xs text-gray-500 bg-gray-100 p-4 rounded max-w-md">
            <p><strong>Server Debug Info:</strong></p>
            <p>Param Subdomain: {paramSubdomain || 'none'}</p>
            <p>Host Header: {host}</p>
            <p>Extracted Subdomain: {extractedSubdomain || 'none'}</p>
            <p>Final Subdomain: {finalSubdomain || 'none'}</p>
          </div>
          <a 
            href="https://getelevyn.com"
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 mt-4"
          >
            Go to Ave
          </a>
        </div>
      </div>
    )
  }
  
  // Fetch site data on server side
  let site = null
  let error = null
  
  try {
    site = await builderAPI.getSiteBySubdomain(finalSubdomain)
    console.log('🔍 Server-side site data:', site ? 'Found' : 'Not found')
  } catch (err) {
    console.error('🔍 Server-side site fetch error:', err)
    error = 'Site not found'
  }
  
  if (!site || !site.isPublished) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center max-w-md mx-auto p-8">
          <h1 className="text-2xl font-bold mb-4 text-gray-900">Site not found</h1>
          <p className="text-gray-600 mb-4">{error || 'This site is not available.'}</p>
          <div className="mt-4 text-xs text-gray-500 bg-gray-100 p-4 rounded">
            <p><strong>Server Debug Info:</strong></p>
            <p>Param Subdomain: {paramSubdomain || 'none'}</p>
            <p>Host Header: {host}</p>
            <p>Extracted Subdomain: {extractedSubdomain || 'none'}</p>
            <p>Final Subdomain: {finalSubdomain || 'none'}</p>
            <p>Site Found: {site ? 'Yes' : 'No'}</p>
            <p>Site Published: {site?.isPublished ? 'Yes' : 'No'}</p>
          </div>
          <a 
            href="https://getelevyn.com"
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 mt-4"
          >
            Go to Ave
          </a>
        </div>
      </div>
    )
  }
  
  // Find home page
  const homePage = site.pages?.find((p: any) => p.isHomePage) || site.pages?.[0]
  
  if (!homePage) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center max-w-md mx-auto p-8">
          <h1 className="text-2xl font-bold mb-4 text-gray-900">No pages found</h1>
          <p className="text-gray-600 mb-4">This site has no pages to display.</p>
          <a 
            href="https://getelevyn.com"
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 mt-4"
          >
            Go to Ave
          </a>
        </div>
      </div>
    )
  }
  
  // Pass data to client component for rendering
  return <PublicSiteClient site={site} homePage={homePage} subdomain={finalSubdomain} />
} 