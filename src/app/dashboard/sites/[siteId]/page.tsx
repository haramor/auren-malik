'use client'

import { useEffect, useState, use } from 'react'
import { useRouter } from 'next/navigation'
import useCurrentUser from '@/hooks/useCurrentUser'
import { builderAPI } from '@/lib/api'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'

interface SiteDetailsPageProps {
  params: Promise<{
    siteId: string
  }>
}

export default function SiteDetailsPage({ params }: SiteDetailsPageProps) {
  const { siteId } = use(params)
  const router = useRouter()
  const user = useCurrentUser()
  const [site, setSite] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const loadSite = async () => {
    if (!user || !siteId) return
    
    try {
      const siteData = await builderAPI.getSite(siteId)
      setSite(siteData)
    } catch (error) {
      console.error('Failed to load site:', error)
      router.push('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const handleSetHomePage = async (pageId: string) => {
    try {
      setLoading(true)
      // First, unset any existing home page
      if (site?.pages) {
        for (const page of site.pages) {
          if (page.isHomePage && page._id !== pageId) {
            await builderAPI.updatePage(page._id, { isHomePage: false })
          }
        }
      }
      // Set the new home page
      await builderAPI.updatePage(pageId, { isHomePage: true })
      // Reload the site data
      await loadSite()
    } catch (err) {
      console.error('Error setting home page:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSite()
  }, [user, siteId, router])

  if (!user) {
    router.push('/auth/signin')
    return null
  }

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

  if (!site) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Site not found</h1>
          <Link href="/dashboard">
            <Button>← Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/dashboard" className="text-blue-600 hover:underline mb-2 inline-block">
              ← Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">{site.title}</h1>
            <p className="text-gray-600 mt-1">
              {site.isPublished ? (
                <a 
                  href={`https://${site.subdomain}.getelevyn.com`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline text-blue-600"
                >
                  {site.subdomain}.getelevyn.com
                </a>
              ) : (
                <span className="text-gray-500">{site.subdomain}.getelevyn.com</span>
              )}
            </p>
          </div>
          <div className="flex gap-3">
            <Link href={`/dashboard/sites/${siteId}/builder`}>
              <Button>
                Edit Site
              </Button>
            </Link>
            {site.isPublished && (
              <a
                href={`https://${site.subdomain}.getelevyn.com`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="outline">
                  View Live Site
                </Button>
              </a>
            )}
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">Site Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <p className="font-medium">
                    {site.isPublished ? (
                      <span className="text-green-600">Published</span>
                    ) : (
                      <span className="text-gray-600">Draft</span>
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Template</p>
                  <p className="font-medium capitalize">{site.template}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Created</p>
                  <p className="font-medium">{new Date(site.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Pages</p>
                  <p className="font-medium">{site.pages?.length || 0} pages</p>
                </div>
              </div>
              {site.description && (
                <div className="mt-4">
                  <p className="text-sm text-gray-600">Description</p>
                  <p className="mt-1">{site.description}</p>
                </div>
              )}
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Pages</h2>
                <Link href={`/dashboard/sites/${siteId}/builder`}>
                  <Button size="sm">
                    <Plus className="w-4 h-4 mr-1" />
                    Add Page
                  </Button>
                </Link>
              </div>
              
              {site.pages && site.pages.length > 0 ? (
                <div className="space-y-3">
                  {site.pages.map((page: any) => (
                    <div key={page._id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium">{page.title}</h3>
                            {page.isHomePage && (
                              <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                                Home Page
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600">/{page.slug?.current || page.slug}</p>
                          {page.description && (
                            <p className="text-sm text-gray-500 mt-1">{page.description}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {!page.isHomePage && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleSetHomePage(page._id)}
                              className="text-xs"
                            >
                              Set as Home
                            </Button>
                          )}
                          <Link href={`/dashboard/sites/${siteId}/builder`}>
                            <Button size="sm" variant="outline">
                              Edit
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500 mb-4">No pages yet</p>
                  <Link href={`/dashboard/sites/${siteId}/builder`}>
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Create Your First Page
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
          
          <div>
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <Link href={`/dashboard/sites/${siteId}/builder`} className="block">
                  <Button className="w-full justify-start">
                    🎨 Edit Design
                  </Button>
                </Link>
                <Link href={`/dashboard/sites/${siteId}/products`} className="block">
                  <Button variant="outline" className="w-full justify-start">
                    📦 Manage Products
                  </Button>
                </Link>
                {site.isPublished && (
                  <a
                    href={`https://${site.subdomain}.getelevyn.com`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                  >
                    <Button variant="outline" className="w-full justify-start">
                      👀 View Site
                    </Button>
                  </a>
                )}
                <Button variant="outline" className="w-full justify-start">
                  ⚙️ Site Settings
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  📊 Analytics
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 