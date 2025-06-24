'use client'

import { useState, useEffect, useCallback, use } from 'react'
import { BuilderState } from '@/types/builder'
import { Section as SectionComponent } from '@/builder/components/section'
import { SectionEditor } from '@/builder/components/section-editor'
import { createSection, getTemplate, generateSectionKey, getTemplateSections } from '@/builder/utils'
import { builderAPI } from '@/lib/api'
import { Button } from '@/components/ui/button'
// Using native select for now
import { 
  Eye, 
  Edit3, 
  Plus, 
  Save, 
  Settings,
  Globe,
  Smartphone,
  Monitor,
  ArrowLeft,
  Trash2,
  Copy,
  GripVertical,
} from 'lucide-react'
import useCurrentUser from '@/hooks/useCurrentUser'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import {
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

interface BuilderPageProps {
  params: Promise<{
    siteId: string
  }>
}

// Sortable Section Item Component
function SortableSectionItem({ 
  section, 
  isSelected, 
  onSelect, 
  onDuplicate, 
  onDelete 
}: {
  section: any
  isSelected: boolean
  onSelect: (key: string) => void
  onDuplicate: (key: string) => void
  onDelete: (key: string) => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section._key })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group p-3 rounded-md border ${
        isSelected
          ? 'border-blue-500 bg-blue-50'
          : 'border-gray-200 hover:border-gray-300'
      } ${isDragging ? 'shadow-lg' : ''}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 flex-1">
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-gray-200 text-gray-500 hover:text-gray-700"
            title="Drag to reorder"
          >
            <GripVertical className="w-4 h-4" />
          </div>
          <div 
            className="flex-1 cursor-pointer"
            onClick={() => onSelect(section._key)}
          >
            <span className="font-medium text-sm capitalize">
              {section._type}
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation()
              onSelect(section._key)
            }}
            className="p-1 rounded hover:bg-gray-200 text-gray-500 hover:text-gray-700"
            title="Edit section"
          >
            <Settings className="w-3 h-3" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onDuplicate(section._key)
            }}
            className="p-1 rounded hover:bg-gray-200 text-gray-500 hover:text-gray-700"
            title="Duplicate section"
          >
            <Copy className="w-3 h-3" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onDelete(section._key)
            }}
            className="p-1 rounded hover:bg-red-100 text-gray-500 hover:text-red-600"
            title="Delete section"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default function BuilderPage({ params }: BuilderPageProps) {
  const { siteId } = use(params)
  const user = useCurrentUser()
  const router = useRouter()
  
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

  // Function to fix duplicate section keys
  const fixDuplicateKeys = (sections: any[]) => {
    const usedKeys = new Set<string>()
    return sections.map(section => {
      if (usedKeys.has(section._key)) {
        console.warn(`🔧 Fixing duplicate key: ${section._key}`)
        const newKey = generateSectionKey()
        usedKeys.add(newKey)
        return { ...section, _key: newKey }
      }
      usedKeys.add(section._key)
      return section
    })
  }

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const loadSiteData = useCallback(async () => {
    if (!siteId) return

    try {
      setIsLoading(true)
      setError(null)
      
      const site = await builderAPI.getSite(siteId)
      // Deep clone sections of each page to avoid shared references (e.g., selectedProducts arrays)
      // Also fix any duplicate section keys
      if (site.pages && Array.isArray(site.pages)) {
        site.pages = site.pages.map((page: any) => ({
          ...page,
          sections: fixDuplicateKeys((page.sections || []).map((sec: any) => JSON.parse(JSON.stringify(sec))))
        }))
      }
      console.log('🔍 LOAD: Site fetched:', site._id)
      console.log('🔍 LOAD: Site pages count:', site.pages?.length)
      console.log('🔍 LOAD: Site pages:', site.pages?.map(p => ({ id: p._id, title: p.title, isHome: p.isHomePage })))
      
      // Set current page to home page or first page
      let currentPage = site.pages?.find(p => p.isHomePage) || site.pages?.[0]
      console.log('🔍 LOAD: Current page selected:', currentPage?._id, currentPage?.title)
      console.log('🔍 LOAD: Current page sections count:', currentPage?.sections?.length)
      
      // If no pages, create a default home page
      if (!currentPage && site.pages?.length === 0) {
        console.log('🔍 LOAD: No pages found, creating default home page')
        console.log('🔍 LOAD: Site object pages refs:', site.pages)
        
        // Double check - don't create if there are already page references in the site
        // This prevents duplicate page creation when the query fails to load existing pages
        if (site.pages && Array.isArray(site.pages) && site.pages.length > 0) {
          console.log('🔍 LOAD: Site has page references but query returned empty - skipping page creation')
          setError('Unable to load existing pages. Please refresh the page.')
          return
        }
        
        const portfolioTemplate = getTemplate(site.template)
        if (portfolioTemplate) {
          const homePageData = {
            title: 'Home',
            slug: 'home',
            sections: getTemplateSections(site.template),
            isHomePage: true,
            seoTitle: site.title,
            seoDescription: site.description || `Welcome to ${site.title}`
          }
          
          currentPage = await builderAPI.createPage(siteId, homePageData)
          console.log('🔍 LOAD: Created new home page:', currentPage._id)
          site.pages = [currentPage]
        }
      }

      setBuilderState(prevState => ({
        ...prevState,
        site,
        currentPage: currentPage || null
      }))
    } catch (err) {
      setError('Failed to load site data')
      console.error('Error loading site:', err)
    } finally {
      setIsLoading(false)
    }
  }, [siteId])

  // Load site data
  useEffect(() => {
    if (!user) {
      router.push('/auth/signin')
      return
    }

    if (!siteId) {
      router.push('/dashboard')
      return
    }

    loadSiteData()
  }, [user, siteId, loadSiteData, router])

  const handleSectionSelect = (sectionId: string) => {
    setBuilderState({
      ...builderState,
      selectedSection: sectionId
    })
  }

  const handleAddSection = (sectionType: Parameters<typeof createSection>[0]) => {
    if (!builderState.currentPage) return

    const newSection = createSection(sectionType)
    console.log('🆕 Creating new section:', sectionType)
    console.log('🆕 New section data:', newSection)
    
    const updatedSections = [...builderState.currentPage.sections, newSection]
    console.log('🆕 Updated sections array:', updatedSections)
    console.log('🆕 Updated sections count:', updatedSections.length)
    
    const updatedPage = {
      ...builderState.currentPage,
      sections: updatedSections
    }

    setBuilderState({
      ...builderState,
      currentPage: updatedPage
    })
  }

  const handleDeleteSection = (sectionKey: string) => {
    if (!builderState.currentPage) return

    // Confirm deletion
    // const section = builderState.currentPage.sections.find(s => s._key === sectionKey)
    // const sectionName = section?._type || 'section'
    
    // if (!confirm(`Are you sure you want to delete this ${sectionName} section? This action cannot be undone.`)) {
    //   return
    // }

    console.log('🗑️ Deleting section:', sectionKey)
    
    const updatedSections = builderState.currentPage.sections.filter(s => s._key !== sectionKey)
    console.log('🗑️ Updated sections after deletion:', updatedSections.length)
    
    const updatedPage = {
      ...builderState.currentPage,
      sections: updatedSections
    }

    // Clear selection if deleted section was selected
    const newSelectedSection = builderState.selectedSection === sectionKey ? null : builderState.selectedSection

    setBuilderState({
      ...builderState,
      currentPage: updatedPage,
      selectedSection: newSelectedSection
    })
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (!builderState.currentPage || !over || active.id === over.id) {
      return
    }

    const sections = builderState.currentPage.sections
    const oldIndex = sections.findIndex(section => section._key === active.id)
    const newIndex = sections.findIndex(section => section._key === over.id)

    if (oldIndex !== -1 && newIndex !== -1) {
      const reorderedSections = arrayMove(sections, oldIndex, newIndex)
      
      console.log('🔄 Reordering sections:', {
        from: oldIndex,
        to: newIndex,
        activeId: active.id,
        overId: over.id
      })

      setBuilderState({
        ...builderState,
        currentPage: {
          ...builderState.currentPage,
          sections: reorderedSections
        }
      })
    }
  }

  const handleDuplicateSection = (sectionKey: string) => {
    setBuilderState(prevState => {
      if (!prevState.currentPage || !prevState.currentPage.sections) return prevState

      const sections = prevState.currentPage.sections
      const sectionIndex = sections.findIndex(s => s._key === sectionKey)
      if (sectionIndex === -1) return prevState

      const originalSection = sections[sectionIndex]
      // Deep clone the section to avoid shared references (especially for arrays like selectedProducts)
      const newSection = {
        ...JSON.parse(JSON.stringify(originalSection)),
        // Ensure a new unique key is generated for the duplicated section
        _key: generateSectionKey()
      }

      const newSections = [
        ...sections.slice(0, sectionIndex + 1),
        newSection,
        ...sections.slice(sectionIndex + 1)
      ]

      return {
        ...prevState,
        currentPage: {
          ...prevState.currentPage,
          sections: newSections
        },
        // Select the new section for immediate editing
        selectedSection: newSection._key
      }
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
      
      console.log('=== SAVE DEBUG INFO ===')
      console.log('Saving page ID:', builderState.currentPage._id)
      console.log('Page sections count:', builderState.currentPage.sections.length)
      console.log('Page title:', builderState.currentPage.title)
      console.log('Page slug:', builderState.currentPage.slug)
      console.log('🔍 SAVE: Current page object:', {
        id: builderState.currentPage._id,
        title: builderState.currentPage.title,
        isHomePage: builderState.currentPage.isHomePage,
        sectionsCount: builderState.currentPage.sections.length
      })
      console.log('📋 All sections being saved:')
      builderState.currentPage.sections.forEach((section, index) => {
        const sectionWithTitle = section as { title?: string; headline?: string; content?: string; subheadline?: string }
        console.log(`  Section ${index + 1}:`, {
          _key: section._key,
          _type: section._type,
          title: sectionWithTitle.title || sectionWithTitle.headline || 'No title',
          hasContent: !!(sectionWithTitle.content || sectionWithTitle.subheadline)
        })
      })
      
      // Update the current page
      let updatedPage
      try {
        const pageUpdateData = {
          sections: builderState.currentPage.sections,
          title: builderState.currentPage.title,
          slug: typeof builderState.currentPage.slug === 'string' 
            ? builderState.currentPage.slug 
            : builderState.currentPage.slug.current,
          description: builderState.currentPage.description,
          seoTitle: builderState.currentPage.seoTitle,
          seoDescription: builderState.currentPage.seoDescription,
          isHomePage: builderState.currentPage.isHomePage
        }
        
        console.log('Page update data:', pageUpdateData)
        
        const pageResponse = await builderAPI.updatePage(builderState.currentPage._id, pageUpdateData)
        console.log('✅ Page update successful:', pageResponse)
        console.log('📄 Returned page sections:', pageResponse.sections)
        console.log('📄 Returned page sections length:', pageResponse.sections?.length)
        updatedPage = pageResponse
      } catch (pageError) {
        console.error('❌ Page update failed:', pageError)
        throw new Error(`Page update failed: ${pageError instanceof Error ? pageError.message : 'Unknown error'}`)
      }

      // Update site settings if they've changed
      let updatedSite
      try {
        const siteUpdateData = {
          title: builderState.site.title,
          primaryColor: builderState.site.primaryColor,
          secondaryColor: builderState.site.secondaryColor
        }
        
        console.log('Site update data:', siteUpdateData)
        
        const siteResponse = await builderAPI.updateSite(builderState.site._id, siteUpdateData)
        console.log('✅ Site update successful:', siteResponse)
        updatedSite = siteResponse
      } catch (siteError) {
        console.error('❌ Site update failed:', siteError)
        throw new Error(`Site update failed: ${siteError instanceof Error ? siteError.message : 'Unknown error'}`)
      }
      
      // Update the local state with the API response data
      console.log('🔄 Updating state with API responses...')
      console.log('Updated site from API:', updatedSite)
      console.log('Updated page from API:', updatedPage)
      
      setBuilderState(prevState => ({
        ...prevState,
        site: updatedSite || prevState.site,
        currentPage: updatedPage || prevState.currentPage
      }))
      
      // Show success feedback
      toast.success('Site saved successfully!', {
        description: 'All changes have been saved to the cloud.',
        duration: 3000,
      })
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred'
      setError(`Failed to save site: ${errorMessage}`)
      console.error('Save failed:', err)
      toast.error('Failed to save site', {
        description: errorMessage,
        duration: 5000,
      })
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

  const handlePageSelect = (pageId: string) => {
    if (!builderState.site) return
    const page = builderState.site.pages?.find(p => p._id === pageId)
    if (page) {
      setBuilderState({
        ...builderState,
        currentPage: page,
        selectedSection: null
      })
    }
  }

  const handleCreatePage = async () => {
    if (!builderState.site) return

    const title = prompt('Enter page title')?.trim()
    if (!title) return

    // Derive slug from title
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')

    const newPageData = {
      title,
      slug,
      description: '',
      sections: [],
      isHomePage: false,
      seoTitle: title,
      seoDescription: ''
    }

    try {
      setIsLoading(true)
      const newPage = await builderAPI.createPage(builderState.site._id, newPageData)
      // Append to site pages and set as currentPage
      setBuilderState(prev => ({
        ...prev,
        site: prev.site ? { ...prev.site, pages: [...(prev.site.pages || []), newPage] } : prev.site,
        currentPage: newPage,
        selectedSection: null
      }))
    } catch (err) {
      console.error('Create page error:', err)
      toast.error('Failed to create page', {
        description: 'Please try again or check your connection.',
        duration: 4000,
      })
    } finally {
      setIsLoading(false)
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
            <Link href={`/dashboard/sites/${siteId}`}>
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Site
              </Button>
            </Link>
            <h1 className="text-xl font-semibold text-gray-900">
              {builderState.site?.title || 'Website Builder'}
            </h1>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <Globe className="w-4 h-4" />
              {builderState.site?.isPublished ? (
                <a
                  href={`https://${builderState.site?.subdomain}.getelevyn.com`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline text-blue-600"
                >
                  {builderState.site?.subdomain}.getelevyn.com
                </a>
              ) : (
                <span>{builderState.site?.subdomain}.getelevyn.com</span>
              )}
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
            {/* Pages Panel */}
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-gray-900">Pages</h2>
                <Button size="sm" variant="outline" onClick={handleCreatePage}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <select
                value={builderState.currentPage?._id || ""}
                onChange={(e) => handlePageSelect(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="" disabled>
                  Select a page
                </option>
                {(builderState.site?.pages || [])
                  .filter(p => !!p && !!p._id)
                  .filter((p, idx, arr) => arr.findIndex(pg => pg._id === p._id) === idx)
                  .map((page) => (
                    <option key={page._id} value={page._id}>
                      {page.title}
                    </option>
                  ))}
                {(!builderState.site?.pages || builderState.site.pages.length === 0) && (
                  <option value="" disabled>
                    No pages yet
                  </option>
                )}
              </select>
            </div>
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
                  pages={builderState.site?.pages || []}
                  siteId={builderState.site?._id}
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
                  onDelete={handleDeleteSection}
                  onDuplicate={handleDuplicateSection}
                />
              </div>
            ) : (
              <div className="p-4 border-b border-gray-200">
                <h2 className="font-semibold text-gray-900 mb-3">Add Sections</h2>
                <div className="space-y-2">
                  {/* Regular sections hidden for e-commerce focus */}
                  {/* <Button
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
                  </Button> */}
                  
                  {/* Keep Contact as it's useful for e-commerce */}
                  <Button
                    variant="outline"
                    onClick={() => handleAddSection('contact')}
                    className="w-full justify-start"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Contact
                  </Button>
                  
                  <div className="pt-2 border-t border-gray-200">
                    <h3 className="text-sm font-medium text-gray-700 mb-2">E-commerce</h3>
                    <div className="space-y-2">
                      <Button
                        variant="outline"
                        onClick={() => handleAddSection('ecommerceHero')}
                        className="w-full justify-start"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        E-commerce Hero
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleAddSection('productGrid')}
                        className="w-full justify-start"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Product Grid
                      </Button>
                      {/* Category Grid option hidden per requirement */}
                      <Button
                        variant="outline"
                        onClick={() => handleAddSection('productDetails')}
                        className="w-full justify-start"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Product Details
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleAddSection('header')}
                        className="w-full justify-start"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Header
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleAddSection('footer')}
                        className="w-full justify-start"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Footer
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* <div className="p-4 border-b border-gray-200">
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
            </div> */}

            <div className="flex-1 p-4 overflow-y-auto">
              <h2 className="font-semibold text-gray-900 mb-3">Page Sections</h2>
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={builderState.currentPage?.sections.map(s => s._key) || []}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2">
                    {builderState.currentPage?.sections.map((section, index) => {
                      // Debug: Log potential duplicate keys
                      const keys = builderState.currentPage?.sections.map(s => s._key) || []
                      const duplicateKeys = keys.filter((key, i) => keys.indexOf(key) !== i)
                      if (duplicateKeys.length > 0) {
                        console.warn('🚨 Duplicate section keys detected:', duplicateKeys)
                        console.warn('🚨 All section keys:', keys)
                      }
                      
                      return (
                        <SortableSectionItem
                          key={`${section._key}_${index}`} // Use index as fallback for uniqueness
                          section={section}
                          isSelected={builderState.selectedSection === section._key}
                          onSelect={handleSectionSelect}
                          onDuplicate={handleDuplicateSection}
                          onDelete={handleDeleteSection}
                        />
                      )
                    })}
                  </div>
                </SortableContext>
              </DndContext>
            </div>
          </aside>
        )}

        {/* Main Canvas */}
        <main className="flex-1 overflow-auto bg-gray-100">
          <div className={`${getDeviceClass()} h-full`}>
            <div className="bg-white min-h-full shadow-lg">
              {builderState.currentPage?.sections.map((section, index) => (
                <SectionComponent
                  key={`${section._key}_${index}`} // Use index as fallback for uniqueness
                  section={section}
                  isPreview={builderState.isPreviewMode}
                  primaryColor={builderState.site?.primaryColor}
                  secondaryColor={builderState.site?.secondaryColor}
                  isSelected={builderState.selectedSection === section._key}
                  onSelect={handleSectionSelect}
                  siteId={builderState.site?._id}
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