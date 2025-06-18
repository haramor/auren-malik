"use client"

import { useState, useEffect } from 'react'
import { Site, builderAPI } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Plus, Edit, Trash2, Eye, Globe, Settings } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import useCurrentUser from '@/hooks/useCurrentUser'

export default function DashboardPage() {
  const user = useCurrentUser()
  const router = useRouter()
  const [sites, setSites] = useState<Site[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)

  // Create site form state
  const [newSite, setNewSite] = useState({
    title: '',
    subdomain: '',
    template: 'portfolio' as const,
    description: '',
    primaryColor: '#000000',
    secondaryColor: '#ffffff'
  })

  useEffect(() => {
    if (user) {
      loadSites()
    }
  }, [user])

  const loadSites = async () => {
    try {
      setLoading(true)
      setError(null)
      const sitesData = await builderAPI.getSites()
      setSites(sitesData)
    } catch (err) {
      setError('Failed to load sites')
      console.error('Error loading sites:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateSite = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setLoading(true)
      await builderAPI.createSite(newSite)
      setShowCreateForm(false)
      setNewSite({
        title: '',
        subdomain: '',
        template: 'portfolio',
        description: '',
        primaryColor: '#000000',
        secondaryColor: '#ffffff'
      })
      await loadSites()
    } catch (err) {
      setError('Failed to create site')
      console.error('Error creating site:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteSite = async (siteId: string, siteName: string) => {
    if (window.confirm(`Are you sure you want to delete "${siteName}"? This action cannot be undone.`)) {
      try {
        setLoading(true)
        await builderAPI.deleteSite(siteId)
        await loadSites()
      } catch (err) {
        setError('Failed to delete site')
        console.error('Error deleting site:', err)
      } finally {
        setLoading(false)
      }
    }
  }

  const handlePublishSite = async (siteId: string, currentStatus: boolean) => {
    try {
      setLoading(true)
      await builderAPI.updateSite(siteId, { isPublished: !currentStatus })
      await loadSites()
    } catch (err) {
      setError('Failed to update site')
      console.error('Error updating site:', err)
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-4">Please sign in to access the dashboard</h2>
          <Link href="/auth/login" className="text-blue-600 hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
              <p className="text-sm text-gray-600">Welcome back, {user.name}</p>
            </div>
            <div className="flex items-center gap-4">
              <Button
                onClick={() => setShowCreateForm(true)}
                className="flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                New Site
              </Button>
              <Link href="/" className="text-gray-600 hover:text-gray-900">
                ← Back to Home
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            {error}
          </div>
        )}

        {/* Create Site Form */}
        {showCreateForm && (
          <div className="mb-8 bg-white p-6 rounded-lg shadow-sm border">
            <h2 className="text-lg font-semibold mb-4">Create New Site</h2>
            <form onSubmit={handleCreateSite} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Site Title
                  </label>
                  <input
                    type="text"
                    value={newSite.title}
                    onChange={(e) => setNewSite({ ...newSite, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    placeholder="My Awesome Site"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subdomain
                  </label>
                  <div className="flex">
                    <input
                      type="text"
                      value={newSite.subdomain}
                      onChange={(e) => setNewSite({ ...newSite, subdomain: e.target.value.toLowerCase() })}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md"
                      placeholder="mysite"
                      pattern="[a-z0-9-]+"
                      required
                    />
                    <span className="px-3 py-2 bg-gray-100 border border-l-0 border-gray-300 rounded-r-md text-gray-600">
                      .ave.site
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Template
                </label>
                <select
                  value={newSite.template}
                  onChange={(e) => setNewSite({ ...newSite, template: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="portfolio">Portfolio</option>
                  <option value="blog">Blog</option>
                  <option value="business">Business</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={newSite.description}
                  onChange={(e) => setNewSite({ ...newSite, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  rows={3}
                  placeholder="Brief description of your site"
                />
              </div>

              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Creating...' : 'Create Site'}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Sites Grid */}
        {loading && sites.length === 0 ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading your sites...</p>
          </div>
        ) : sites.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🚀</div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">No sites yet</h2>
            <p className="text-gray-600 mb-6">Create your first site to get started</p>
            <Button onClick={() => setShowCreateForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Site
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sites.map((site) => (
              <div key={site._id} className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {site.title}
                      </h3>
                      <p className="text-sm text-gray-600 flex items-center">
                        <Globe className="w-4 h-4 mr-1" />
                        {site.subdomain}.ave.site
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        site.isPublished 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {site.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </div>
                  </div>

                  {site.description && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {site.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <span className="capitalize">{site.template}</span>
                    <span>{site.pageCount || 0} pages</span>
                  </div>
                </div>

                <div className="px-6 py-3 bg-gray-50 border-t flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Link href={`/builder?siteId=${site._id}`}>
                      <Button size="sm" variant="outline">
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                    </Link>
                    {site.isPublished && (
                      <a
                        href={`https://${site.subdomain}.ave.site`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button size="sm" variant="outline">
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                      </a>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handlePublishSite(site._id, site.isPublished)}
                      disabled={loading}
                    >
                      {site.isPublished ? 'Unpublish' : 'Publish'}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteSite(site._id, site.title)}
                      disabled={loading}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
