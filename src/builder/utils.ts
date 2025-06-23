import { Section, Template, SectionType } from '@/types/builder'

// Generate a unique key for sections
export function generateSectionKey(): string {
    return `section_${Math.random().toString(36).substr(2, 9)}`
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
        textColor: 'text-gray-50'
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
        showWishlistButton: true,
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
        showWishlistButton: true,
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
        showWishlist: true,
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

// Template definitions
export const templates: Template[] = [
    {
        id: 'portfolio',
        name: 'Portfolio',
        description: 'Perfect for creatives, designers, and freelancers',
        preview: '/templates/portfolio-preview.jpg',
        sections: ['hero', 'about', 'portfolio', 'testimonials', 'contact'],
        defaultSections: [
            createSection('hero'),
            createSection('about'),
            createSection('portfolio'),
            createSection('testimonials'),
            createSection('contact'),
        ]
    },
    {
        id: 'business',
        name: 'Business',
        description: 'Ideal for service-based businesses and consultants',
        preview: '/templates/business-preview.jpg',
        sections: ['hero', 'about', 'services', 'testimonials', 'contact'],
        defaultSections: [
            createSection('hero'),
            createSection('about'),
            createSection('services'),
            createSection('testimonials'),
            createSection('contact'),
        ]
    },
    {
        id: 'blog',
        name: 'Blog',
        description: 'Great for bloggers, writers, and content creators',
        preview: '/templates/blog-preview.jpg',
        sections: ['hero', 'about', 'blog', 'contact'],
        defaultSections: [
            createSection('hero'),
            createSection('about'),
            createSection('blog'),
            createSection('contact'),
        ]
    },
    {
        id: 'ecommerce',
        name: 'E-commerce',
        description: 'Perfect for online stores and product catalogs',
        preview: '/templates/ecommerce-preview.jpg',
        sections: ['ecommerceHero', 'productGrid', 'categoryGrid', 'contact'],
        defaultSections: [
            createSection('ecommerceHero'),
            createSection('productGrid'),
            createSection('categoryGrid'),
            createSection('contact'),
        ]
    }
]

// Get template by ID
export function getTemplate(templateId: string): Template | undefined {
    return templates.find(template => template.id === templateId)
}

// Validate section data
export function validateSection(section: Section): boolean {
    if (!section._type || !section._key) {
        return false
    }

    // Add specific validation for each section type
    switch (section._type) {
        case 'hero':
            return !!(section as any).headline
        case 'about':
            return !!(section as any).title
        case 'services':
            return !!(section as any).title
        case 'portfolio':
            return !!(section as any).title
        case 'testimonials':
            return !!(section as any).title
        case 'contact':
            return !!(section as any).title
        case 'blog':
            return !!(section as any).title
        case 'custom':
            return true // Custom sections are always valid
        case 'ecommerceHero':
            return !!(section as any).title
        case 'productGrid':
            return !!(section as any).title
        case 'categoryGrid':
            return !!(section as any).categoryName
        case 'productDetails':
            return true // Product details sections are always valid
        case 'header':
            return true // Header sections are always valid
        case 'footer':
            return true // Footer sections are always valid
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
