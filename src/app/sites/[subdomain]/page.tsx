'use client'

import { useEffect, use, useState } from 'react'
import { builderAPI } from '@/lib/api'
import { Section as SectionComponent } from '@/builder/components/section'

interface PublicSiteProps {
  params: Promise<{
    subdomain: string
  }>
}

export default function PublicSite({ params }: PublicSiteProps) {
  const { subdomain: paramSubdomain } = use(params)
  const [site, setSite] = useState<any>(null)
  const [homePage, setHomePage] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [debugInfo, setDebugInfo] = useState({
    paramSubdomain: '',
    extractedSubdomain: '',
    finalSubdomain: '',
    timestamp: '',
    hostname: '',
    pathname: ''
  })

  // Extract subdomain from hostname as fallback
  const extractSubdomainFromHostname = () => {
    if (typeof window === 'undefined') return null
    const hostname = window.location.hostname
    if (hostname.includes('.getelevyn.com')) {
      const parts = hostname.split('.')
      if (parts.length >= 3 && parts[0] !== 'www') {
        return parts[0]
      }
    }
    return null
  }

  useEffect(() => {
    const extractedSubdomain = extractSubdomainFromHostname()
    const finalSubdomain = paramSubdomain || extractedSubdomain || 'unknown'
    
    // Capture debug info
    setDebugInfo({
      paramSubdomain,
      extractedSubdomain: extractedSubdomain || 'none',
      finalSubdomain,
      timestamp: new Date().toISOString(),
      hostname: typeof window !== 'undefined' ? window.location.hostname : 'server',
      pathname: typeof window !== 'undefined' ? window.location.pathname : 'server'
    })

    const loadSite = async () => {
      try {
        setLoading(true)
        setError(null)
        
        console.log('🔍 Loading site for subdomain:', finalSubdomain)
        console.log('🔍 Param subdomain:', paramSubdomain)
        console.log('🔍 Extracted subdomain:', extractedSubdomain)
        
        if (!finalSubdomain || finalSubdomain === 'unknown') {
          setError('No subdomain found')
          return
        }
        
        const siteData = await builderAPI.getSiteBySubdomain(finalSubdomain)
        console.log('🔍 Site data received:', siteData)
        
        if (!siteData.isPublished) {
          setError('Site not published')
          return
        }
        
        setSite(siteData)
        
        // Find home page
        const home = siteData.pages?.find((p: any) => p.isHomePage) || siteData.pages?.[0]
        console.log('🔍 Home page found:', home)
        setHomePage(home)
      } catch (error) {
        console.error('🔍 Failed to load site:', error)
        setError('Site not found')
      } finally {
        setLoading(false)
      }
    }

    loadSite()
  }, [paramSubdomain])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p>Loading site...</p>
          <div className="mt-4 text-xs text-gray-500 bg-gray-100 p-4 rounded">
            <p><strong>Debug Info:</strong></p>
            <p>Param Subdomain: {debugInfo.paramSubdomain}</p>
            <p>Extracted Subdomain: {debugInfo.extractedSubdomain}</p>
            <p>Final Subdomain: {debugInfo.finalSubdomain}</p>
            <p>Hostname: {debugInfo.hostname}</p>
            <p>Pathname: {debugInfo.pathname}</p>
            <p>Timestamp: {debugInfo.timestamp}</p>
          </div>
        </div>
      </div>
    )
  }

  if (error || !site || !homePage) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Site not found</h1>
          <p className="text-gray-600 mb-4">{error || 'This site is not available.'}</p>
          
          <div className="mt-4 text-xs text-gray-500 bg-gray-100 p-4 rounded max-w-md">
            <p><strong>Debug Info:</strong></p>
            <p>Param Subdomain: {debugInfo.paramSubdomain}</p>
            <p>Extracted Subdomain: {debugInfo.extractedSubdomain}</p>
            <p>Final Subdomain: {debugInfo.finalSubdomain}</p>
            <p>Hostname: {debugInfo.hostname}</p>
            <p>Pathname: {debugInfo.pathname}</p>
            <p>Error: {error}</p>
            <p>Site found: {site ? 'Yes' : 'No'}</p>
            <p>Home page found: {homePage ? 'Yes' : 'No'}</p>
            <p>Timestamp: {debugInfo.timestamp}</p>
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

  return (
    <div className="min-h-screen">
      <head>
        <title>{homePage.seoTitle || site.title}</title>
        <meta name="description" content={homePage.seoDescription || `Welcome to ${site.title}`} />
      </head>
      
      {/* Render the page sections */}
      <div style={{ '--primary-color': site.primaryColor, '--secondary-color': site.secondaryColor } as any}>
        {homePage.sections?.map((section: any) => (
          <SectionComponent
            key={section._key}
            section={section}
            isPreview={true}
            primaryColor={site.primaryColor}
            secondaryColor={site.secondaryColor}
            isSelected={false}
            onSelect={() => {}}
          />
        ))}
        
        {/* Footer */}
        <footer className="bg-gray-900 text-white py-8 mt-16">
          <div className="max-w-6xl mx-auto px-4 text-center">
            <p className="text-sm opacity-75">
              Powered by <a href="https://getelevyn.com" className="hover:underline">Elevyn</a>
            </p>
          </div>
        </footer>
      </div>
    </div>
  )
} 