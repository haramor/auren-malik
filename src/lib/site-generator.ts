import { db } from '@/lib/db';
// import { v4 as uuidv4 } from 'uuid'; // Removed - no longer needed
import { processProductImageUrl } from '@/lib/image-helpers';
import { 
    cacheSite, 
    cacheSiteStructure, 
    cacheProduct,
    invalidateUserSitesCache
} from '@/lib/cache';
import type { 
    Section,
    HeaderSection,
    FooterSection,
    FashionHeaderSection,
    FashionFooterSection,
    SkincareHeaderSection,
    SkincareFooterSection,
    FitnessHeaderSection,
    FitnessFooterSection,
    PerformanceHeaderSection,
    PerformanceFooterSection,
    TaviHeaderSection,
    TaviFooterSection,
    MinimalistHeaderSection,
    MinimalistFooterSection,
    DrinksHeaderSection,
    DrinksFooterSection,
    AueSobolHeaderSection as _AueSobolHeaderSection,
    AueSobolFooterSection as _AueSobolFooterSection
} from '@/types/builder';

export interface SiteStructure {
    siteData: {
        subdomain: string;
        title: string;
        description?: string;
        primaryColor?: string;
        secondaryColor?: string;
        template?: string; // Add template here
    };
    marketingContent: {
        heroHeadline: string;
        heroSubtext: string;
    };
    productData: {
        title: string;
        shortDescription?: string;
        description?: string;
        basePrice: number;
        category: string;
        sku?: string;
        seoTitle?: string;
        seoDescription?: string;
        specifications?: Array<{ name: string; value: string }>;
        tags?: string[];
    };
}

const API_KEY = process.env.GEMINI_API_KEY || '';
const PREPROCESSOR_MODEL_NAME = 'gemini-1.5-flash-latest';
const PREPROCESSOR_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${PREPROCESSOR_MODEL_NAME}:generateContent?key=${API_KEY}`;

/**
 * Analyzes conversation history and product information to generate comprehensive site data
 */
export async function generateSiteFromConversation(
    conversationHistory: Array<{ role: string; content: string }>,
    productImageJson?: unknown,
    _productImageUrl?: string
): Promise<Record<string, unknown>> {
    const systemInstruction = `You are an expert e-commerce site generator. Analyze the conversation history and product information to create a comprehensive online store.

Generate a JSON response with the following structure:

{
  "siteData": {
    "subdomain": "suggested-subdomain-based-on-brand",
    "title": "Brand/Store Name",
    "description": "Compelling store description",
    "primaryColor": "#000000",
    "secondaryColor": "#ffffff"
  },
  "marketingContent": {
    "heroHeadline": "Compelling headline that captures brand essence",
    "heroSubtext": "Supporting text that explains value proposition"
  },
  "productData": {
    "title": "Product Name",
    "shortDescription": "Brief product description",
    "description": "Detailed product description with benefits",
    "basePrice": 2999,
    "category": "apparel",
    "sku": "PROD-001",
    "seoTitle": "SEO optimized title",
    "seoDescription": "SEO meta description",
    "specifications": [
      {"name": "Material", "value": "Cotton"},
      {"name": "Size", "value": "One Size"}
    ],
    "tags": ["premium", "comfortable", "stylish"]
  }
}

Guidelines:
- Analyze the conversation to understand the brand, product, and target audience
- Create a memorable, brandable subdomain (lowercase, no spaces, hyphens ok)
- Generate compelling marketing copy that resonates with the target audience
- Price should be in cents (e.g., 2999 for $29.99)
- Use appropriate category: apparel, accessories, electronics, home-garden, sports-fitness, books-media, art-crafts, beauty-health, toys-games, other
- Create realistic specifications based on the product type
- Generate relevant tags for SEO and filtering
- Keep descriptions engaging but professional
- Ensure all content is cohesive and on-brand

Be creative but realistic. The goal is to create a compelling online store that would convert visitors into customers.`;

    const conversationText = conversationHistory
        .map(msg => `${msg.role}: ${msg.content}`)
        .join('\n');

    const productImageText = productImageJson ? 
        `Product Image Information: ${JSON.stringify(productImageJson)}` : 
        'No product image information provided.';

    const prompt = `${systemInstruction}\n\nConversation History:\n${conversationText}\n\n${productImageText}\n\nGenerate the site structure:`;

    try {
        const response = await fetch(PREPROCESSOR_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 2048,
                },
            }),
        });

        if (!response.ok) {
            throw new Error(`Gemini API error: ${response.status}`);
        }

        const data = await response.json();
        const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!generatedText) {
            throw new Error('No content generated from Gemini API');
        }

        // Extract JSON from the response
        const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error('No valid JSON found in generated content');
        }

        const siteStructure = JSON.parse(jsonMatch[0]);
        // console.log('Generated site structure:', siteStructure);

        return siteStructure;
    } catch (error) {
        console.error('Error generating site structure:', error);
        throw error;
    }
}

/**
 * Creates a complete e-commerce site with product using Prisma
 */
export async function createSiteWithProduct(
    userId: string,
    siteStructure: SiteStructure,
    productImageUrl?: string
): Promise<{ site: Awaited<ReturnType<typeof db.site.create>>; product: Awaited<ReturnType<typeof db.product.create>> }> {
    try {
        // console.log('Creating site with structure:', siteStructure);

        // Robustly ensure a unique subdomain
        async function getAvailableSubdomain(baseSubdomain: string): Promise<string> {
            const base = (baseSubdomain || 'my-design').toLowerCase();
            let candidate = base;
            // Try incremental numeric suffixes first
            for (let i = 0; i < 25; i++) {
                const existing = await db.site.findFirst({ where: { subdomain: candidate } });
                if (!existing) return candidate;
                candidate = `${base}-${i + 1}`;
            }
            // Fall back to random short hash attempts
            for (let i = 0; i < 10; i++) {
                const rand = Math.random().toString(36).slice(2, 6);
                const withRand = `${base}-${rand}`;
                const existing = await db.site.findFirst({ where: { subdomain: withRand } });
                if (!existing) return withRand;
            }
            // Last resort: timestamp-based suffix
            return `${base}-${Date.now().toString(36)}`;
        }

        let subdomain = await getAvailableSubdomain(siteStructure.siteData.subdomain);

        const template = siteStructure.siteData.template || 'ecomm';
        const { main: mainPageSections, products: productsPageSections } = buildSections(template, siteStructure);

        // Extract header and footer for site-level storage
        const defaultHeader = mainPageSections.find(section => 
            section._type && (section._type.includes('header') || section._type.includes('Header'))
        );
        const defaultFooter = mainPageSections.find(section => 
            section._type && (section._type.includes('footer') || section._type.includes('Footer'))
        );

        // Type guard to check if a section is a header section
        function isHeaderSection(section: Section | undefined): section is HeaderSection | FashionHeaderSection | SkincareHeaderSection | FitnessHeaderSection | PerformanceHeaderSection | TaviHeaderSection | MinimalistHeaderSection | DrinksHeaderSection {
            if (!section) return false;
            return section._type === 'header' || 
                   section._type === 'fashionHeader' || 
                   section._type === 'skincareHeader' || 
                   section._type === 'fitnessHeader' || 
                   section._type === 'performanceHeader' || 
                   section._type === 'taviHeader' || 
                   section._type === 'minimalistHeader' || 
                   section._type === 'drinksHeader';
        }

        // Type guard to check if a section is a footer section
        function isFooterSection(section: Section | undefined): section is FooterSection | FashionFooterSection | SkincareFooterSection | FitnessFooterSection | PerformanceFooterSection | TaviFooterSection | MinimalistFooterSection | DrinksFooterSection {
            if (!section) return false;
            return section._type === 'footer' || 
                   section._type === 'fashionFooter' || 
                   section._type === 'skincareFooter' || 
                   section._type === 'fitnessFooter' || 
                   section._type === 'performanceFooter' || 
                   section._type === 'taviFooter' || 
                   section._type === 'minimalistFooter' || 
                   section._type === 'drinksFooter';
        }

        // Create the site using Prisma with retry on unique subdomain collisions
        let site: Awaited<ReturnType<typeof db.site.create>>;
        for (let attempt = 0; attempt < 3; attempt++) {
            try {
                site = await db.site.create({
                    data: {
                        userId,
                        subdomain,
                        template,
                        title: siteStructure.siteData.title,
                        description: siteStructure.siteData.description,
                        primaryColor: siteStructure.siteData.primaryColor,
                        secondaryColor: siteStructure.siteData.secondaryColor,
                        isPublished: true,
                        header: isHeaderSection(defaultHeader) ? JSON.parse(JSON.stringify(defaultHeader)) : undefined,
                        footer: isFooterSection(defaultFooter) ? JSON.parse(JSON.stringify(defaultFooter)) : undefined,
                    }
                });
                break; // success
            } catch (err: unknown) {
                // Prisma P2002 = Unique constraint failed (race condition on subdomain)
                if (typeof err === 'object' && err && (err as { code?: string }).code === 'P2002') {
                    const rand = Math.random().toString(36).slice(2, 6);
                    subdomain = await getAvailableSubdomain(`${siteStructure.siteData.subdomain}-${rand}`);
                    continue;
                }
                throw err;
            }
        }
        // @ts-expect-error site is assigned in the try block above
        if (!site) {
            throw new Error('Failed to create site after multiple attempts');
        }

        // console.log('Site created successfully:', site.id);

        // Helper to build the correct section types for each template
        function buildSections(template: string, siteStructure: SiteStructure): { main: Section[]; products: Section[] } {
            switch (template) {
                case 'fashion':
                    return {
                        main: [
                            {
                                _type: 'fashionHeader',
                                _key: 'main-header',
                                title: siteStructure.siteData.title,
                                logo: { text: siteStructure.siteData.title }
                            },
                            {
                                _type: 'fashionEcommerceHero',
                                _key: 'main-hero',
                                title: siteStructure.marketingContent.heroHeadline,
                                subtitle: siteStructure.marketingContent.heroSubtext,
                                primaryButton: { text: 'Shop Now', href: '/' }
                            },
                            {
                                _type: 'fashionProductGrid',
                                _key: 'main-grid',
                                title: 'Featured Products',
                                showTitle: true
                            },
                            {
                                _type: 'fashionFooter',
                                _key: 'main-footer',
                                logo: { src: '', alt: '' }
                            }
                        ],
                        products: [
                            { _type: 'fashionHeader', _key: 'products-header', title: siteStructure.siteData.title, logo: { text: siteStructure.siteData.title } },
                            { _type: 'fashionProductGrid', _key: 'products-grid', title: 'All Products', showTitle: true },
                            { _type: 'fashionFooter', _key: 'products-footer', logo: { src: '', alt: '' } }
                        ]
                    };
                case 'skincare':
                    return {
                        main: [
                            {
                                _type: 'skincareHeader',
                                _key: 'main-header',
                                title: siteStructure.siteData.title,
                                logo: { text: siteStructure.siteData.title }
                            },
                            {
                                _type: 'skincareEcommerceHero',
                                _key: 'main-hero',
                                title: siteStructure.marketingContent.heroHeadline,
                                subtitle: siteStructure.marketingContent.heroSubtext,
                                primaryButton: { text: 'Shop Now', href: '/' }
                            },
                            {
                                _type: 'skincareProductGrid',
                                _key: 'main-grid',
                                title: 'Featured Products',
                                showTitle: true
                            },
                            {
                                _type: 'skincareFooter',
                                _key: 'main-footer',
                                logo: { src: '', alt: '' }
                            }
                        ],
                        products: [
                            { _type: 'skincareHeader', _key: 'products-header', title: siteStructure.siteData.title, logo: { text: siteStructure.siteData.title } },
                            { _type: 'skincareProductGrid', _key: 'products-grid', title: 'All Products', showTitle: true },
                            { _type: 'skincareFooter', _key: 'products-footer', logo: { src: '', alt: '' } }
                        ]
                    };
                case 'fitness':
                    return {
                        main: [
                            {
                                _type: 'fitnessHeader',
                                _key: 'main-header',
                                title: siteStructure.siteData.title,
                                logo: { text: siteStructure.siteData.title }
                            },
                            {
                                _type: 'fitnessEcommerceHero',
                                _key: 'main-hero',
                                title: siteStructure.marketingContent.heroHeadline,
                                subtitle: siteStructure.marketingContent.heroSubtext,
                                primaryButton: { text: 'Shop Now', href: '/' }
                            },
                            {
                                _type: 'fitnessProductGrid',
                                _key: 'main-grid',
                                title: 'Featured Products',
                                showTitle: true
                            },
                            {
                                _type: 'fitnessFooter',
                                _key: 'main-footer',
                                logo: { text: siteStructure.siteData.title }
                            }
                        ],
                        products: [
                            { _type: 'fitnessHeader', _key: 'products-header', title: siteStructure.siteData.title, logo: { text: siteStructure.siteData.title } },
                            { _type: 'fitnessProductGrid', _key: 'products-grid', title: 'All Products', showTitle: true },
                            { _type: 'fitnessFooter', _key: 'products-footer', logo: { text: siteStructure.siteData.title } }
                        ]
                    };
                case 'performance':
                    return {
                        main: [
                            {
                                _type: 'performanceHeader',
                                _key: 'main-header',
                                title: siteStructure.siteData.title,
                                logo: { text: siteStructure.siteData.title }
                            },
                            {
                                _type: 'performanceEcommerceHero',
                                _key: 'main-hero',
                                title: siteStructure.marketingContent.heroHeadline,
                                subtitle: siteStructure.marketingContent.heroSubtext,
                                primaryButton: { text: 'Shop Now', href: '/' }
                            },
                            {
                                _type: 'performanceProductGrid',
                                _key: 'main-grid',
                                title: 'Featured Products',
                                showTitle: true
                            },
                            {
                                _type: 'performanceFooter',
                                _key: 'main-footer',
                                logo: { text: siteStructure.siteData.title }
                            }
                        ],
                        products: [
                            { _type: 'performanceHeader', _key: 'products-header', title: siteStructure.siteData.title, logo: { text: siteStructure.siteData.title } },
                            { _type: 'performanceProductGrid', _key: 'products-grid', title: 'All Products', showTitle: true },
                            { _type: 'performanceFooter', _key: 'products-footer', logo: { text: siteStructure.siteData.title } }
                        ]
                    };
                case 'tavi':
                    return {
                        main: [
                            {
                                _type: 'taviHeader',
                                _key: 'main-header',
                                title: siteStructure.siteData.title,
                                logo: { text: siteStructure.siteData.title }
                            },
                            {
                                _type: 'taviEcommerceHero',
                                _key: 'main-hero',
                                title: siteStructure.marketingContent.heroHeadline,
                                subtitle: siteStructure.marketingContent.heroSubtext,
                                primaryButton: { text: 'Shop Now', href: '/' }
                            },
                            {
                                _type: 'taviProductGrid',
                                _key: 'main-grid',
                                title: 'Featured Products',
                                showTitle: true
                            },
                            {
                                _type: 'taviFooter',
                                _key: 'main-footer',
                                logo: { text: siteStructure.siteData.title }
                            }
                        ],
                        products: [
                            { _type: 'taviHeader', _key: 'products-header', title: siteStructure.siteData.title, logo: { text: siteStructure.siteData.title } },
                            { _type: 'taviProductGrid', _key: 'products-grid', title: 'All Products', showTitle: true },
                            { _type: 'taviFooter', _key: 'products-footer', logo: { text: siteStructure.siteData.title } }
                        ]
                    };
                case 'minimalist':
                    return {
                        main: [
                            {
                                _type: 'minimalistHeader',
                                _key: 'main-header',
                                title: siteStructure.siteData.title,
                                logo: { image: '' }
                            },
                            {
                                _type: 'minimalistEcommerceHero',
                                _key: 'main-hero',
                                navigation: [],
                                backgroundColor: ''
                            },
                            {
                                _type: 'minimalistProductGrid',
                                _key: 'main-grid',
                                title: 'Featured Products',
                                showTitle: true
                            },
                            {
                                _type: 'minimalistFooter',
                                _key: 'main-footer',
                                logo: { image: '' }
                            }
                        ],
                        products: [
                            { _type: 'minimalistHeader', _key: 'products-header', title: siteStructure.siteData.title, logo: { image: '' } },
                            { _type: 'minimalistProductGrid', _key: 'products-grid', title: 'All Products', showTitle: true },
                            { _type: 'minimalistFooter', _key: 'products-footer', logo: { image: '' } }
                        ]
                    };
                case 'drinks':
                    return {
                        main: [
                            {
                                _type: 'drinksHeader',
                                _key: 'main-header',
                                title: siteStructure.siteData.title,
                                logo: { text: siteStructure.siteData.title }
                            },
                            {
                                _type: 'drinksEcommerceHero',
                                _key: 'main-hero',
                                title: siteStructure.marketingContent.heroHeadline,
                                subtitle: siteStructure.marketingContent.heroSubtext,
                                primaryButton: { text: 'SHOP NOW', href: '/' },
                                secondaryButton: { text: 'LEARN MORE', href: '/about' }
                            },
                            {
                                _type: 'drinksProductGrid',
                                _key: 'main-grid',
                                title: 'Our Flavors',
                                showTitle: true
                            },
                            {
                                _type: 'drinksFooter',
                                _key: 'main-footer',
                                logo: { text: siteStructure.siteData.title }
                            }
                        ],
                        products: [
                            { _type: 'drinksHeader', _key: 'products-header', title: siteStructure.siteData.title, logo: { text: siteStructure.siteData.title } },
                            { _type: 'drinksProductGrid', _key: 'products-grid', title: 'All Flavors', showTitle: true },
                            { _type: 'drinksFooter', _key: 'products-footer', logo: { text: siteStructure.siteData.title } }
                        ]
                    };
                case 'aue-sobol':
                    return {
                        main: [
                            {
                                _type: 'aueSobolHeader',
                                _key: 'main-header',
                                title: siteStructure.siteData.title || 'AUE SOBOL'
                            },
                            {
                                _type: 'aueSobolEcommerceHero',
                                _key: 'main-hero',
                                quote: siteStructure.marketingContent.heroHeadline || "I believe food to be the most eclectic essential: it's an invitation, a sensory experience, a form of expression. So I capture its colors, shapes, and textures as an act of thanks."
                            },
                            {
                                _type: 'aueSobolProductGrid',
                                _key: 'main-products',
                                title: 'SHOP',
                                gridStyle: 'books'
                            },
                            {
                                _type: 'aueSobolGallery',
                                _key: 'main-gallery',
                                title: 'GALLERY'
                            },
                            { _type: 'aueSobolFooter', _key: 'main-footer', brandName: siteStructure.siteData.title || 'AUE SOBOL' }
                        ],
                        products: [
                            { _type: 'aueSobolHeader', _key: 'products-header', title: siteStructure.siteData.title || 'AUE SOBOL' },
                            { _type: 'aueSobolFooter', _key: 'products-footer', brandName: siteStructure.siteData.title || 'AUE SOBOL' }
                        ]
                    };
                default:
                    // ecomm and fallback
                    return {
                        main: [
                            {
                                _type: 'header',
                                _key: 'main-header',
                                logo: { src: '', alt: '' }
                            },
                            {
                                _type: 'ecommerceHero',
                                _key: 'main-hero',
                                title: siteStructure.marketingContent.heroHeadline,
                                subtitle: siteStructure.marketingContent.heroSubtext
                            },
                            {
                                _type: 'productGrid',
                                _key: 'main-grid',
                                title: 'Featured Products'
                            },
                            {
                                _type: 'footer',
                                _key: 'main-footer',
                                logo: { src: '', alt: '' }
                            }
                        ],
                        products: [
                            { _type: 'header', _key: 'products-header', logo: { src: '', alt: '' } },
                            { _type: 'productGrid', _key: 'products-grid', title: 'All Products' },
                            { _type: 'footer', _key: 'products-footer', logo: { src: '', alt: '' } }
                        ]
                    };
            }
        }

        // Filter out header and footer from page sections since they're now global
        const filteredMainPageSections = mainPageSections.filter(section => 
            !section._type || (
                !section._type.includes('header') && 
                !section._type.includes('Header') &&
                !section._type.includes('footer') && 
                !section._type.includes('Footer')
            )
        );
        const filteredProductsPageSections = productsPageSections.filter(section => 
            !section._type || (
                !section._type.includes('header') && 
                !section._type.includes('Header') &&
                !section._type.includes('footer') && 
                !section._type.includes('Footer')
            )
        );

        // Create pages using Prisma
        const [_mainPage, _productsPage] = await Promise.all([
            db.page.create({
                data: {
                    siteId: site.id,
                    title: 'Home',
                    slug: 'home',
                    sections: JSON.parse(JSON.stringify(filteredMainPageSections)),
                    isHomePage: true,
                    seoTitle: siteStructure.siteData.title,
                    seoDescription: siteStructure.siteData.description
                }
            }),
            db.page.create({
                data: {
                    siteId: site.id,
                    title: 'Products',
                    slug: 'products',
                    sections: JSON.parse(JSON.stringify(filteredProductsPageSections)),
                    isHomePage: false,
                    seoTitle: `${siteStructure.siteData.title} Products`,
                    seoDescription: `Browse all ${siteStructure.siteData.title} products`
                }
            })
        ]);

        // Create the product
        const productSlug = siteStructure.productData.title.toLowerCase()
            .replace(/[^a-z0-9 -]/g, '')
            .replace(/\s+/g, '-')
            .trim();

        // Process the product image URL - convert base64 to S3 if needed
        // console.log('=== Site Generator: Processing product image ===');
        // console.log('productImageUrl provided:', !!productImageUrl);
        // console.log('productImageUrl length:', productImageUrl?.length);
        // console.log('productImageUrl preview:', productImageUrl?.substring(0, 100));
        // console.log('Product title:', siteStructure.productData.title);

        // const processedImageUrl = await processProductImageUrl(productImageUrl, siteStructure.productData.title);
        const processedImageUrl = await processProductImageUrl(productImageUrl);

        // console.log('=== Site Generator: Image processing complete ===');
        // console.log('Original URL was base64:', productImageUrl?.startsWith('data:image/'));
        // console.log('Processed URL:', processedImageUrl);
        // console.log('Processing successful:', !!processedImageUrl);

        const productImages = processedImageUrl ? [
            {
                src: processedImageUrl,
                alt: siteStructure.productData.title,
                caption: `${siteStructure.productData.title} - Premium Quality`
            }
        ] : [
            {
                src: '/api/placeholder/600/600',
                alt: siteStructure.productData.title,
                caption: `${siteStructure.productData.title} - Placeholder Image`
            }
        ];

        const product = await db.product.create({
            data: {
                siteId: site.id,
                title: siteStructure.productData.title,
                slug: productSlug,
                shortDescription: siteStructure.productData.shortDescription,
                description: siteStructure.productData.description,
                basePrice: siteStructure.productData.basePrice,
                category: siteStructure.productData.category,
                sku: siteStructure.productData.sku,
                available: true,
                hasVariants: false,
                variants: [],
                featured: true, // Make it featured since it's the first product
                seoTitle: siteStructure.productData.seoTitle,
                seoDescription: siteStructure.productData.seoDescription,
                images: productImages,
                specifications: siteStructure.productData.specifications || [],
                tags: siteStructure.productData.tags || []
            }
        });

        // console.log('Product created successfully:', product.id);

        // Cache the site, product, and site structure
        await cacheSite(site.id, site);
        await cacheProduct(product.id, product);
        await cacheSiteStructure(site.id, filteredMainPageSections);
        
        // Invalidate user sites cache
        await invalidateUserSitesCache(userId);

        return { site, product };
    } catch (error) {
        console.error('Error creating site with product:', error);
        throw error;
    }
} 