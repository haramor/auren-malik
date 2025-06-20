// Import types from builder to ensure consistency
import { Site as BuilderSite, Page as BuilderPage, Section as BuilderSection } from '@/types/builder'

// Re-export builder types for API consistency
export type Site = BuilderSite
export type Page = BuilderPage
export type Section = BuilderSection

export interface CreateSiteData {
    subdomain: string
    template: 'portfolio' | 'blog' | 'business'
    title: string
    description?: string
    primaryColor?: string
    secondaryColor?: string
}

export interface CreatePageData {
    title: string
    slug: string
    description?: string
    sections?: Section[]
    seoTitle?: string
    seoDescription?: string
    isHomePage?: boolean
}

export interface UpdateSiteData {
    title?: string
    description?: string
    primaryColor?: string
    secondaryColor?: string
    isPublished?: boolean
    customDomain?: string
}

export interface UpdatePageData {
    title?: string
    slug?: string
    description?: string
    sections?: Section[]
    seoTitle?: string
    seoDescription?: string
    isHomePage?: boolean
}

class BuilderAPI {
    private baseUrl = '/api/builder'

    async getSites(): Promise<Site[]> {
        const response = await fetch(this.baseUrl)
        if (!response.ok) {
            throw new Error('Failed to fetch sites')
        }
        return response.json()
    }

    async getSite(siteId: string): Promise<Site> {
        try {
            console.log('🔍 API: Fetching site with ID:', siteId)
            const url = `${this.baseUrl}?siteId=${siteId}`
            console.log('🔍 API: Request URL:', url)

            const response = await fetch(url)
            console.log('🔍 API: Response status:', response.status)
            console.log('🔍 API: Response ok:', response.ok)

            if (!response.ok) {
                const errorText = await response.text()
                console.error('🔍 API: Error response body:', errorText)
                throw new Error(`Failed to fetch site: ${response.status} ${response.statusText}`)
            }

            const data = await response.json()
            console.log('🔍 API: Site data received:', data)
            return data
        } catch (error) {
            console.error('🔍 API: getSite error:', error)
            throw error
        }
    }

    async getPage(siteId: string, pageId: string): Promise<Page> {
        const response = await fetch(`${this.baseUrl}?siteId=${siteId}&pageId=${pageId}`)
        if (!response.ok) {
            throw new Error('Failed to fetch page')
        }
        return response.json()
    }

    async createSite(data: CreateSiteData): Promise<Site> {
        const response = await fetch(this.baseUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ type: 'site', ...data }),
        })
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}))
            if (response.status === 400 && errorData.error?.includes('Subdomain already exists')) {
                throw new Error('Subdomain already exists')
            }
            throw new Error(errorData.error || 'Failed to create site')
        }
        return response.json()
    }

    async createPage(siteId: string, data: CreatePageData): Promise<Page> {
        const response = await fetch(this.baseUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ type: 'page', siteId, ...data }),
        })
        if (!response.ok) {
            throw new Error('Failed to create page')
        }
        return response.json()
    }

    async updateSite(siteId: string, data: UpdateSiteData): Promise<Site> {
        const response = await fetch(this.baseUrl, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ type: 'site', id: siteId, ...data }),
        })
        if (!response.ok) {
            throw new Error('Failed to update site')
        }
        return response.json()
    }

    async updatePage(pageId: string, data: UpdatePageData): Promise<Page> {
        const response = await fetch(this.baseUrl, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ type: 'page', id: pageId, ...data }),
        })
        if (!response.ok) {
            throw new Error('Failed to update page')
        }
        return response.json()
    }

    async deleteSite(siteId: string): Promise<void> {
        const response = await fetch(`${this.baseUrl}?id=${siteId}&type=site`, {
            method: 'DELETE',
        })
        if (!response.ok) {
            throw new Error('Failed to delete site')
        }
    }

    async deletePage(pageId: string): Promise<void> {
        const response = await fetch(`${this.baseUrl}?id=${pageId}&type=page`, {
            method: 'DELETE',
        })
        if (!response.ok) {
            throw new Error('Failed to delete page')
        }
    }

    async getSiteBySubdomain(subdomain: string): Promise<Site> {
        try {
            console.log('🔍 API: Fetching site with subdomain:', subdomain)
            const url = `${this.baseUrl}?subdomain=${subdomain}`
            console.log('🔍 API: Request URL:', url)

            const response = await fetch(url)
            console.log('🔍 API: Response status:', response.status)
            console.log('🔍 API: Response ok:', response.ok)

            if (!response.ok) {
                const errorText = await response.text()
                console.error('🔍 API: Error response body:', errorText)
                throw new Error(`Failed to fetch site by subdomain: ${response.status} ${response.statusText}`)
            }

            const data = await response.json()
            console.log('🔍 API: Site data received:', data)
            return data
        } catch (error) {
            console.error('🔍 API: getSiteBySubdomain error:', error)
            throw error
        }
    }

    async checkSubdomainAvailability(subdomain: string): Promise<{ available: boolean; error?: string }> {
        try {
            const response = await fetch(`/api/check-subdomain?subdomain=${encodeURIComponent(subdomain)}`)
            if (!response.ok) {
                throw new Error('Failed to check subdomain availability')
            }
            return await response.json()
        } catch (error) {
            console.error('🔍 API: checkSubdomainAvailability error:', error)
            return { available: false, error: 'Failed to check availability' }
        }
    }
}

export const builderAPI = new BuilderAPI() 