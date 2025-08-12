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
    template: 'portfolio' | 'blog' | 'business' | 'ecomm' | 'fashion' | 'skincare' | 'fitness' | 'performance' | 'tavi' | 'minimalist' | 'drinks' | 'basalt' | 'aue-sobol'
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
    header?: HeaderSection | FashionHeaderSection | SkincareHeaderSection | FitnessHeaderSection | PerformanceHeaderSection | TaviHeaderSection | MinimalistHeaderSection | DrinksHeaderSection | BasaltHeaderSection | AueSobolHeaderSection // Fixed header data for all pages
    footer?: FooterSection | FashionFooterSection | SkincareFooterSection | FitnessFooterSection | PerformanceFooterSection | TaviFooterSection | MinimalistFooterSection | DrinksFooterSection | BasaltFooterSection | AueSobolFooterSection // Fixed footer data for all pages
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
    | 'ecommerceHero'
    | 'productGrid'
    | 'categoryGrid'
    | 'productDetails'
    | 'header'
    | 'footer'
    | 'searchResults'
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
    | 'basaltHeader'
    | 'basaltEcommerceHero'
    | 'basaltProductGrid'
    | 'basaltBestSellers'
    | 'basaltFooter'
    | 'aueSobolHeader'
    | 'aueSobolEcommerceHero'
    | 'aueSobolProductGrid'
    | 'aueSobolGallery'
    | 'aueSobolFooter'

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
    // Color customization
    backgroundColor?: string
    textColor?: string
    logoColor?: string
    navigationColor?: string
    searchIconColor?: string
    cartIconColor?: string
    borderColor?: string
}

// Standardized link structure matching Footer component props
interface StandardLinkItem {
    _type: string;
    label: string;
    url: string;
}

interface StandardLinkGroup {
    enabled: boolean;
    title: string;
    items: StandardLinkItem[];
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
    }> | StandardLinkGroup
    companyLinks?: Array<{
        name: string
        href: string
    }> | StandardLinkGroup
    supportLinks?: Array<{
        name: string
        href: string
    }> | StandardLinkGroup
    legalLinks?: Array<{
        name: string
        href: string
    }> | StandardLinkGroup
    // Color customization
    backgroundColor?: string
    textColor?: string
    logoColor?: string
    descriptionColor?: string
    headingColor?: string
    linkColor?: string
    linkHoverColor?: string
    socialIconColor?: string
    socialIconHoverColor?: string
    borderColor?: string
}

export interface SearchResultsSection extends BaseSection {
    _type: 'searchResults'
    title?: string
    description?: string
    query?: string
    showFilters?: boolean
    showPagination?: boolean
    gridCols?: 1 | 2 | 3 | 4 | 5 | 6
    maxProducts?: number
}

// Theme-specific Section Types
export interface FashionHeaderSection extends BaseSection {
    _type: 'fashionHeader'
    title?: string
    logo?: {
        text?: string
        image?: string | { alt: string; src: string }
    }
    navigation?: Array<{
        name: string
        href: string
    }>
    showCart?: boolean
    showAccount?: boolean
    showSearch?: boolean
    // Color customization
    backgroundColor?: string
    textColor?: string
    logoColor?: string
    navigationColor?: string
    navigationHoverColor?: string
    searchIconColor?: string
    cartIconColor?: string
    accountIconColor?: string
    borderColor?: string
}

export interface FashionEcommerceHeroSection extends BaseSection {
    _type: 'fashionEcommerceHero'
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
        backgroundColor?: string
        textColor?: string
        borderColor?: string
    }
    secondaryButton?: {
        text: string
        href: string
        variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
        backgroundColor?: string
        textColor?: string
        borderColor?: string
    }
    heroImage?: {
        src: string
        alt: string
        width?: number
        height?: number
    }
    backgroundColor?: string
    textColor?: string
    titleColor?: string
    subtitleColor?: string
    descriptionColor?: string
    layout?: "centered" | "split"
    showGlowEffects?: boolean
    showBadge?: boolean
    showTitle?: boolean
    showSubtitle?: boolean
    showDescription?: boolean
    showPrimaryButton?: boolean
    showSecondaryButton?: boolean
    showImage?: boolean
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
    companyName?: string;
    description?: string
    className?: string;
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
    showInstagram?: boolean
    showTwitter?: boolean
    showFacebook?: boolean
    instagramHandle?: string
    twitterHandle?: string
    facebookHandle?: string
    showEmail?: boolean
    showPhone?: boolean
    showLocation?: boolean
    email?: string
    phone?: string
    location?: string
    privacyText?: string
    privacyLink?: string
    termsText?: string
    termsLink?: string
    refundText?: string
    refundLink?: string
    showNewsletter?: boolean
    newsletterHeading?: string
    newsletterDescription?: string
    showGetInTouch?: boolean
    getInTouchTitle?: string
    emailLabel?: string
    phoneLabel?: string
    locationLabel?: string
    // Color customization
    backgroundColor?: string
    textColor?: string
    logoColor?: string
    descriptionColor?: string
    headingColor?: string
    linkColor?: string
    linkHoverColor?: string
    socialIconColor?: string
    socialIconHoverColor?: string
    borderColor?: string
}

export interface SkincareHeaderSection extends BaseSection {
    _type: 'skincareHeader'
    title?: string
    logo?: {
        text?: string
        image?: string | { alt: string; src: string }
    }
    navigation?: Array<{
        name: string
        href: string
    }>
    showCart?: boolean
    showAccount?: boolean
    // Color customization
    backgroundColor?: string
    textColor?: string
    logoColor?: string
    navigationColor?: string
    navigationHoverColor?: string
    cartIconColor?: string
    accountIconColor?: string
    borderColor?: string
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
    // Additional color customization props
    primaryButtonColor?: string
    secondaryButtonColor?: string
    badgeBackgroundColor?: string
    badgeTextColor?: string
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
    showFeaturedOnly?: boolean
    primaryColor?: string
    secondaryColor?: string
}

export interface SkincareFooterSection extends BaseSection {
    _type: 'skincareFooter'
    logo?: {
        src: string
        alt: string
        width?: number
        height?: number
    }
    companyName?: string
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
    showSocial?: boolean
    showNewsletter?: boolean
    showGetInTouch?: boolean
    showEmail?: boolean
    showPhone?: boolean
    showLocation?: boolean
    email?: string
    phone?: string
    location?: string
    // Color customization
    backgroundColor?: string
    textColor?: string
    logoColor?: string
    descriptionColor?: string
    headingColor?: string
    linkColor?: string
    linkHoverColor?: string
    socialIconColor?: string
    socialIconHoverColor?: string
    borderColor?: string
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
    // Color customization
    backgroundColor?: string
    textColor?: string
    logoColor?: string
    navigationColor?: string
    navigationHoverColor?: string
    searchIconColor?: string
    cartIconColor?: string
    accountIconColor?: string
    borderColor?: string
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
    showLogo?: boolean // <-- Added for logo toggle
    showDescription?: boolean // <-- Added for description toggle
    // Color customization
    backgroundColor?: string
    textColor?: string
    logoColor?: string
    descriptionColor?: string
    headingColor?: string
    linkColor?: string
    linkHoverColor?: string
    socialIconColor?: string
    socialIconHoverColor?: string
    borderColor?: string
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
    // Color customization
    backgroundColor?: string
    textColor?: string
    logoColor?: string
    navigationColor?: string
    navigationHoverColor?: string
    searchIconColor?: string
    cartIconColor?: string
    accountIconColor?: string
    borderColor?: string
}

export interface PerformanceEcommerceHeroSection extends BaseSection {
    _type: 'performanceEcommerceHero'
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
        backgroundColor?: string
        textColor?: string
        borderColor?: string
    }
    secondaryButton?: {
        text: string
        href: string
        variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
        backgroundColor?: string
        textColor?: string
        borderColor?: string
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
    // Color customization
    backgroundColor?: string
    textColor?: string
    logoColor?: string
    descriptionColor?: string
    headingColor?: string
    linkColor?: string
    linkHoverColor?: string
    socialIconColor?: string
    socialIconHoverColor?: string
    borderColor?: string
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
    // Color customization
    backgroundColor?: string
    textColor?: string
    logoColor?: string
    navigationColor?: string
    navigationHoverColor?: string
    searchIconColor?: string
    cartIconColor?: string
    accountIconColor?: string
    borderColor?: string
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
    // Color customization
    backgroundColor?: string
    textColor?: string
    logoColor?: string
    descriptionColor?: string
    headingColor?: string
    linkColor?: string
    linkHoverColor?: string
    socialIconColor?: string
    socialIconHoverColor?: string
    borderColor?: string
}

// Minimalist Theme Section Types
export interface MinimalistHeaderSection extends BaseSection {
    _type: 'minimalistHeader'
    title?: string
    logo?: {
        image?: string | { alt: string; src: string }
    }
    navigation?: Array<{
        name: string
        href: string
    }>
    showCart?: boolean
    showSocial?: boolean
    showInstagram?: boolean
    showTwitter?: boolean
    instagramHandle?: string
    twitterHandle?: string
    // Color customization
    backgroundColor?: string
    textColor?: string
    logoColor?: string
    navigationColor?: string
    navigationHoverColor?: string
    cartIconColor?: string
    socialIconColor?: string
    socialIconHoverColor?: string
    borderColor?: string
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
        image?: string | { alt: string; src: string }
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
    // Color customization
    backgroundColor?: string
    textColor?: string
    logoColor?: string
    descriptionColor?: string
    headingColor?: string
    linkColor?: string
    linkHoverColor?: string
    socialIconColor?: string
    socialIconHoverColor?: string
    borderColor?: string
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
    // Color customization
    backgroundColor?: string
    textColor?: string
    logoColor?: string
    navigationColor?: string
    navigationHoverColor?: string
    searchIconColor?: string
    cartIconColor?: string
    accountIconColor?: string
    borderColor?: string
}

export interface DrinksEcommerceHeroSection extends BaseSection {
    _type: 'drinksEcommerceHero'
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
        backgroundColor?: string
        textColor?: string
        borderColor?: string
    }
    secondaryButton?: {
        text: string
        href: string
        variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
        backgroundColor?: string
        textColor?: string
        borderColor?: string
    }
    heroImage?: {
        src: string
        alt: string
        width?: number
        height?: number
    }
    backgroundColor?: string
    textColor?: string
    layout?: "centered" | "split" | "fullBackground"
    showGlowEffects?: boolean
    showTitle?: boolean
    showBadge?: boolean
    showSubtitle?: boolean
    showDescription?: boolean
    showPrimaryButton?: boolean
    showSecondaryButton?: boolean
    showHeroImage?: boolean
    backgroundImage?: {
        src: string
        alt: string
    }
    useImageAsBackground?: boolean
    // Additional color customization props
    titleColor?: string
    subtitleColor?: string
    descriptionColor?: string
    badgeBackgroundColor?: string
    badgeTextColor?: string
    primaryButtonColor?: string
    primaryButtonTextColor?: string
    secondaryButtonColor?: string
    secondaryButtonTextColor?: string
    glowEffectColor1?: string
    glowEffectColor2?: string
    glowEffectColor3?: string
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
        image?: string | { alt: string; src: string }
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
    showLogoText?: boolean
    showDescription?: boolean
    showNewsletter?: boolean
    showSocialLinks?: boolean
    showCompanyLinks?: boolean
    showSupportLinks?: boolean
    showLegalLinks?: boolean
    showCopyright?: boolean
    // Color customization
    backgroundColor?: string
    textColor?: string
    logoColor?: string
    descriptionColor?: string
    headingColor?: string
    linkColor?: string
    linkHoverColor?: string
    socialIconColor?: string
    socialIconHoverColor?: string
    borderColor?: string
}

export interface BasaltHeaderSection extends BaseSection {
    _type: 'basaltHeader'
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
    // Color customization
    backgroundColor?: string
    textColor?: string
    logoColor?: string
    navigationColor?: string
    navigationHoverColor?: string
    searchIconColor?: string
    cartIconColor?: string
    accountIconColor?: string
    borderColor?: string
}

export interface BasaltEcommerceHeroSection extends BaseSection {
    _type: 'basaltEcommerceHero'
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
        backgroundColor?: string
        textColor?: string
        borderColor?: string
    }
    secondaryButton?: {
        text: string
        href: string
        variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
        backgroundColor?: string
        textColor?: string
        borderColor?: string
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
    showTitle?: boolean
    showBadge?: boolean
    showSubtitle?: boolean
    showDescription?: boolean
    showPrimaryButton?: boolean
    showSecondaryButton?: boolean
    showHeroImage?: boolean
}

export interface BasaltProductGridSection extends BaseSection {
    _type: 'basaltProductGrid'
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

export interface BasaltBestSellersSection extends BaseSection {
    _type: 'basaltBestSellers'
    title?: string
    products?: Array<{
        id: string
        name: string
        price: number
        image: string
    }>
    showTitle?: boolean
    maxProducts?: number
    selectedProducts?: string[]
}

export interface BasaltFooterSection extends BaseSection {
    _type: 'basaltFooter'
    logo?: {
        text?: string
        image?: string | { alt: string; src: string }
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
    copyright?: string
    showLogoText?: boolean
    showDescription?: boolean
    showSocialLinks?: boolean
    showCompanyLinks?: boolean
    showSupportLinks?: boolean
    showLegalLinks?: boolean
    showCopyright?: boolean
    // Color customization
    backgroundColor?: string
    textColor?: string
    logoColor?: string
    descriptionColor?: string
    headingColor?: string
    linkColor?: string
    linkHoverColor?: string
    socialIconColor?: string
    socialIconHoverColor?: string
    borderColor?: string
}

// AUE SOBOL Theme Section Types
export interface AueSobolHeaderSection extends BaseSection {
    _type: 'aueSobolHeader'
    title?: string
    logo?: {
        image?: string | { alt: string; src: string }
    }
    navigation?: Array<{
        name: string
        href: string
    }>
    showCart?: boolean
    titleColor?: string
    // Color customization
    backgroundColor?: string
    textColor?: string
    logoColor?: string
    navigationColor?: string
    navigationHoverColor?: string
    cartIconColor?: string
    borderColor?: string
}

export interface AueSobolEcommerceHeroSection extends BaseSection {
    _type: 'aueSobolEcommerceHero'
    quote?: string
    textColor?: string
    showDivider?: boolean
    // Color customization
    backgroundColor?: string
}

export interface AueSobolProductGridSection extends BaseSection {
    _type: 'aueSobolProductGrid'
    title?: string
    titleColor?: string
    showDivider?: boolean
    gridStyle?: 'books' | 'uniform'
    gridCols?: 1 | 2 | 3 | 4 | 5 | 6
    maxProducts?: number
    selectedProducts?: string[]
}

export interface AueSobolGallerySection extends BaseSection {
    _type: 'aueSobolGallery'
    title?: string
    titleColor?: string
    gridCols?: 1 | 2 | 3 | 4
    images?: Array<{
        id: string
        image: string
        title: string
    }>
}

export interface AueSobolFooterSection extends BaseSection {
    _type: 'aueSobolFooter'
    newsletter?: {
        title?: string
        description?: string
        placeholder?: string
        buttonText?: string
    }
    showNewsletter?: boolean
    brandName?: string
    logo?: {
        image?: string | { alt: string; src: string }
    }
    brandColor?: string
    showSocial?: boolean
    social?: {
        instagram?: string
        email?: string
    }
    credits?: string
    // Color customization
    backgroundColor?: string
    textColor?: string
    logoColor?: string
    descriptionColor?: string
    headingColor?: string
    linkColor?: string
    linkHoverColor?: string
    socialIconColor?: string
    socialIconHoverColor?: string
    borderColor?: string
}

export type Section =
    | HeroSection
    | EcommerceHeroSection
    | ProductGridSection
    | CategoryGridSection
    | ProductDetailsSection
    | HeaderSection
    | FooterSection
    | SearchResultsSection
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
    | BasaltHeaderSection
    | BasaltEcommerceHeroSection
    | BasaltProductGridSection
    | BasaltBestSellersSection
    | BasaltFooterSection
    | AueSobolHeaderSection
    | AueSobolEcommerceHeroSection
    | AueSobolProductGridSection
    | AueSobolGallerySection
    | AueSobolFooterSection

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
    template: 'ecomm' | 'fashion' | 'skincare' | 'portfolio' | 'business' | 'blog' | 'fitness' | 'performance' | 'tavi' | 'minimalist' | 'drinks' | 'basalt' | 'aue-sobol'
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