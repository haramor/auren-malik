import type { Product } from '@/lib/api';

// Generic rich text block type (e.g., Sanity Portable Text)
export interface RichTextChild extends Record<string, unknown> {
    text: string;
    _type?: string;
}

export interface RichTextBlock extends Record<string, unknown> {
    _type: string;
    children?: RichTextChild[];
}

// Site Types
export interface Site {
    id: string
    userId: string
    subdomain: string
    template: 'portfolio' | 'blog' | 'business' | 'ecomm' | 'fashion' | 'skincare' | 'fitness' | 'performance' | 'tavi' | 'minimalist' | 'drinks'
    title: string
    description?: string
    logo?: {
        src: string
        alt: string
    }
    primaryColor: string
    secondaryColor: string
    pages: Page[]
    pageCount?: number // Optional field for dashboard display
    isPublished: boolean
    customDomain?: string
    products?: Product[] // Products associated with this site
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
    createdAt: string
    updatedAt: string
}

// Page Types
export interface Page {
    id: string
    title: string
    slug: string
    description?: string
    sections: Section[]
    seoTitle?: string
    seoDescription?: string
    isHomePage: boolean
    createdAt: string
    updatedAt: string
}

// Section Types
export type SectionType =
    | 'hero'
    | 'about'
    | 'services'
    | 'portfolio'
    | 'testimonials'
    | 'contact'
    | 'blog'
    | 'custom'
    | 'ecommerceHero'
    | 'productGrid'
    | 'categoryGrid'
    | 'productDetails'
    | 'header'
    | 'footer'
    | 'fashionHeader'
    | 'fashionEcommerceHero'
    | 'fashionProductGrid'
    | 'fashionFooter'
    | 'skincareHeader'
    | 'skincareEcommerceHero'
    | 'skincareProductGrid'
    | 'skincareFooter'
    | 'fitnessHeader'
    | 'fitnessEcommerceHero'
    | 'fitnessProductGrid'
    | 'fitnessFooter'
    | 'performanceHeader'
    | 'performanceEcommerceHero'
    | 'performanceProductGrid'
    | 'performanceFooter'
    | 'taviHeader'
    | 'taviEcommerceHero'
    | 'taviProductGrid'
    | 'taviFooter'
    | 'minimalistHeader'
    | 'minimalistEcommerceHero'
    | 'minimalistProductGrid'
    | 'minimalistFooter'
    | 'drinksHeader'
    | 'drinksEcommerceHero'
    | 'drinksProductGrid'
    | 'drinksFooter'

export interface BaseSection {
    _type: SectionType
    _key: string
}

export interface HeroSection extends BaseSection {
    _type: 'hero'
    headline: string
    subheadline?: string
    backgroundImage?: {
        src: string
        alt: string
    }
    ctaText?: string
    ctaLink?: string
    layout: 'center' | 'left' | 'right'
}

export interface AboutSection extends BaseSection {
    _type: 'about'
    title: string
    content: RichTextBlock[] // Rich text blocks
    image?: {
        src: string
        alt: string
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
        src: string
        alt: string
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
        src: string
        alt: string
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
        src: string
        alt: string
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
    content: RichTextBlock[] // Rich text blocks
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
        textColor?: string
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
    titleColor?: string
    subtitleColor?: string
    descriptionColor?: string
    layout?: "centered" | "split"
    showGlowEffects?: boolean
    fontFamily?: string // <-- Add this line for custom font support
    showBadge?: boolean
    showSubtitle?: boolean
    showDescription?: boolean
    showPrimaryButton?: boolean
    showSecondaryButton?: boolean
    showHeroImage?: boolean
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
    // showWishlistButton?: boolean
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
    // showWishlistButton?: boolean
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
    // showWishlist?: boolean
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

// Theme-specific Section Types
export interface FashionHeaderSection extends BaseSection {
    _type: 'fashionHeader'
    title?: string
    logo?: {
        text?: string
        image?: string
    }
    navigation?: Array<{
        name: string
        href: string
    }>
    showCart?: boolean
    showAccount?: boolean
    showSearch?: boolean
}

export interface FashionEcommerceHeroSection extends BaseSection {
    _type: 'fashionEcommerceHero'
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

export interface FashionProductGridSection extends BaseSection {
    _type: 'fashionProductGrid'
    title?: string
    description?: string
    showTitle?: boolean
    showDescription?: boolean
    showViewAllButton?: boolean
    viewAllLink?: string
    viewAllText?: string
    gridCols?: 1 | 2 | 3 | 4 | 5 | 6
    showCategory?: boolean
    // showWishlistButton?: boolean
    emptyStateMessage?: string
    maxProducts?: number
    selectedProducts?: string[]
}

export interface FashionFooterSection extends BaseSection {
    _type: 'fashionFooter'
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

export interface SkincareHeaderSection extends BaseSection {
    _type: 'skincareHeader'
    title?: string
    logo?: {
        text?: string
        image?: string
    }
    navigation?: Array<{
        name: string
        href: string
    }>
    showCart?: boolean
    showAccount?: boolean
}

export interface SkincareEcommerceHeroSection extends BaseSection {
    _type: 'skincareEcommerceHero'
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

export interface SkincareProductGridSection extends BaseSection {
    _type: 'skincareProductGrid'
    title?: string
    description?: string
    showTitle?: boolean
    showDescription?: boolean
    showViewAllButton?: boolean
    viewAllLink?: string
    viewAllText?: string
    gridCols?: 1 | 2 | 3 | 4 | 5 | 6
    showCategory?: boolean
    // showWishlistButton?: boolean
    emptyStateMessage?: string
    maxProducts?: number
    selectedProducts?: string[]
}

export interface SkincareFooterSection extends BaseSection {
    _type: 'skincareFooter'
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

export interface FitnessHeaderSection extends BaseSection {
    _type: 'fitnessHeader'
    title?: string
    logo?: {
        text?: string
        image?: string
    }
    navigation?: Array<{
        name: string
        href: string
    }>
    showCart?: boolean
    showAccount?: boolean
    showSearch?: boolean
}

export interface FitnessEcommerceHeroSection extends BaseSection {
    _type: 'fitnessEcommerceHero'
    title?: string
    subtitle?: string
    description?: string
    badge?: { text?: string }
    primaryButton?: { text?: string; href?: string }
    secondaryButton?: { text?: string; href?: string }
    heroImage?: { src?: string; alt?: string }
    backgroundColor?: string
    textColor?: string
    layout?: 'centered' | 'split'
    showGlowEffects?: boolean
    isPreview?: boolean
    primaryColor?: string
    secondaryColor?: string
    className?: string
}

export interface FitnessProductGridSection extends BaseSection {
    _type: 'fitnessProductGrid'
    title?: string
    description?: string
    showTitle?: boolean
    showDescription?: boolean
    showViewAllButton?: boolean
    viewAllLink?: string
    viewAllText?: string
    gridCols?: number
    showCategory?: boolean
    // showWishlistButton?: boolean
    maxProducts?: number
    selectedProducts?: string[]
    products?: Product[]
    isPreview?: boolean
    primaryColor?: string
    secondaryColor?: string
    siteId?: string
    site?: { subdomain: string }
    emptyStateMessage?: string
}

export interface FitnessFooterSection extends BaseSection {
    _type: 'fitnessFooter'
    logo?: {
        text?: string
        image?: string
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

// Performance Theme Section Types
export interface PerformanceHeaderSection extends BaseSection {
    _type: 'performanceHeader'
    title?: string
    logo?: {
        text?: string
        image?: string
    }
    navigation?: Array<{
        name: string
        href: string
    }>
    showCart?: boolean
    showAccount?: boolean
    showSearch?: boolean
}

export interface PerformanceEcommerceHeroSection extends BaseSection {
    _type: 'performanceEcommerceHero'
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

export interface PerformanceProductGridSection extends BaseSection {
    _type: 'performanceProductGrid'
    title?: string
    description?: string
    showTitle?: boolean
    showDescription?: boolean
    showViewAllButton?: boolean
    viewAllLink?: string
    viewAllText?: string
    gridCols?: 1 | 2 | 3 | 4 | 5 | 6
    showCategory?: boolean
    emptyStateMessage?: string
    maxProducts?: number
    selectedProducts?: string[]
    showFeaturedOnly?: boolean
}

export interface PerformanceFooterSection extends BaseSection {
    _type: 'performanceFooter'
    logo?: {
        text?: string
        image?: string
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

// Tavi Theme Section Types
export interface TaviHeaderSection extends BaseSection {
    _type: 'taviHeader'
    title?: string
    logo?: {
        text?: string
        image?: string
    }
    navigation?: Array<{
        name: string
        href: string
    }>
    showCart?: boolean
    showAccount?: boolean
    showSearch?: boolean
}

export interface TaviEcommerceHeroSection extends BaseSection {
    _type: 'taviEcommerceHero'
    showBadge?: boolean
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

export interface TaviProductGridSection extends BaseSection {
    _type: 'taviProductGrid'
    title?: string
    description?: string
    showTitle?: boolean
    showDescription?: boolean
    showViewAllButton?: boolean
    viewAllLink?: string
    viewAllText?: string
    gridCols?: 1 | 2 | 3 | 4 | 5 | 6
    showCategory?: boolean
    emptyStateMessage?: string
    maxProducts?: number
    selectedProducts?: string[]
    showFeaturedOnly?: boolean
}

export interface TaviFooterSection extends BaseSection {
    _type: 'taviFooter'
    logo?: {
        text?: string
        image?: string
    }
    description?: string
    socialLinks?: Array<{
        name: string
        href: string
        icon: string
    }>
    // Company section controls
    showCompanySection?: boolean
    companyTitle?: string
    companyLinks?: Array<{
        name: string
        href: string
    }>
    // Support section controls
    showSupportSection?: boolean
    supportTitle?: string
    supportLinks?: Array<{
        name: string
        href: string
    }>
    // Legal section controls
    showLegalSection?: boolean
    legalLinks?: Array<{
        name: string
        href: string
    }>
}

// Minimalist Theme Section Types
export interface MinimalistHeaderSection extends BaseSection {
    _type: 'minimalistHeader'
    title?: string
    logo?: {
        image?: string
    }
    navigation?: Array<{
        name: string
        href: string
    }>
    showCart?: boolean
    showSocial?: boolean
    instagramHandle?: string
    twitterHandle?: string
}

export interface MinimalistEcommerceHeroSection extends BaseSection {
    _type: 'minimalistEcommerceHero'
    navigation?: Array<{
        name: string
        href: string
    }>
    backgroundColor?: string
}

export interface MinimalistProductGridSection extends BaseSection {
    _type: 'minimalistProductGrid'
    title?: string
    description?: string
    showTitle?: boolean
    showDescription?: boolean
    showViewAllButton?: boolean
    viewAllLink?: string
    viewAllText?: string
    gridCols?: 1 | 2 | 3 | 4 | 5 | 6
    showCategory?: boolean
    emptyStateMessage?: string
    maxProducts?: number
    selectedProducts?: string[]
}

export interface MinimalistFooterSection extends BaseSection {
    _type: 'minimalistFooter'
    logo?: {
        text?: string
        image?: string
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

export interface DrinksHeaderSection extends BaseSection {
    _type: 'drinksHeader'
    title?: string
    logo?: {
        text?: string
        image?: string
    }
    navigation?: Array<{
        name: string
        href: string
    }>
    showCart?: boolean
    showAccount?: boolean
    showSearch?: boolean
}

export interface DrinksEcommerceHeroSection extends BaseSection {
    _type: 'drinksEcommerceHero'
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
    showBadge?: boolean
    showSubtitle?: boolean
    showDescription?: boolean
    showPrimaryButton?: boolean
    showSecondaryButton?: boolean
    showHeroImage?: boolean
}

export interface DrinksProductGridSection extends BaseSection {
    _type: 'drinksProductGrid'
    title?: string
    description?: string
    showTitle?: boolean
    showDescription?: boolean
    showViewAllButton?: boolean
    viewAllLink?: string
    viewAllText?: string
    gridCols?: 1 | 2 | 3 | 4 | 5 | 6
    showCategory?: boolean
    emptyStateMessage?: string
    maxProducts?: number
    selectedProducts?: string[]
}

export interface DrinksFooterSection extends BaseSection {
    _type: 'drinksFooter'
    logo?: {
        text?: string
        image?: string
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
    newsletter?: {
        title?: string
        description?: string
    }
    copyright?: string
    showNewsletter?: boolean
    showSocialLinks?: boolean
    showCompanyLinks?: boolean
    showSupportLinks?: boolean
    showLegalLinks?: boolean
    showCopyright?: boolean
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
    | FashionHeaderSection
    | FashionEcommerceHeroSection
    | FashionProductGridSection
    | FashionFooterSection
    | SkincareHeaderSection
    | SkincareEcommerceHeroSection
    | SkincareProductGridSection
    | SkincareFooterSection
    | FitnessHeaderSection
    | FitnessEcommerceHeroSection
    | FitnessProductGridSection
    | FitnessFooterSection
    | PerformanceHeaderSection
    | PerformanceEcommerceHeroSection
    | PerformanceProductGridSection
    | PerformanceFooterSection
    | TaviHeaderSection
    | TaviEcommerceHeroSection
    | TaviProductGridSection
    | TaviFooterSection
    | MinimalistHeaderSection
    | MinimalistEcommerceHeroSection
    | MinimalistProductGridSection
    | MinimalistFooterSection
    | DrinksHeaderSection
    | DrinksEcommerceHeroSection
    | DrinksProductGridSection
    | DrinksFooterSection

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
    data?: unknown
}

export interface BuilderState {
    site: Site | null
    currentPage: Page | null
    selectedSection: string | null
    isPreviewMode: boolean
    isDragging: boolean
}

// API Response Types
export interface APIResponse<T = unknown> {
    success: boolean
    data?: T
    error?: string
}

export interface SiteCreateRequest {
    template: 'ecomm' | 'fashion' | 'skincare' | 'portfolio' | 'business' | 'blog' | 'fitness' | 'performance' | 'tavi' | 'minimalist' | 'drinks'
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