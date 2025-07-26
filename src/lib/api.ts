// Import types from builder to ensure consistency
import { Site as BuilderSite, Page as BuilderPage, Section as BuilderSection } from '@/types/builder'

// Re-export builder types for API consistency
export type Site = BuilderSite
export type Page = BuilderPage
export type Section = BuilderSection

// Site API types
export interface CreateSiteData {
    subdomain: string
    title: string
    description?: string
    template?: string
    primaryColor?: string
    secondaryColor?: string
    logo?: {
        src: string
        alt: string
    }
    customDomain?: string
}

export interface UpdateSiteData {
    title?: string
    description?: string
    primaryColor?: string
    secondaryColor?: string
    isPublished?: boolean
    logo?: {
        src: string
        alt: string
    }
    customDomain?: string
    productPageTemplate?: { sections: Section[] }
    header?: Section
    footer?: Section
}

// Page API types
export interface CreatePageData {
    title: string
    slug: string
    description?: string
    sections?: Section[]
    seoTitle?: string
    seoDescription?: string
    isHomePage?: boolean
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

// Add or update this interface:
export interface OrderItem {
  id: string;
  productName: string;
  productDescription?: string | null;
  productImages: string[];
  unitAmount: number;
  quantity: number;
  totalAmount: number;
  status: string; // New field for item status
  sku?: string | null;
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
            // console.log('🔍 API: Fetching site with ID:', siteId)
            const url = `${this.baseUrl}?siteId=${siteId}`
            // console.log('🔍 API: Request URL:', url)

            const response = await fetch(url)
            // console.log('🔍 API: Response status:', response.status)
            // console.log('🔍 API: Response ok:', response.ok)

            if (!response.ok) {
                let errorMessage = `Failed to fetch site: ${response.status} ${response.statusText}`
                
                try {
                    const errorData = await response.json()
                    if (errorData.error) {
                        errorMessage = errorData.error
                    }
                } catch (_parseError) {
                    // If we can't parse JSON, use the text response
                    const errorText = await response.text()
                    console.error('🔍 API: Error response body:', errorText)
                }

                // Provide more specific error messages based on status code
                if (response.status === 401) {
                    errorMessage = 'Authentication required. Please log in again.'
                } else if (response.status === 403) {
                    errorMessage = 'Access denied. You may not have permission to view this site.'
                } else if (response.status === 404) {
                    errorMessage = 'Site not found. It may have been deleted or you may not have access.'
                } else if (response.status === 500) {
                    errorMessage = 'Server error. Please try again later.'
                }

                throw new Error(errorMessage)
            }

            const data = await response.json()
            // console.log('🔍 API: Site data received:', data)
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
        // console.log('Creating site with data:', data)

        const response = await fetch(this.baseUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ type: 'site', ...data }),
        })

        // console.log('Create site response status:', response.status)
        // console.log('Create site response ok:', response.ok)

        if (!response.ok) {
            let errorData: unknown = {}
            try {
                errorData = await response.json()
                console.error('Create site error response:', errorData)
            } catch (parseError) {
                console.error('Failed to parse error response:', parseError)
                errorData = { error: `HTTP ${response.status}: ${response.statusText}` }
            }

            if (
                response.status === 400 &&
                typeof (errorData as { error?: string }).error === 'string' &&
                (errorData as { error?: string }).error?.includes('Subdomain already exists')
            ) {
                throw new Error('Subdomain already exists')
            }

            if (response.status === 500) {
                const details = (errorData as { details?: string }).details;
                const errorMessage = details
                    ? `Server error: ${details}`
                    : 'Internal server error occurred'
                console.error('500 error details:', errorData)
                throw new Error(errorMessage)
            }

            if (response.status === 401) {
                throw new Error('Authentication required. Please log in again.')
            }

            const { error: errMsg, details: det } = errorData as {
                error?: string;
                details?: string;
            };

            throw new Error(errMsg || det || 'Failed to create site')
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

    async deleteSite(siteId: string): Promise<void> {
        const response = await fetch(`${this.baseUrl}?id=${siteId}&type=site`, {
            method: 'DELETE',
        })
        if (!response.ok) {
            throw new Error('Failed to delete site')
        }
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
            // console.log('🔍 API: Fetching site with subdomain:', subdomain)

            // Detect if we're on server or client side
            const isServer = typeof window === 'undefined'
            let baseUrl = this.baseUrl

            if (isServer) {
                // On server side, we need the full URL
                // Use environment variable for the base URL, fallback to localhost for development
                const serverBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000'
                baseUrl = `${serverBaseUrl}${this.baseUrl}`
            }

            const url = `${baseUrl}?subdomain=${subdomain}`
            // console.log('🔍 API: Request URL:', url)
            // console.log('🔍 API: Environment:', isServer ? 'server' : 'client')

            const response = await fetch(url)
            // console.log('🔍 API: Response status:', response.status)
            // console.log('🔍 API: Response ok:', response.ok)

            if (!response.ok) {
                const errorText = await response.text()
                console.error('🔍 API: Error response body:', errorText)
                throw new Error(`Failed to fetch site by subdomain: ${response.status} ${response.statusText}`)
            }

            const data = await response.json()
            // console.log('🔍 API: Site data received:', data)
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

    // Product API methods
    async getProducts(siteId?: string, options?: { category?: string, featured?: boolean }): Promise<Product[]> {
        let url = '/api/products'
        const params = new URLSearchParams()

        if (siteId) params.append('siteId', siteId)
        if (options?.category) params.append('category', options.category)
        if (options?.featured) params.append('featured', 'true')

        if (params.toString()) {
            url += `?${params.toString()}`
        }

        const response = await fetch(url)
        if (!response.ok) {
            throw new Error('Failed to fetch products')
        }
        const result = await response.json()
        // Ensure we always return an array, even if the API returns null
        return Array.isArray(result) ? result : []
    }

    async getProduct(productId: string): Promise<Product> {
        const response = await fetch(`/api/products?id=${productId}`)
        if (!response.ok) {
            throw new Error('Failed to fetch product')
        }
        return response.json()
    }

    async createProduct(data: CreateProductData): Promise<Product> {
        const response = await fetch('/api/products', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        })
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}))
            throw new Error(errorData.error || 'Failed to create product')
        }
        return response.json()
    }

    async updateProduct(productId: string, data: UpdateProductData): Promise<Product> {
        const response = await fetch('/api/products', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ id: productId, ...data }),
        })
        if (!response.ok) {
            throw new Error('Failed to update product')
        }
        return response.json()
    }

    async deleteProduct(productId: string): Promise<void> {
        const response = await fetch(`/api/products?id=${productId}`, {
            method: 'DELETE',
        })
        if (!response.ok) {
            throw new Error('Failed to delete product')
        }
    }

    async getProductCategories(siteId?: string): Promise<CategoryInfo[]> {
        let url = '/api/products/categories'
        if (siteId) {
            url += `?siteId=${siteId}`
        }

        const response = await fetch(url)
        if (!response.ok) {
            throw new Error('Failed to fetch product categories')
        }
        return response.json()
    }

    // Search API method
    async searchProducts(options: {
        query?: string
        siteId?: string
        subdomain?: string
        category?: string
        minPrice?: number
        maxPrice?: number
        featured?: boolean
        available?: boolean
        limit?: number
        offset?: number
        sortBy?: 'relevance' | 'price_asc' | 'price_desc' | 'newest' | 'oldest'
        tags?: string[]
    }): Promise<{
        products: Product[]
        pagination: {
            total: number
            totalPages: number
            currentPage: number
            limit: number
            offset: number
            hasNext: boolean
            hasPrev: boolean
        }
        filters: {
            categories: Array<{ name: string; count: number }>
            priceRange: { min: number; max: number }
        }
        query: string
        searchParams: {
            siteId?: string
            subdomain?: string
            category?: string
            minPrice?: number
            maxPrice?: number
            featured?: boolean
            available?: boolean
            sortBy?: string
            tags?: string[]
        }
    }> {
        const params = new URLSearchParams()

        if (options.query) params.append('q', options.query)
        if (options.siteId) params.append('siteId', options.siteId)
        if (options.subdomain) params.append('subdomain', options.subdomain)
        if (options.category) params.append('category', options.category)
        if (options.minPrice !== undefined) params.append('minPrice', options.minPrice.toString())
        if (options.maxPrice !== undefined) params.append('maxPrice', options.maxPrice.toString())
        if (options.featured) params.append('featured', 'true')
        if (options.available !== undefined) params.append('available', options.available.toString())
        if (options.limit) params.append('limit', options.limit.toString())
        if (options.offset) params.append('offset', options.offset.toString())
        if (options.sortBy) params.append('sortBy', options.sortBy)
        if (options.tags && options.tags.length > 0) params.append('tags', options.tags.join(','))

        const url = `/api/search?${params.toString()}`
        const response = await fetch(url)
        
        if (!response.ok) {
            throw new Error('Failed to search products')
        }
        
        return response.json()
    }
}

// Product types - updated for Prisma structure
export interface Product {
    id: string;
    siteId: string;
    title: string;
    slug: string;
    shortDescription?: string;
    description?: string;
    basePrice: number; // in cents
    images?: Array<{
        src: string;
        alt?: string;
        caption?: string;
    }>;
    category: string;
    sku?: string;
    available: boolean;
    inventory?: {
        trackQuantity: boolean;
        quantity?: number;
        lowStockAlert?: number;
    };
    hasVariants: boolean;
    variantDimensions?: Array<{
        name: string;
        options: string[];
    }>;
    variants?: Array<{
        id?: string; // Only required for Product, optional for form state
        _key?: string; // Legacy field from Sanity or for form state
        name: string;
        dimensions: Record<string, string>;
        price?: number; // in cents
        sku?: string;
        available?: boolean;
        images?: Array<{
            src: string;
            alt?: string;
        }>;
        inventory?: {
            quantity: number;
        };
    }>;
    specifications?: Array<{
        _key?: string;
        name: string;
        value: string;
    }>;
    featured: boolean;
    tags?: string[];
    seoTitle?: string;
    seoDescription?: string;
    createdAt: string;
    updatedAt: string;
    site?: {
        subdomain: string;
        title: string;
    };
}

export interface CreateProductData {
    siteId: string
    title: string
    slug: string
    shortDescription?: string
    description?: string
    basePrice: number // in cents
    category: string
    sku?: string
    available?: boolean
    inventory?: {
        trackQuantity: boolean
        quantity?: number
    }
    hasVariants?: boolean
    variantDimensions?: Array<{
        name: string
        options: string[]
    }>
    variants?: Array<{
        _key?: string; // Allow _key for form state
        name: string;
        dimensions: Record<string, string>;
        price?: number; // in cents
        sku?: string;
        available?: boolean;
        images?: Array<{
            src: string;
            alt?: string;
        }>;
        inventory?: {
            quantity: number;
        };
    }>;
    specifications?: Array<{
        _key?: string;
        name: string;
        value: string;
    }>
    images?: Array<{
        src: string
        alt?: string
        caption?: string
    }>
    featured?: boolean
    tags?: string[]
    seoTitle?: string
    seoDescription?: string
}

export interface UpdateProductData {
    title?: string
    slug?: string
    shortDescription?: string
    description?: string
    basePrice?: number // in cents
    category?: string
    sku?: string
    available?: boolean
    inventory?: {
        trackQuantity: boolean
        quantity?: number
    }
    hasVariants?: boolean
    variantDimensions?: Array<{
        name: string
        options: string[]
    }>
    variants?: Array<{
        _key?: string; // Allow _key for form state
        name: string;
        dimensions: Record<string, string>;
        price?: number; // in cents
        sku?: string;
        available?: boolean;
        images?: Array<{
            src: string;
            alt?: string;
        }>;
        inventory?: {
            quantity: number;
        };
    }>;
    specifications?: Array<{
        _key?: string;
        name: string;
        value: string;
    }>
    images?: Array<{
        src: string
        alt?: string
        caption?: string
    }>
    featured?: boolean
    tags?: string[]
    seoTitle?: string
    seoDescription?: string
}

export interface CategoryInfo {
    name: string
    slug: string
    count: number
}

export const builderAPI = new BuilderAPI() 