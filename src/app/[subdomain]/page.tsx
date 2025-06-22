'use client'

import { useRouter } from 'next/navigation'
import { useEffect, use, useState } from 'react'
import { builderAPI } from '@/lib/api'
import { Section as SectionComponent } from '@/builder/components/section'

interface PublicSiteProps {
  params: Promise<{
    subdomain: string
  }>
}

export default function PublicSite({ params }: PublicSiteProps) {
  const { subdomain } = use(params)
  const router = useRouter()
  const [site, setSite] = useState<any>(null)
  const [homePage, setHomePage] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadSite = async () => {
      try {
        setLoading(true)
        setError(null)
        
        const siteData = await builderAPI.getSiteBySubdomain(subdomain)
        
        if (!siteData.isPublished) {
          setError('Site not published')
          return
        }
        
        setSite(siteData)
        
        // Find home page
        const home = siteData.pages?.find((p: any) => p.isHomePage) || siteData.pages?.[0]
        setHomePage(home)
      } catch (error) {
        console.error('Failed to load site:', error)
        setError('Site not found')
      } finally {
        setLoading(false)
      }
    }

    loadSite()
  }, [subdomain])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p>Loading site...</p>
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
          <button 
            onClick={() => router.push('/')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Go to Ave
          </button>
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
            siteId={site._id}
          />
        ))}
        
        {/* Footer */}
        <footer className="bg-gray-900 text-white py-8 mt-16">
          <div className="max-w-6xl mx-auto px-4 text-center">
            <p className="text-sm opacity-75">
              Powered by <a href="https://ave-main.vercel.app" className="hover:underline">Ave</a>
            </p>
          </div>
        </footer>
      </div>
    </div>
  )
} 