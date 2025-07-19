import { Section, Template, SectionType } from '@/types/builder'

// Generate a unique key for sections
export function generateSectionKey(): string {
    // Use timestamp + random for better uniqueness
    const timestamp = Date.now().toString(36)
    const random = Math.random().toString(36).substr(2, 9)
    return `section_${timestamp}_${random}`
}

// Default section data for different types
export const defaultSectionData: Record<SectionType, Partial<Section>> = {
    hero: {
        _type: 'hero',
        headline: 'Your Amazing Headline',
        subheadline: 'Describe what makes you special and capture attention',
        layout: 'center',
        ctaText: 'Get Started',
    },
    about: {
        _type: 'about',
        title: 'About Us',
        content: [
            {
                _type: 'block',
                children: [
                    {
                        _type: 'span',
                        text: 'Tell your story and connect with your audience. Share what makes you unique and why people should choose you.',
                    }
                ]
            }
        ],
        layout: 'image-left',
    },
    services: {
        _type: 'services',
        title: 'Our Services',
        description: 'Discover what we can do for you',
        services: [
            {
                title: 'Service 1',
                description: 'Description of your first service',
                icon: 'Star',
                price: '$99'
            },
            {
                title: 'Service 2',
                description: 'Description of your second service',
                icon: 'Heart',
                price: '$199'
            }
        ]
    },
    portfolio: {
        _type: 'portfolio',
        title: 'Our Work',
        description: 'Check out some of our recent projects',
        projects: []
    },
    testimonials: {
        _type: 'testimonials',
        title: 'What Clients Say',
        testimonials: []
    },
    contact: {
        _type: 'contact',
        title: 'Get In Touch',
        description: 'Ready to work together? Let\'s talk!',
        showForm: true
    },
    blog: {
        _type: 'blog',
        title: 'Latest Posts',
        description: 'Stay updated with our latest thoughts and insights',
        posts: []
    },
    custom: {
        _type: 'custom',
        title: 'Custom Section',
        content: [
            {
                _type: 'block',
                children: [
                    {
                        _type: 'span',
                        text: 'Add your custom content here. This section can be anything you want it to be.',
                    }
                ]
            }
        ]
    },
    ecommerceHero: {
        _type: 'ecommerceHero',
        title: 'Smart gear for developers',
        subtitle: 'The 2025 Collection',
        description: 'Premium products for tech enthusiasts who want to know everything.',
        badge: {
            text: 'New Collection 2024',
            color: 'blue-500'
        },
        primaryButton: {
            text: 'Shop Now',
            href: '/products'
        },
        secondaryButton: {
            text: 'Learn More',
            href: '/about'
        },
        layout: 'split',
        showGlowEffects: true,
        backgroundColor: 'bg-gray-950',
        // textColor: 'text-gray-50'
    },
    productGrid: {
        _type: 'productGrid',
        title: 'Featured Products',
        description: 'Check out our latest collection',
        showTitle: true,
        showDescription: true,
        showViewAllButton: true,
        viewAllLink: '/products',
        viewAllText: 'View all',
        gridCols: 4,
        showCategory: true,
        emptyStateMessage: 'No products available yet.',
        maxProducts: 8,
        selectedProducts: []
    },
    categoryGrid: {
        _type: 'categoryGrid',
        categoryName: 'All Products',
        categorySlug: 'all',
        categoryDescription: 'Browse our complete collection',
        showBreadcrumb: true,
        showCategoryNavigation: true,
        gridCols: 4,
        selectedProducts: []
    },
    productDetails: {
        _type: 'productDetails',
        layout: 'side-by-side',
        showQuantitySelector: true,
        showAddToCartButton: true,
        showVariantSelector: true,
        showDescription: true,
        showSpecifications: true,
        showBreadcrumbs: true,
        backgroundColor: '#ffffff',
        textColor: '#000000'
    },
    header: {
        _type: 'header',
        logo: {
            src: '/next.svg',
            alt: 'Logo',
            width: 110,
            height: 40
        },
        categories: [
            { name: 'Apparel', slug: 'apparel', count: 24 },
            { name: 'Accessories', slug: 'accessories', count: 18 }
        ],
        showSearch: true,
        showCart: true,
        externalLinks: [
            { name: 'What\'s Cluely?', href: 'https://cluely.com/', external: true }
        ],
        isSticky: true
    },
    footer: {
        _type: 'footer',
        logo: {
            src: '/next.svg',
            alt: 'Logo',
            width: 110,
            height: 40
        },
        description: 'Store powered by Elevyn.',
        socialLinks: [],
        companyLinks: [],
        supportLinks: [],
        legalLinks: []
    },
    // Fashion theme defaults
    fashionHeader: {
        _type: 'fashionHeader',
        title: 'LUXE',
        logo: {
            text: 'LUXE'
        },
        navigation: [
            { name: 'New', href: '/new' },
            { name: 'Women', href: '/women' },
            { name: 'Men', href: '/men' },
            { name: 'Sale', href: '/sale' }
        ],
        showCart: true,
        showAccount: true,
        showSearch: true
    },
    fashionEcommerceHero: {
        _type: 'fashionEcommerceHero',
        title: 'Luxury Fashion Collection',
        subtitle: 'Autumn/Winter 2024',
        description: 'Discover our exclusive collection of premium fashion pieces.',
        badge: {
            text: 'New Collection',
            color: 'pink-500'
        },
        primaryButton: {
            text: 'Shop Now',
            href: '/products'
        },
        secondaryButton: {
            text: 'View Lookbook',
            href: '/lookbook'
        },
        layout: 'split',
        showGlowEffects: true,
        backgroundColor: 'bg-black',
        textColor: 'text-white'
    },
    fashionProductGrid: {
        _type: 'fashionProductGrid',
        title: 'Featured Products',
        description: 'Curated selection from our latest collection',
        showTitle: true,
        showDescription: true,
        showViewAllButton: true,
        viewAllLink: '/products',
        viewAllText: 'View all',
        gridCols: 4,
        showCategory: true,
        emptyStateMessage: 'No products available yet.',
        maxProducts: 8,
        selectedProducts: []
    },
    fashionFooter: {
        _type: 'fashionFooter',
        logo: {
            src: '/next.svg',
            alt: 'Logo',
            width: 110,
            height: 40
        },
        description: 'Luxury fashion powered by Elevyn.',
        socialLinks: [],
        companyLinks: [],
        supportLinks: [],
        legalLinks: []
    },
    // Skincare theme defaults
    skincareHeader: {
        _type: 'skincareHeader',
        title: 'Glow Beauty',
        logo: {
            text: 'Glow Beauty'
        },
        navigation: [
            { name: 'Home', href: '/' },
            { name: 'Products', href: '/products' },
            { name: 'About', href: '/about' },
            { name: 'Contact', href: '/contact' }
        ],
        showCart: true,
        showAccount: true
    },
    skincareEcommerceHero: {
        _type: 'skincareEcommerceHero',
        title: 'Natural Skincare Essentials',
        subtitle: 'Glow Collection',
        description: 'Discover clean, natural skincare products for radiant skin.',
        badge: {
            text: 'Natural & Organic',
            color: 'green-500'
        },
        primaryButton: {
            text: 'Shop Now',
            href: '/products'
        },
        secondaryButton: {
            text: 'Learn More',
            href: '/about'
        },
        layout: 'split',
        showGlowEffects: false,
        backgroundColor: 'bg-green-50',
        textColor: 'text-gray-800'
    },
    skincareProductGrid: {
        _type: 'skincareProductGrid',
        title: 'Bestselling Products',
        description: 'Our most loved skincare essentials',
        showTitle: true,
        showDescription: true,
        showViewAllButton: true,
        viewAllLink: '/products',
        viewAllText: 'View all',
        gridCols: 3,
        showCategory: true,
        emptyStateMessage: 'No products available yet.',
        maxProducts: 6,
        selectedProducts: []
    },
    skincareFooter: {
        _type: 'skincareFooter',
        logo: {
            src: '/next.svg',
            alt: 'Logo',
            width: 110,
            height: 40
        },
        description: 'Natural beauty powered by Elevyn.',
        socialLinks: [],
        companyLinks: [],
        supportLinks: [],
        legalLinks: []
    },
    fitnessHeader: {
        _type: 'fitnessHeader',
        title: 'Energetic',
        logo: {
            text: 'Energetic'
        },
        navigation: [
            { name: 'Home', href: '/' },
            { name: 'Products', href: '/products' },
            { name: 'About', href: '/about' },
            { name: 'Contact', href: '/contact' }
        ],
        showCart: true,
        showAccount: true
    },
    fitnessEcommerceHero: {
        _type: 'fitnessEcommerceHero',
        title: 'Energetic Collection',
        subtitle: 'Autumn/Winter 2024',
        description: 'Discover our exclusive collection of premium fitness pieces.',
        badge: {
            text: 'New Collection'
        },
        primaryButton: {
            text: 'Shop Now',
            href: '/products'
        },
        secondaryButton: {
            text: 'View Lookbook',
            href: '/lookbook'
        },
        layout: 'split',
        showGlowEffects: true,
        backgroundColor: 'bg-black',
        textColor: 'text-white'
    },
    fitnessProductGrid: {
        _type: 'fitnessProductGrid',
        title: 'Featured Products',
        description: 'Curated selection from our latest collection',
        showTitle: true,
        showDescription: true,
        showViewAllButton: true,
        viewAllLink: '/products',
        viewAllText: 'View all',
        gridCols: 4,
        showCategory: true,
        // showWishlistButton: true,
        maxProducts: 8,
        selectedProducts: [],
        emptyStateMessage: 'No products available yet.'
    },
    fitnessFooter: {
        _type: 'fitnessFooter',
        logo: {
            image: '/next.svg',
            text: 'Energetic'
        },
        description: 'Energetic fitness powered by Elevyn.',
        socialLinks: [],
        companyLinks: [],
        supportLinks: [],
        legalLinks: []
    },
    // Performance theme defaults
    performanceHeader: {
        _type: 'performanceHeader',
        title: 'yourbrand',
        logo: {
            text: 'yourbrand'
        },
        navigation: [
            { name: 'WOMEN', href: '/women' },
            { name: 'MEN', href: '/men' },
            { name: 'ACCESSORIES', href: '/accessories' },
            { name: 'SALE', href: '/sale' }
        ],
        showCart: true,
        showAccount: true,
        showSearch: true
    },
    performanceEcommerceHero: {
        _type: 'performanceEcommerceHero',
        title: 'UNLOCK YOUR POTENTIAL',
        subtitle: 'Performance Apparel',
        description: 'Elevate your training with premium athletic wear designed for peak performance.',
        badge: {
            text: 'NEW COLLECTION',
            color: 'white'
        },
        primaryButton: {
            text: 'SHOP NOW',
            href: '/products'
        },
        secondaryButton: {
            text: 'EXPLORE',
            href: '/collections'
        },
        layout: 'split',
        showGlowEffects: false,
        backgroundColor: 'bg-black',
        textColor: 'text-white'
    },
    performanceProductGrid: {
        _type: 'performanceProductGrid',
        title: 'FEATURED PRODUCTS',
        description: 'Discover our latest high-performance athletic wear',
        showTitle: true,
        showDescription: true,
        showViewAllButton: true,
        viewAllLink: '/products',
        viewAllText: 'VIEW ALL',
        gridCols: 4,
        showCategory: true,
        emptyStateMessage: 'No products available yet.',
        maxProducts: 8,
        selectedProducts: [],
        showFeaturedOnly: false
    },
    performanceFooter: {
        _type: 'performanceFooter',
        logo: {
            text: 'yourbrand'
        },
        description: 'Unlock your potential with premium athletic wear designed for peak performance.',
        socialLinks: [],
        companyLinks: [
            { name: 'About Us', href: '/about' },
            { name: 'Contact Us', href: '/contact' }
        ],
        supportLinks: [
            { name: 'Help Center', href: '/help' },
            { name: 'Size Guide', href: '/size-guide' }
        ],
        legalLinks: [
            { name: 'Privacy Policy', href: '/privacy' },
            { name: 'Terms of Service', href: '/terms' }
        ]
    },
    // Tavi theme defaults
    taviHeader: {
        _type: 'taviHeader',
        title: 'Lazy Rani',
        logo: {
            text: 'Lazy Rani'
        },
        navigation: [
            { name: 'New In', href: '/new' },
            { name: 'Dresses', href: '/dresses' },
            { name: 'Tops', href: '/tops' },
            { name: 'Bottoms', href: '/bottoms' }
        ],
        showCart: true,
        showAccount: true,
        showSearch: true
    },
    taviEcommerceHero: {
        _type: 'taviEcommerceHero',
        title: 'Summer Staples',
        subtitle: 'Effortless elegance for every occasion',
        description: 'Discover our curated collection of feminine pieces that blend comfort with sophisticated style.',
        showBadge: false,
        badge: {
            text: 'New Collection',
            color: 'slate-100'
        },
        primaryButton: {
            text: 'Shop Now',
            href: '/products'
        },
        secondaryButton: {
            text: 'View Lookbook',
            href: '/lookbook'
        },
        layout: 'centered',
        showGlowEffects: false,
        backgroundColor: 'bg-white',
        textColor: 'text-gray-900'
    },
    taviProductGrid: {
        _type: 'taviProductGrid',
        title: 'Featured Products',
        description: 'Discover our curated selection of elegant pieces',
        showTitle: true,
        showDescription: true,
        showViewAllButton: true,
        viewAllLink: '/products',
        viewAllText: 'View All',
        gridCols: 4,
        showCategory: true,
        emptyStateMessage: 'No products available yet.',
        maxProducts: 8,
        selectedProducts: [],
        showFeaturedOnly: false
    },
    taviFooter: {
        _type: 'taviFooter',
        logo: {
            text: 'Lazy Rani'
        },
        description: 'Effortless elegance for the modern woman. Discover pieces that blend comfort with sophisticated style.',
        socialLinks: [],
        showCompanySection: true,
        companyTitle: 'Company',
        companyLinks: [
            { name: 'About Us', href: '/about' },
            { name: 'Contact Us', href: '/contact' }
        ],
        showSupportSection: true,
        supportTitle: 'Support',
        supportLinks: [
            { name: 'Help Center', href: '/help' },
            { name: 'Size Guide', href: '/size-guide' }
        ],
        showLegalSection: true,
        legalLinks: [
            { name: 'Privacy Policy', href: '/privacy' },
            { name: 'Terms of Service', href: '/terms' }
        ]
    },
    // Minimalist theme defaults
    minimalistHeader: {
        _type: 'minimalistHeader',
        title: 'Minimalist',
        logo: {
            image: ''
        },
        navigation: [
            { name: 'Shop', href: '/products' },
            { name: 'Lookbook', href: '/lookbook' },
            { name: 'About', href: '/about' },
            { name: 'Contact', href: '/contact' }
        ],
        showCart: true,
        showSocial: true,
        instagramHandle: '',
        twitterHandle: ''
    },
    minimalistEcommerceHero: {
        _type: 'minimalistEcommerceHero',
        navigation: [
            { name: 'All', href: '/products' },
            { name: 'Tops', href: '/products/tops' },
            { name: 'Bottoms', href: '/products/bottoms' },
            { name: 'Sale', href: '/products/sale' }
        ],
        backgroundColor: 'bg-white'
    },
    minimalistProductGrid: {
        _type: 'minimalistProductGrid',
        title: '',
        description: '',
        showTitle: false,
        showDescription: false,
        showViewAllButton: false,
        viewAllLink: '/products',
        viewAllText: 'View All',
        gridCols: 4,
        showCategory: false,
        emptyStateMessage: 'No products available yet.',
        maxProducts: 8,
        selectedProducts: []
    },
    minimalistFooter: {
        _type: 'minimalistFooter',
        logo: {
            text: 'Minimalist'
        },
        description: 'Clean design meets modern functionality.',
        socialLinks: [],
        companyLinks: [
            { name: 'About Us', href: '/about' },
            { name: 'Contact Us', href: '/contact' }
        ],
        supportLinks: [
            { name: 'Help Center', href: '/help' },
            { name: 'Shipping Info', href: '/shipping' }
        ],
        legalLinks: [
            { name: 'Privacy Policy', href: '/privacy' },
            { name: 'Terms of Service', href: '/terms' }
        ]
    },
    // Drinks theme defaults
    drinksHeader: {
        _type: 'drinksHeader',
        title: 'COMPANY',
        logo: {
            text: 'COMPANY'
        },
        navigation: [
            { name: 'SHOP', href: '/shop' },
            { name: 'ABOUT', href: '/about' },
            { name: 'CONTACT', href: '/contact' }
        ],
        showCart: true,
        showAccount: true,
        showSearch: true
    },
    drinksEcommerceHero: {
        _type: 'drinksEcommerceHero',
        title: 'Refreshing Energy',
        subtitle: 'Premium Crafted Beverages',
        description: 'Discover the perfect blend of premium ingredients and sparkling refreshment. Naturally flavored, zero sugar, maximum enjoyment for every moment.',
        badge: {
            text: 'NEW FLAVOR',
            color: '#F6FF54'
        },
        primaryButton: {
            text: 'SHOP NOW',
            href: '/shop'
        },
        secondaryButton: {
            text: 'LEARN MORE',
            href: '/about'
        },
        layout: 'split',
        showGlowEffects: true,
        backgroundColor: 'bg-blue-900',
        textColor: 'text-white'
    },
    drinksProductGrid: {
        _type: 'drinksProductGrid',
        title: 'OUR FLAVORS',
        description: 'Discover our premium collection of refreshing vodka sodas',
        showTitle: true,
        showDescription: true,
        showViewAllButton: true,
        viewAllLink: '/shop',
        viewAllText: 'VIEW ALL FLAVORS',
        gridCols: 3,
        showCategory: false,
        emptyStateMessage: 'No flavors available',
        maxProducts: 6,
        selectedProducts: []
    },
    drinksFooter: {
        _type: 'drinksFooter',
        logo: {
            text: 'COMPANY'
        },
        description: 'Premium vodka soda crafted for those who live life at full speed. Zero sugar, maximum flavor.',
        socialLinks: [
            { name: 'Instagram', href: '#', icon: 'instagram' },
            { name: 'Twitter', href: '#', icon: 'twitter' },
            { name: 'Facebook', href: '#', icon: 'facebook' },
            { name: 'YouTube', href: '#', icon: 'youtube' }
        ],
        companyLinks: [
            { name: 'About Us', href: '/about' },
            { name: 'Our Story', href: '/story' },
            { name: 'Careers', href: '/careers' },
            { name: 'Press', href: '/press' }
        ],
        supportLinks: [
            { name: 'Contact', href: '/contact' },
            { name: 'FAQ', href: '/faq' },
            { name: 'Shipping', href: '/shipping' },
            { name: 'Returns', href: '/returns' }
        ],
        legalLinks: [
            { name: 'Privacy Policy', href: '/privacy' },
            { name: 'Terms of Service', href: '/terms' },
            { name: 'Cookie Policy', href: '/cookies' }
        ]
    }
}

// Create a new section with default data
export function createSection(type: SectionType): Section {
    const defaultData = defaultSectionData[type]
    // Deep clone to ensure arrays and objects are not shared between sections
    return {
        ...JSON.parse(JSON.stringify(defaultData)),
        _key: generateSectionKey(),
        _type: type,
    } as Section
}

// Template definitions with factory functions to ensure fresh instances
export const templates: Template[] = [
    {
        id: 'ecomm',
        name: 'E-commerce (Generic)',
        description: 'Perfect for online stores with standard styling',
        preview: '/templates/ecommerce-preview.jpg',
        sections: ['header', 'ecommerceHero', 'productGrid', 'footer'],
        defaultSections: [] // Will be generated on demand
    },
    {
        id: 'fashion',
        name: 'Fashion Store',
        description: 'Luxury fashion styling with bold black and pink design',
        preview: '/templates/fashion-preview.jpg',
        sections: ['fashionHeader', 'fashionEcommerceHero', 'fashionProductGrid', 'fashionFooter'],
        defaultSections: [] // Will be generated on demand
    },
    {
        id: 'skincare',
        name: 'Beauty & Wellness',
        description: 'Clean, natural styling for skincare and wellness brands',
        preview: '/templates/skincare-preview.jpg',
        sections: ['skincareHeader', 'skincareEcommerceHero', 'skincareProductGrid', 'skincareFooter'],
        defaultSections: [] // Will be generated on demand
    },
    {
        id: 'portfolio',
        name: 'Portfolio',
        description: 'Perfect for creatives, designers, and freelancers',
        preview: '/templates/portfolio-preview.jpg',
        sections: ['hero', 'about', 'portfolio', 'testimonials', 'contact'],
        defaultSections: [] // Will be generated on demand
    },
    {
        id: 'business',
        name: 'Business Services',
        description: 'Ideal for service-based businesses and consultants',
        preview: '/templates/business-preview.jpg',
        sections: ['hero', 'about', 'services', 'testimonials', 'contact'],
        defaultSections: [] // Will be generated on demand
    },
    {
        id: 'blog',
        name: 'Blog',
        description: 'Great for bloggers, writers, and content creators',
        preview: '/templates/blog-preview.jpg',
        sections: ['hero', 'about', 'blog', 'contact'],
        defaultSections: [] // Will be generated on demand
    },
    {
        id: 'fitness',
        name: 'Fitness Store',
        description: 'Energetic, bold design for fitness brands and stores',
        preview: '/templates/fitness-preview.jpg',
        sections: ['fitnessHeader', 'fitnessEcommerceHero', 'fitnessProductGrid', 'fitnessFooter'],
        defaultSections: [] // Will be generated on demand
    },
    {
        id: 'performance',
        name: 'Performance',
        description: 'Athletic performance styling with bold black and white design for high-performance brands',
        preview: '/templates/performance-preview.jpg',
        sections: ['performanceHeader', 'performanceEcommerceHero', 'performanceProductGrid', 'performanceFooter'],
        defaultSections: [] // Will be generated on demand
    },
    {
        id: 'tavi',
        name: 'Tavi',
        description: 'Soft, feminine aesthetic with cool pink tones and elegant typography for modern fashion brands',
        preview: '/templates/tavi-preview.jpg',
        sections: ['taviHeader', 'taviEcommerceHero', 'taviProductGrid', 'taviFooter'],
        defaultSections: [] // Will be generated on demand
    },
    {
        id: 'minimalist',
        name: 'Minimalist',
        description: 'Clean, minimalist design with neutral colors and elegant typography inspired by Squarespace aesthetic',
        preview: '/templates/minimalist-preview.jpg',
        sections: ['minimalistHeader', 'minimalistEcommerceHero', 'minimalistProductGrid', 'minimalistFooter'],
        defaultSections: [] // Will be generated on demand
    },
    {
        id: 'drinks',
        name: 'Drinks & Beverages',
        description: 'Energetic, vibrant design perfect for beverage brands with bold colors and dynamic styling',
        preview: '/templates/drinks-preview.jpg',
        sections: ['drinksHeader', 'drinksEcommerceHero', 'drinksProductGrid', 'drinksFooter'],
        defaultSections: [] // Will be generated on demand
    }
]

// Create fresh template sections on demand
export function getTemplateSections(templateId: string): Section[] {
    const template = templates.find(t => t.id === templateId)
    if (!template) return []

    return template.sections.map(sectionType => createSection(sectionType))
}

// Get template by ID
export function getTemplate(templateId: string): Template | undefined {
    return templates.find(template => template.id === templateId)
}

// Simple helper to check for a non-empty string property without using `any`
const hasNonEmptyStringProp = <T extends object, K extends PropertyKey>(
    obj: T,
    key: K
): boolean => {
    return (
        key in obj &&
        typeof (obj as Record<K, unknown>)[key] === 'string' &&
        !!(obj as Record<K, string>)[key]
    )
}

// Validate section data
export function validateSection(section: Section): boolean {
    if (!section._type || !section._key) {
        return false
    }

    // Add specific validation for each section type
    switch (section._type) {
        case 'hero':
            return hasNonEmptyStringProp(section, 'headline')
        case 'about':
        case 'services':
        case 'portfolio':
        case 'testimonials':
        case 'contact':
        case 'blog':
        case 'ecommerceHero':
        case 'productGrid':
        case 'fashionEcommerceHero':
        case 'fashionProductGrid':
        case 'skincareEcommerceHero':
        case 'skincareProductGrid':
        case 'fitnessEcommerceHero':
        case 'fitnessProductGrid':
        case 'performanceEcommerceHero':
        case 'performanceProductGrid':
        case 'taviEcommerceHero':
        case 'taviProductGrid':
            return hasNonEmptyStringProp(section, 'title')
        case 'categoryGrid':
            return hasNonEmptyStringProp(section, 'categoryName')
        case 'custom':
        case 'productDetails':
        case 'header':
        case 'footer':
        case 'fashionHeader':
        case 'fashionFooter':
        case 'skincareHeader':
        case 'skincareFooter':
        case 'fitnessHeader':
        case 'fitnessFooter':
        case 'performanceFooter':
        case 'performanceHeader':
        case 'taviHeader':
        case 'taviFooter':
        case 'minimalistHeader':
        case 'minimalistEcommerceHero':
        case 'minimalistProductGrid':
        case 'minimalistFooter':
        case 'drinksHeader':
        case 'drinksEcommerceHero':
        case 'drinksProductGrid':
        case 'drinksFooter':
            return true // Always valid
        default:
            return false
    }
}

// Deep clone a section (useful for duplication)
export function cloneSection(section: Section): Section {
    return {
        ...JSON.parse(JSON.stringify(section)),
        _key: generateSectionKey()
    }
}

// Generate a random subdomain
export function generateSubdomain(): string {
    const adjectives = ['awesome', 'amazing', 'brilliant', 'creative', 'dynamic', 'elegant', 'fantastic', 'genius', 'incredible', 'magical']
    const nouns = ['site', 'studio', 'works', 'lab', 'hub', 'space', 'digital', 'creative', 'design', 'portfolio']

    const adjective = adjectives[Math.floor(Math.random() * adjectives.length)]
    const noun = nouns[Math.floor(Math.random() * nouns.length)]
    const number = Math.floor(Math.random() * 999) + 1

    return `${adjective}-${noun}-${number}`
}
