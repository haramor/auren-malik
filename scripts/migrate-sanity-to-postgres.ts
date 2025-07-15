import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { createClient } from '@sanity/client';

const prisma = new PrismaClient();

const sanityClient = createClient({
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
    apiVersion: '2024-01-01',
    token: process.env.SANITY_API_TOKEN,
    useCdn: false,
});

interface SanitySite {
    _id: string;
    userId: string;
    subdomain: string;
    template: string;
    title: string;
    description?: string;
    logo?: { src: string; alt: string };
    primaryColor: string;
    secondaryColor: string;
    isPublished: boolean;
    customDomain?: string;
    pages?: { _ref: string }[];
    _createdAt: string;
    _updatedAt: string;
}

interface SanityPage {
    _id: string;
    title: string;
    slug: { current: string };
    description?: string;
    sections: any[];
    seoTitle?: string;
    seoDescription?: string;
    isHomePage: boolean;
    _createdAt: string;
    _updatedAt: string;
}

interface SanityProduct {
    _id: string;
    title: string;
    slug: { current: string };
    shortDescription?: string;
    description?: string;
    basePrice: number;
    images?: Array<{ src: string; alt: string; caption?: string }>;
    category: string;
    sku?: string;
    available: boolean;
    inventory?: { trackQuantity: boolean; quantity: number; lowStockAlert: number };
    hasVariants: boolean;
    variantDimensions?: Array<{ name: string; options: string[] }>;
    variants?: any[];
    specifications?: Array<{ name: string; value: string }>;
    siteId: { _ref: string };
    featured: boolean;
    tags?: string[];
    seoTitle?: string;
    seoDescription?: string;
    _createdAt: string;
    _updatedAt: string;
}

async function migrateSites() {
    console.log('🔄 Starting site migration...');
    
    try {
        // Fetch all sites from Sanity
        const sanitySites: SanitySite[] = await sanityClient.fetch(`
            *[_type == "site"] {
                _id,
                userId,
                subdomain,
                template,
                title,
                description,
                logo,
                primaryColor,
                secondaryColor,
                isPublished,
                customDomain,
                pages[]->{_id},
                _createdAt,
                _updatedAt
            }
        `);

        console.log(`📊 Found ${sanitySites.length} sites to migrate`);

        for (const site of sanitySites) {
            try {
                // Check if site already exists in PostgreSQL
                const existingSite = await prisma.site.findFirst({
                    where: { subdomain: site.subdomain }
                });

                if (existingSite) {
                    console.log(`⚠️  Site ${site.subdomain} already exists, skipping...`);
                    continue;
                }

                // Check if user exists
                const user = await prisma.user.findUnique({
                    where: { id: site.userId }
                });

                if (!user) {
                    console.log(`⚠️  User ${site.userId} not found, skipping site ${site.subdomain}...`);
                    continue;
                }

                // Create site in PostgreSQL
                const createdSite = await prisma.site.create({
                    data: {
                        userId: site.userId,
                        subdomain: site.subdomain,
                        template: site.template,
                        title: site.title,
                        description: site.description,
                        logo: site.logo,
                        primaryColor: site.primaryColor,
                        secondaryColor: site.secondaryColor,
                        isPublished: site.isPublished,
                        customDomain: site.customDomain,
                        createdAt: new Date(site._createdAt),
                        updatedAt: new Date(site._updatedAt),
                    }
                });

                console.log(`✅ Migrated site: ${site.title} (${site.subdomain})`);
            } catch (error) {
                console.error(`❌ Error migrating site ${site.subdomain}:`, error);
            }
        }

        console.log('✅ Site migration completed');
    } catch (error) {
        console.error('❌ Error in site migration:', error);
        throw error;
    }
}

async function migratePages() {
    console.log('🔄 Starting page migration...');
    
    try {
        // Fetch all pages from Sanity
        const sanityPages: SanityPage[] = await sanityClient.fetch(`
            *[_type == "page"] {
                _id,
                title,
                slug,
                description,
                sections,
                seoTitle,
                seoDescription,
                isHomePage,
                _createdAt,
                _updatedAt
            }
        `);

        console.log(`📊 Found ${sanityPages.length} pages to migrate`);

        for (const page of sanityPages) {
            try {
                // Find which site this page belongs to
                const siteWithPage = await sanityClient.fetch(`
                    *[_type == "site" && references($pageId)][0] {
                        _id,
                        subdomain
                    }
                `, { pageId: page._id });

                if (!siteWithPage) {
                    console.log(`⚠️  Page ${page.title} has no associated site, skipping...`);
                    continue;
                }

                // Find the corresponding site in PostgreSQL
                const site = await prisma.site.findFirst({
                    where: { subdomain: siteWithPage.subdomain }
                });

                if (!site) {
                    console.log(`⚠️  Site ${siteWithPage.subdomain} not found in PostgreSQL, skipping page ${page.title}...`);
                    continue;
                }

                // Generate a slug if one doesn't exist
                let slug = page.slug?.current;
                if (!slug) {
                    // Convert title to lowercase, replace spaces with hyphens, remove special characters
                    slug = page.title.toLowerCase()
                        .replace(/[^a-z0-9\s-]/g, '')
                        .replace(/\s+/g, '-');
                    
                    if (page.isHomePage) {
                        slug = 'home';
                    }
                }

                // Check if page already exists
                const existingPage = await prisma.page.findFirst({
                    where: { siteId: site.id, slug }
                });

                if (existingPage) {
                    console.log(`⚠️  Page ${page.title} already exists, skipping...`);
                    continue;
                }

                // Create page in PostgreSQL
                await prisma.page.create({
                    data: {
                        site: {
                            connect: { id: site.id }
                        },
                        title: page.title,
                        slug,
                        description: page.description,
                        sections: page.sections,
                        seoTitle: page.seoTitle,
                        seoDescription: page.seoDescription,
                        isHomePage: page.isHomePage,
                        createdAt: new Date(page._createdAt),
                        updatedAt: new Date(page._updatedAt),
                    }
                });

                console.log(`✅ Migrated page: ${page.title} (${slug})`);
            } catch (error) {
                console.error(`❌ Error migrating page ${page.title}:`, error);
            }
        }

        console.log('✅ Page migration completed');
    } catch (error) {
        console.error('❌ Error in page migration:', error);
        throw error;
    }
}

async function migrateProducts() {
    console.log('🔄 Starting product migration...');
    
    try {
        // Fetch all products from Sanity
        const sanityProducts: SanityProduct[] = await sanityClient.fetch(`
            *[_type == "product"] {
                _id,
                title,
                slug,
                shortDescription,
                description,
                basePrice,
                images,
                category,
                sku,
                available,
                inventory,
                hasVariants,
                variantDimensions,
                variants,
                specifications,
                siteId,
                featured,
                tags,
                seoTitle,
                seoDescription,
                _createdAt,
                _updatedAt
            }
        `);

        console.log(`📊 Found ${sanityProducts.length} products to migrate`);

        for (const product of sanityProducts) {
            try {
                // Skip products without siteId
                if (!product.siteId?._ref) {
                    console.log(`⚠️  Product ${product.title} has no siteId, skipping...`);
                    continue;
                }

                // Find the corresponding site in PostgreSQL
                const siteRef = product.siteId._ref;
                const sanitySite = await sanityClient.fetch(`
                    *[_type == "site" && _id == $siteId][0] {
                        subdomain
                    }
                `, { siteId: siteRef });

                if (!sanitySite) {
                    console.log(`⚠️  Product ${product.title} has no associated site, skipping...`);
                    continue;
                }

                const site = await prisma.site.findFirst({
                    where: { subdomain: sanitySite.subdomain }
                });

                if (!site) {
                    console.log(`⚠️  Site ${sanitySite.subdomain} not found in PostgreSQL, skipping product ${product.title}...`);
                    continue;
                }

                // Check if product already exists
                const existingProduct = await prisma.product.findFirst({
                    where: { siteId: site.id, slug: product.slug.current }
                });

                if (existingProduct) {
                    console.log(`⚠️  Product ${product.title} already exists, skipping...`);
                    continue;
                }

                // Create product in PostgreSQL
                await prisma.product.create({
                    data: {
                        site: {
                            connect: { id: site.id }
                        },
                        title: product.title,
                        slug: product.slug.current,
                        shortDescription: product.shortDescription,
                        description: product.description,
                        basePrice: product.basePrice || 0, // Default to 0 if null
                        images: product.images || [],
                        category: product.category,
                        sku: product.sku,
                        available: product.available,
                        inventory: product.inventory,
                        hasVariants: product.hasVariants,
                        variantDimensions: product.variantDimensions,
                        variants: product.variants,
                        specifications: product.specifications,
                        featured: product.featured,
                        tags: product.tags,
                        seoTitle: product.seoTitle,
                        seoDescription: product.seoDescription,
                        createdAt: new Date(product._createdAt),
                        updatedAt: new Date(product._updatedAt),
                    }
                });

                console.log(`✅ Migrated product: ${product.title} (${product.slug.current})`);
            } catch (error) {
                console.error(`❌ Error migrating product ${product.title}:`, error);
            }
        }

        console.log('✅ Product migration completed');
    } catch (error) {
        console.error('❌ Error in product migration:', error);
        throw error;
    }
}

async function main() {
    console.log('🚀 Starting Sanity to PostgreSQL migration...');
    
    try {
        await migrateSites();
        await migratePages();
        await migrateProducts();
        
        console.log('🎉 Migration completed successfully!');
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

// Use ES module pattern
if (import.meta.url === import.meta.resolve('./migrate-sanity-to-postgres.ts')) {
    main();
} 