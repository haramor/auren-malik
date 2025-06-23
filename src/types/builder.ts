// Site Types
export interface Site {
    _id: string
    userId: string
    subdomain: string
    template: 'portfolio' | 'blog' | 'business'
    title: string
    description?: string
    logo?: {
        asset: {
            url: string
        }
    }
    primaryColor: string
    secondaryColor: string
    pages: Page[]
    pageCount?: number // Optional field for dashboard display
    isPublished: boolean
    customDomain?: string
    products?: any[] // Products associated with this site
    productPageSettings?: {
        theme: 'minimal' | 'modern' | 'classic' | 'bold'
        backgroundColor: string
        headerStyle: 'simple' | 'with-logo' | 'branded'
        buttonStyle: 'rounded' | 'square' | 'pill'
        showRatings: boolean
        showReviews: boolean
        showSpecs: boolean
        showRelatedProducts: boolean
        layout: 'side-by-side' | 'stacked' | 'full-width'
    }
    productPageTemplate?: {
        sections: Section[]
    }
    _createdAt: string
    _updatedAt: string
}

// Page Types
export interface Page {
    _id: string
    title: string
    slug: {
        current: string
    }
    description?: string
    sections: Section[]
    seoTitle?: string
    seoDescription?: string
    isHomePage: boolean
    _createdAt: string
    _updatedAt: string
}

// Section Types
export type SectionType = 'hero' | 'about' | 'services' | 'portfolio' | 'testimonials' | 'contact' | 'blog' | 'custom' | 'ecommerceHero' | 'productGrid' | 'categoryGrid' | 'productDetails' | 'header' | 'footer'

export interface BaseSection {
    _type: SectionType
    _key: string
}

export interface HeroSection extends BaseSection {
    _type: 'hero'
    headline: string
    subheadline?: string
    backgroundImage?: {
        asset: {
            url: string
        }
    }
    ctaText?: string
    ctaLink?: string
    layout: 'center' | 'left' | 'right'
}

export interface AboutSection extends BaseSection {
    _type: 'about'
    title: string
    content: any[] // Rich text blocks
    image?: {
        asset: {
            url: string
        }
    }
    layout: 'image-left' | 'image-right' | 'image-top'
}

export interface Service {
    title: string
    description: string
    icon?: string
    price?: string
}

export interface ServicesSection extends BaseSection {
    _type: 'services'
    title: string
    description?: string
    services: Service[]
}

export interface Project {
    title: string
    description: string
    image?: {
        asset: {
            url: string
        }
    }
    link?: string
    tags: string[]
}

export interface PortfolioSection extends BaseSection {
    _type: 'portfolio'
    title: string
    description?: string
    projects: Project[]
}

export interface Testimonial {
    name: string
    role: string
    company: string
    testimonial: string
    avatar?: {
        asset: {
            url: string
        }
    }
    rating: number
}

export interface TestimonialsSection extends BaseSection {
    _type: 'testimonials'
    title: string
    testimonials: Testimonial[]
}

export interface ContactSection extends BaseSection {
    _type: 'contact'
    title: string
    description?: string
    email?: string
    phone?: string
    address?: string
    showForm: boolean
}

export interface BlogPost {
    title: string
    excerpt: string
    image?: {
        asset: {
            url: string
        }
    }
    date: string
    slug: string
}

export interface BlogSection extends BaseSection {
    _type: 'blog'
    title: string
    description?: string
    posts: BlogPost[]
}

export interface CustomSection extends BaseSection {
    _type: 'custom'
    title?: string
    content: any[] // Rich text blocks
    backgroundColor?: string
    textColor?: string
}

// E-commerce Section Types
export interface EcommerceHeroSection extends BaseSection {
    _type: 'ecommerceHero'
    badge?: {
        text: string
        variant?: "default" | "secondary" | "destructive" | "outline"
        color?: string
    }
    title: string
    subtitle?: string
    description?: string
    primaryButton?: {
        text: string
        href: string
        variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
    }
    secondaryButton?: {
        text: string
        href: string
        variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
    }
    heroImage?: {
        src: string
        alt: string
        width?: number
        height?: number
    }
    backgroundColor?: string
    textColor?: string
    layout?: "centered" | "split"
    showGlowEffects?: boolean
}

export interface ProductGridSection extends BaseSection {
    _type: 'productGrid'
    title?: string
    description?: string
    showTitle?: boolean
    showDescription?: boolean
    showViewAllButton?: boolean
    viewAllLink?: string
    viewAllText?: string
    gridCols?: 1 | 2 | 3 | 4 | 5 | 6
    showCategory?: boolean
    showWishlistButton?: boolean
    emptyStateMessage?: string
    maxProducts?: number
    // Manual product selection only
    selectedProducts?: string[] // Array of product IDs
}

export interface CategoryGridSection extends BaseSection {
    _type: 'categoryGrid'
    categoryName: string
    categorySlug: string
    categoryDescription?: string
    showBreadcrumb?: boolean
    showCategoryNavigation?: boolean
    gridCols?: 1 | 2 | 3 | 4 | 5 | 6
    // Manual product selection only
    selectedProducts?: string[] // Array of product IDs
}

export interface ProductDetailsSection extends BaseSection {
    _type: 'productDetails'
    layout: 'side-by-side' | 'stacked' | 'full-width'
    showQuantitySelector?: boolean
    showWishlistButton?: boolean
    showAddToCartButton?: boolean
    showVariantSelector?: boolean
    showDescription?: boolean
    showSpecifications?: boolean
    showBreadcrumbs?: boolean
    backgroundColor?: string
    textColor?: string
}

export interface HeaderSection extends BaseSection {
    _type: 'header'
    logo?: {
        src: string
        alt: string
        width?: number
        height?: number
    }
    categories?: Array<{
        name: string
        slug: string
        count?: number
    }>
    showSearch?: boolean
    showWishlist?: boolean
    showCart?: boolean
    externalLinks?: Array<{
        name: string
        href: string
        external?: boolean
    }>
    isSticky?: boolean
}

export interface FooterSection extends BaseSection {
    _type: 'footer'
    logo?: {
        src: string
        alt: string
        width?: number
        height?: number
    }
    description?: string
    socialLinks?: Array<{
        name: string
        href: string
        icon: string
    }>
    companyLinks?: Array<{
        name: string
        href: string
    }>
    supportLinks?: Array<{
        name: string
        href: string
    }>
    legalLinks?: Array<{
        name: string
        href: string
    }>
}

export type Section =
    | HeroSection
    | AboutSection
    | ServicesSection
    | PortfolioSection
    | TestimonialsSection
    | ContactSection
    | BlogSection
    | CustomSection
    | EcommerceHeroSection
    | ProductGridSection
    | CategoryGridSection
    | ProductDetailsSection
    | HeaderSection
    | FooterSection

// Template Types
export interface Template {
    id: string
    name: string
    description: string
    preview: string
    sections: SectionType[]
    defaultSections: Section[]
}

// AI Builder Types
export interface AICommand {
    intent: 'create_section' | 'update_section' | 'delete_section' | 'update_content' | 'change_theme'
    target?: string // section ID or type
    data?: any
}

export interface BuilderState {
    site: Site | null
    currentPage: Page | null
    selectedSection: string | null
    isPreviewMode: boolean
    isDragging: boolean
}

// API Response Types
export interface APIResponse<T = any> {
    success: boolean
    data?: T
    error?: string
}

export interface SiteCreateRequest {
    template: string
    title: string
    subdomain: string
}

export interface PageCreateRequest {
    siteId: string
    title: string
    slug: string
    isHomePage?: boolean
}

export interface SectionUpdateRequest {
    siteId: string
    pageId: string
    sectionId: string
    data: Partial<Section>
} 