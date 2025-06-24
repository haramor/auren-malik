import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { serverSanityClient } from '@/lib/sanity';
import { builderAPI } from '@/lib/api';
import { v4 as uuidv4 } from 'uuid';

const API_KEY = process.env.GEMINI_API_KEY || '';
const PREPROCESSOR_MODEL_NAME = 'gemini-1.5-flash-latest';
const PREPROCESSOR_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${PREPROCESSOR_MODEL_NAME}:generateContent?key=${API_KEY}`;

/**
 * Analyzes conversation history and product information to generate comprehensive site data
 */
export async function generateSiteFromConversation(
    conversationHistory: Array<{ role: string; content: string }>,
    productImageJson?: any,
    productImageUrl?: string
): Promise<any> {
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
    siteStructure: any,
    productImageUrl?: string
): Promise<{ site: any; product: any }> {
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
            isPublished: false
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

        const aboutPageSections = [
            { _type: 'header', _key: 'about-header' },
            {
                _type: 'about',
                _key: 'about-section',
                title: 'Our Story',
                content: siteStructure.marketingContent.aboutText,
                mission: siteStructure.brandStory.mission
            },
            { _type: 'footer', _key: 'about-footer' }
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
        const [mainPage, aboutPage, productsPage] = await Promise.all([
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
                title: 'About',
                slug: { _type: 'slug', current: 'about' },
                sections: aboutPageSections,
                isHomePage: false,
                site: { _type: 'reference', _ref: site._id },
                seoTitle: `About ${siteStructure.siteData.title}`,
                seoDescription: siteStructure.brandStory.mission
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
                { _type: 'reference', _ref: aboutPage._id },
                { _type: 'reference', _ref: productsPage._id }
            ])
            .commit();

        // Create the product
        const productSlug = siteStructure.productData.title.toLowerCase()
            .replace(/[^a-z0-9 -]/g, '')
            .replace(/\s+/g, '-')
            .trim();

        const productImages = productImageUrl ? [
            {
                src: productImageUrl,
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

export async function POST(request: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const {
            conversationHistory,
            productImageJson,
            productImageUrl,
            triggerPoint
        }: {
            conversationHistory: Array<{ role: string; content: string }>;
            productImageJson?: any;
            productImageUrl?: string;
            triggerPoint: 'storefront-preview' | 'final-launch' | 'manual';
        } = await request.json();

        if (!conversationHistory || conversationHistory.length === 0) {
            return NextResponse.json({
                error: 'Conversation history is required for site generation.'
            }, { status: 400 });
        }

        console.log('Generating site from conversation...');
        console.log('Trigger point:', triggerPoint);
        console.log('Has product image:', !!productImageUrl);
        console.log('Conversation history length:', conversationHistory.length);
        console.log('Sample conversation entries:', conversationHistory.slice(0, 3));

        // Generate site structure from conversation
        const siteStructure = await generateSiteFromConversation(
            conversationHistory,
            productImageJson,
            productImageUrl
        );

        // Create the site and product
        const { site, product } = await createSiteWithProduct(
            session.user.id,
            siteStructure,
            productImageUrl
        );

        return NextResponse.json({
            success: true,
            site: {
                _id: site._id,
                title: site.title,
                subdomain: site.subdomain,
                url: `https://${site.subdomain}.getelevyn.com`,
                builderUrl: `/dashboard/sites/${site._id}/builder`,
                dashboardUrl: `/dashboard/sites/${site._id}`
            },
            product: {
                _id: product._id,
                title: product.title,
                price: product.price,
                url: `https://${site.subdomain}.getelevyn.com/products/${product.slug.current}`
            },
            siteStructure,
            message: `Your ${site.title} website has been created! You can view it at ${site.subdomain}.getelevyn.com`
        });

    } catch (error: unknown) {
        console.error('Site generation error:', error);
        return NextResponse.json(
            {
                error: 'Failed to generate site from conversation',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}

export async function GET() {
    return NextResponse.json({ message: "Chat to Site API is running!" });
} 