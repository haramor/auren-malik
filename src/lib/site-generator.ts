import { serverSanityClient } from '@/lib/sanity';
import { v4 as uuidv4 } from 'uuid';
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
    "description": "Brief store description",
    "primaryColor": "#hexcolor",
    "secondaryColor": "#hexcolor"
  },
  "productData": {
    "title": "Product Name",
    "shortDescription": "One-line product description",
    "description": "Detailed product description with benefits and features",
    "basePrice": 2999,
    "category": "appropriate-category",
    "sku": "generated-sku",
    "specifications": [
      {"name": "Material", "value": "Cotton"},
      {"name": "Care", "value": "Machine washable"}
    ],
    "seoTitle": "SEO optimized product title",
    "seoDescription": "SEO meta description",
    "tags": ["tag1", "tag2", "tag3"]
  },
  "brandStory": {
    "mission": "Brand mission statement",
    "targetAudience": "Description of target customers",
    "uniqueSellingPoint": "What makes this brand special",
    "brandVoice": "Tone and personality"
  },
  "marketingContent": {
    "heroHeadline": "Compelling main headline",
    "heroSubtext": "Supporting text for hero section",
    "aboutText": "About the brand/founder story",
    "productBenefits": ["benefit1", "benefit2", "benefit3"]
  }
}

Guidelines:
- Extract brand personality and vibe from conversation
- Price should be in cents (2999 = $29.99)
- Choose appropriate category from: apparel, accessories, electronics, home-garden, sports-fitness, beauty-health, art-crafts, other
- Generate SEO-optimized content
- Create a unique, brandable subdomain
- Choose colors that match the brand aesthetic
- Make all content compelling and professional

Only respond with valid JSON - no additional text.`;

    try {
        const conversationText = conversationHistory
            .map(msg => `${msg.role}: ${msg.content}`)
            .join('\n');

        let promptText = `Analyze this conversation and generate comprehensive site data:\n\n${conversationText}`;

        if (productImageJson) {
            promptText += `\n\nProduct Image Details:\n${JSON.stringify(productImageJson, null, 2)}`;
        }

        promptText += '\n\nJSON response:';

        const response = await fetch(PREPROCESSOR_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [
                    {
                        parts: [
                            { text: systemInstruction },
                            { text: promptText }
                        ],
                    },
                ],
                generationConfig: {
                    temperature: 0.3,
                    maxOutputTokens: 2000,
                },
            }),
        });

        if (!response.ok) {
            console.error('Site generation analysis failed:', await response.text());
            throw new Error('Failed to analyze conversation for site generation');
        }

        const data = await response.json();
        const analysisText = data.candidates[0]?.content?.parts[0]?.text.trim();

        try {
            // Clean the response by removing markdown code blocks if present
            let cleanedText = analysisText;
            if (cleanedText.startsWith('```json')) {
                cleanedText = cleanedText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
            } else if (cleanedText.startsWith('```')) {
                cleanedText = cleanedText.replace(/^```\s*/, '').replace(/\s*```$/, '');
            }

            const siteStructure = JSON.parse(cleanedText);
            console.log('Generated site structure:', siteStructure);
            return siteStructure;
        } catch (parseError) {
            console.error('Failed to parse site generation JSON:', parseError);
            console.log('Raw response:', analysisText);
            throw new Error('Failed to parse site generation response');
        }
    } catch (error) {
        console.error('Error in generateSiteFromConversation:', error);
        throw error;
    }
}

/**
 * Creates a complete e-commerce site with product from conversation data
 */
export async function createSiteWithProduct(
    userId: string,
    siteStructure: SiteStructure,
    productImageUrl?: string
): Promise<{ site: Record<string, unknown>; product: Record<string, unknown> }> {
    try {
        // Check if subdomain is available, generate alternative if not
        let subdomain = siteStructure.siteData.subdomain;
        let attempts = 0;
        while (attempts < 5) {
            const existingSubdomain = await serverSanityClient.fetch(
                `*[_type == "site" && subdomain == $subdomain][0]`,
                { subdomain }
            );

            if (!existingSubdomain) break;

            attempts++;
            subdomain = `${siteStructure.siteData.subdomain}-${attempts}`;
        }

        // Create the site
        const siteData = {
            _type: 'site',
            userId,
            subdomain,
            template: 'ecomm',
            title: siteStructure.siteData.title,
            description: siteStructure.siteData.description,
            primaryColor: siteStructure.siteData.primaryColor,
            secondaryColor: siteStructure.siteData.secondaryColor,
            isPublished: true
        };

        console.log('Creating site with data:', siteData);
        const site = await serverSanityClient.create(siteData);
        console.log('Site created successfully:', site._id);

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

        // Create pages
        const [mainPage, productsPage] = await Promise.all([
            serverSanityClient.create({
                _type: 'page',
                title: 'Home',
                slug: { _type: 'slug', current: 'home' },
                sections: mainPageSections,
                isHomePage: true,
                site: { _type: 'reference', _ref: site._id },
                seoTitle: siteStructure.siteData.title,
                seoDescription: siteStructure.siteData.description
            }),
            serverSanityClient.create({
                _type: 'page',
                title: 'Products',
                slug: { _type: 'slug', current: 'products' },
                sections: productsPageSections,
                isHomePage: false,
                site: { _type: 'reference', _ref: site._id },
                seoTitle: `${siteStructure.siteData.title} Products`,
                seoDescription: `Browse all ${siteStructure.siteData.title} products`
            })
        ]);

        // Set up product page template and link pages to site
        await serverSanityClient
            .patch(site._id)
            .setIfMissing({
                pages: [],
                productPageTemplate: {
                    sections: [
                        { _type: 'header', _key: 'product-header' },
                        { _type: 'productDetails', _key: 'product-details', layout: 'side-by-side' },
                        { _type: 'footer', _key: 'product-footer' }
                    ]
                }
            })
            .append('pages', [
                { _type: 'reference', _ref: mainPage._id },
                { _type: 'reference', _ref: productsPage._id }
            ])
            .commit();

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

        const productData = {
            _type: 'product',
            _id: uuidv4(),
            title: siteStructure.productData.title,
            slug: {
                current: productSlug,
                _type: 'slug'
            },
            shortDescription: siteStructure.productData.shortDescription,
            description: siteStructure.productData.description,
            price: siteStructure.productData.basePrice,
            category: siteStructure.productData.category,
            sku: siteStructure.productData.sku,
            available: true,
            hasVariants: false,
            variants: [],
            siteId: {
                _type: 'reference',
                _ref: site._id
            },
            featured: true, // Make it featured since it's the first product
            seoTitle: siteStructure.productData.seoTitle,
            seoDescription: siteStructure.productData.seoDescription,
            images: productImages,
            specifications: siteStructure.productData.specifications || [],
            tags: siteStructure.productData.tags || []
        };

        console.log('Creating product with data:', productData);
        const product = await serverSanityClient.create(productData);
        console.log('Product created successfully:', product._id);

        return { site, product };
    } catch (error) {
        console.error('Error creating site with product:', error);
        throw error;
    }
} 