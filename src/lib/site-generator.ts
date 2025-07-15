import { db } from '@/lib/db';
// import { v4 as uuidv4 } from 'uuid'; // Removed - no longer needed
import { processProductImageUrl } from '@/lib/image-helpers';

export interface SiteStructure {
    siteData: {
        subdomain: string;
        title: string;
        description?: string;
        primaryColor?: string;
        secondaryColor?: string;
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
        console.log('Generated site structure:', siteStructure);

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
        console.log('Creating site with structure:', siteStructure);

        // Check for subdomain availability and generate unique one if needed
        let subdomain = siteStructure.siteData.subdomain;
        let attempts = 0;
        while (attempts < 5) {
            const existingSubdomain = await db.site.findFirst({
                where: { subdomain }
            });

            if (!existingSubdomain) break;

            attempts++;
            subdomain = `${siteStructure.siteData.subdomain}-${attempts}`;
        }

        // Create the site using Prisma
        const site = await db.site.create({
            data: {
                userId,
                subdomain,
                template: 'ecomm',
                title: siteStructure.siteData.title,
                description: siteStructure.siteData.description,
                primaryColor: siteStructure.siteData.primaryColor,
                secondaryColor: siteStructure.siteData.secondaryColor,
                isPublished: true
            }
        });

        console.log('Site created successfully:', site.id);

        // Create default pages for e-commerce site
        const mainPageSections = [
            {
                _type: 'header',
                _key: 'main-header',
                title: siteStructure.siteData.title,
                logo: { text: siteStructure.siteData.title }
            },
            {
                _type: 'ecommerceHero',
                _key: 'main-hero',
                headline: siteStructure.marketingContent.heroHeadline,
                subtext: siteStructure.marketingContent.heroSubtext,
                ctaText: 'Shop Now'
            },
            {
                _type: 'productGrid',
                _key: 'main-grid',
                title: 'Featured Products',
                showFeaturedOnly: true
            },
            {
                _type: 'footer',
                _key: 'main-footer'
            }
        ];

        const productsPageSections = [
            { _type: 'header', _key: 'products-header' },
            {
                _type: 'productGrid',
                _key: 'products-grid',
                title: 'All Products'
            },
            { _type: 'footer', _key: 'products-footer' }
        ];

        // Create pages using Prisma
        const [_mainPage, _productsPage] = await Promise.all([
            db.page.create({
                data: {
                    siteId: site.id,
                    title: 'Home',
                    slug: 'home',
                    sections: mainPageSections,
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
                    sections: productsPageSections,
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
        console.log('=== Site Generator: Processing product image ===');
        console.log('productImageUrl provided:', !!productImageUrl);
        console.log('productImageUrl length:', productImageUrl?.length);
        console.log('productImageUrl preview:', productImageUrl?.substring(0, 100));
        console.log('Product title:', siteStructure.productData.title);

        const processedImageUrl = await processProductImageUrl(productImageUrl, siteStructure.productData.title);

        console.log('=== Site Generator: Image processing complete ===');
        console.log('Original URL was base64:', productImageUrl?.startsWith('data:image/'));
        console.log('Processed URL:', processedImageUrl);
        console.log('Processing successful:', !!processedImageUrl);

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

        console.log('Product created successfully:', product.id);

        return { site, product };
    } catch (error) {
        console.error('Error creating site with product:', error);
        throw error;
    }
} 