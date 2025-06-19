"use client"

import { useState, useEffect } from 'react'
import { Site, Page, Section, BuilderState, Template } from '@/types/builder'
import { Section as SectionComponent } from '@/builder/components/section'
import { SectionEditor } from '@/builder/components/section-editor'
import { templates, createSection, getTemplate } from '@/builder/utils'
import { builderAPI } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { 
  Eye, 
  Edit3, 
  Plus, 
  Save, 
  Settings, 
  Palette,
  Globe,
  Smartphone,
  Monitor,
  ArrowLeft
} from 'lucide-react'
import useCurrentUser from '@/hooks/useCurrentUser'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function Builder() {
  const user = useCurrentUser()
  const router = useRouter()
  const searchParams = useSearchParams()
  const siteId = searchParams.get('siteId')
  
  const [builderState, setBuilderState] = useState<BuilderState>({
    site: null,
    currentPage: null,
    selectedSection: null,
    isPreviewMode: false,
    isDragging: false
  })

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [devicePreview, setDevicePreview] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')

  // Load site data from Sanity
  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
      return
    }

    if (!siteId) {
      router.push('/dashboard')
      return
    }

    loadSiteData()
  }, [user, siteId])

  const loadSiteData = async () => {
    if (!siteId) return

    try {
      setIsLoading(true)
      setError(null)
      
      const site = await builderAPI.getSite(siteId)
      
      // Set current page to home page or first page
      let currentPage = site.pages?.find(p => p.isHomePage) || site.pages?.[0]
      
      // If no pages, create a default home page
      if (!currentPage && site.pages?.length === 0) {
        const portfolioTemplate = getTemplate(site.template)
        if (portfolioTemplate) {
          const homePageData = {
            title: 'Home',
            slug: 'home',
            sections: portfolioTemplate.defaultSections,
            isHomePage: true,
            seoTitle: site.title,
            seoDescription: site.description || `Welcome to ${site.title}`
          }
          
          currentPage = await builderAPI.createPage(siteId, homePageData)
          site.pages = [currentPage]
        }
      }

      setBuilderState({
        ...builderState,
        site,
        currentPage: currentPage || null
      })
    } catch (err) {
      setError('Failed to load site data')
      console.error('Error loading site:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSectionSelect = (sectionId: string) => {
    setBuilderState({
      ...builderState,
      selectedSection: sectionId
    })
  }

  const handleAddSection = (sectionType: Parameters<typeof createSection>[0]) => {
    if (!builderState.currentPage) return

    const newSection = createSection(sectionType)
    const updatedSections = [...builderState.currentPage.sections, newSection]
    
    const updatedPage = {
      ...builderState.currentPage,
      sections: updatedSections
    }

    setBuilderState({
      ...builderState,
      currentPage: updatedPage
    })
  }

  const handlePreviewToggle = () => {
    setBuilderState({
      ...builderState,
      isPreviewMode: !builderState.isPreviewMode
    })
  }

  const handleSave = async () => {
    if (!builderState.currentPage || !builderState.site) {
      alert('Nothing to save')
      return
    }

    setIsLoading(true)
    try {
      setError(null)
      
      // Update the current page
      await builderAPI.updatePage(builderState.currentPage._id, {
        sections: builderState.currentPage.sections
      })

      // Update site settings if they've changed
      await builderAPI.updateSite(builderState.site._id, {
        title: builderState.site.title,
        primaryColor: builderState.site.primaryColor,
        secondaryColor: builderState.site.secondaryColor
      })
      
      // Show success feedback
      alert('Site saved successfully!')
    } catch (err) {
      setError('Failed to save site')
      console.error('Save failed:', err)
      alert('Failed to save. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const getDeviceClass = () => {
    switch (devicePreview) {
      case 'mobile':
        return 'max-w-sm mx-auto'
      case 'tablet':
        return 'max-w-2xl mx-auto'
      default:
        return 'w-full'
    }
  }

  if (!user) return null

  if (isLoading && !builderState.site) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your site...</p>
        </div>
      </div>
    )
  }

  if (error && !builderState.site) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <Link href="/dashboard">
            <Button variant="outline">← Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
            </Link>
            <h1 className="text-xl font-semibold text-gray-900">
              {builderState.site?.title || 'Website Builder'}
            </h1>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <Globe className="w-4 h-4" />
              <span>{builderState.site?.subdomain}.ave.site</span>
            </div>
          </div>

          {error && (
            <div className="text-red-600 text-sm">
              {error}
            </div>
          )}

          <div className="flex items-center space-x-3">
            {/* Device Preview Selector */}
            <div className="flex items-center bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setDevicePreview('desktop')}
                className={`p-2 rounded ${devicePreview === 'desktop' ? 'bg-white shadow-sm' : ''}`}
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button
                onClick={() => setDevicePreview('tablet')}
                className={`p-2 rounded ${devicePreview === 'tablet' ? 'bg-white shadow-sm' : ''}`}
              >
                <Smartphone className="w-4 h-4 rotate-90" />
              </button>
              <button
                onClick={() => setDevicePreview('mobile')}
                className={`p-2 rounded ${devicePreview === 'mobile' ? 'bg-white shadow-sm' : ''}`}
              >
                <Smartphone className="w-4 h-4" />
              </button>
            </div>

            <Button
              variant="outline"
              onClick={handlePreviewToggle}
              className="flex items-center gap-2"
            >
              {builderState.isPreviewMode ? <Edit3 className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {builderState.isPreviewMode ? 'Edit' : 'Preview'}
            </Button>

            <div className="flex items-center gap-2">
              <Button
                onClick={handleSave}
                disabled={isLoading}
                className="flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                {isLoading ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        {!builderState.isPreviewMode && (
          <aside className="w-80 bg-white border-r border-gray-200 flex flex-col overflow-hidden">
            {/* Edit Section Panel */}
            {builderState.selectedSection ? (
              <div className="p-4 border-b border-gray-200 overflow-y-auto flex-1">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-semibold text-gray-900">Edit Section</h2>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setBuilderState({...builderState, selectedSection: null})}
                  >
                    ✕
                  </Button>
                </div>
                <SectionEditor 
                  section={builderState.currentPage?.sections.find(s => s._key === builderState.selectedSection)}
                  onUpdate={(updatedSection) => {
                    if (builderState.currentPage) {
                      const updatedSections = builderState.currentPage.sections.map(s => 
                        s._key === builderState.selectedSection ? updatedSection : s
                      )
                      setBuilderState({
                        ...builderState,
                        currentPage: {
                          ...builderState.currentPage,
                          sections: updatedSections
                        }
                      })
                    }
                  }}
                />
              </div>
            ) : (
              <div className="p-4 border-b border-gray-200">
                <h2 className="font-semibold text-gray-900 mb-3">Add Sections</h2>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    onClick={() => handleAddSection('hero')}
                    className="w-full justify-start"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Hero
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleAddSection('about')}
                    className="w-full justify-start"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    About
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleAddSection('services')}
                    className="w-full justify-start"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Services
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleAddSection('portfolio')}
                    className="w-full justify-start"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Portfolio
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleAddSection('testimonials')}
                    className="w-full justify-start"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Testimonials
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleAddSection('contact')}
                    className="w-full justify-start"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Contact
                  </Button>
                </div>
              </div>
            )}

            <div className="p-4 border-b border-gray-200">
              <h2 className="font-semibold text-gray-900 mb-3">Site Settings</h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Site Title
                  </label>
                  <input
                    type="text"
                    value={builderState.site?.title || ''}
                    onChange={(e) => {
                      if (builderState.site) {
                        setBuilderState({
                          ...builderState,
                          site: { ...builderState.site, title: e.target.value }
                        })
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    placeholder="Enter site title"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Primary Color
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      value={builderState.site?.primaryColor || '#000000'}
                      onChange={(e) => {
                        if (builderState.site) {
                          setBuilderState({
                            ...builderState,
                            site: { ...builderState.site, primaryColor: e.target.value }
                          })
                        }
                      }}
                      className="w-8 h-8 rounded border border-gray-300"
                    />
                    <span className="text-sm text-gray-600">
                      {builderState.site?.primaryColor || '#000000'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto">
              <h2 className="font-semibold text-gray-900 mb-3">Page Sections</h2>
              <div className="space-y-2">
                {builderState.currentPage?.sections.map((section) => (
                  <div
                    key={section._key}
                    className={`p-3 rounded-md border cursor-pointer ${
                      builderState.selectedSection === section._key
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => handleSectionSelect(section._key)}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm capitalize">
                        {section._type}
                      </span>
                      <Settings className="w-4 h-4 text-gray-400" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        )}

        {/* Main Canvas */}
        <main className="flex-1 overflow-auto bg-gray-100">
          <div className={`${getDeviceClass()} h-full`}>
            <div className="bg-white min-h-full shadow-lg">
              {builderState.currentPage?.sections.map((section) => (
                <SectionComponent
                  key={section._key}
                  section={section}
                  isPreview={builderState.isPreviewMode}
                  primaryColor={builderState.site?.primaryColor}
                  secondaryColor={builderState.site?.secondaryColor}
                  isSelected={builderState.selectedSection === section._key}
                  onSelect={handleSectionSelect}
                />
              ))}
              
              {/* Empty state */}
              {(!builderState.currentPage?.sections || builderState.currentPage.sections.length === 0) && (
                <div className="flex items-center justify-center h-screen">
                  <div className="text-center">
                    <div className="text-6xl mb-4">🎨</div>
                    <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                      Start Building Your Site
                    </h2>
                    <p className="text-gray-600 mb-6">
                      Add sections from the sidebar to get started
                    </p>
                    <Button
                      onClick={() => handleAddSection('hero')}
                      className="flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Hero Section
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
