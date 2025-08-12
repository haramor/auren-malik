import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { defaultSectionData as rawDefaultSectionData } from '@/builder/defaultSectionData.generated'

const defaultSectionData: Record<string, any> = rawDefaultSectionData; // eslint-disable-line @typescript-eslint/no-explicit-any

// Helper function to create theme-specific sections using AI-generated defaults
function createThemeSections(template: string) {
    function cloneDefault(type: string) {
        // Deep clone to avoid reference issues
        return JSON.parse(JSON.stringify(defaultSectionData[type] || {}));
    }

    let homeSections, productSections;
    if (template === "ecomm" || template === "ecommerce") {
        homeSections = [
            { ...cloneDefault('header'), _key: 'header' },
            { ...cloneDefault('ecommerceHero'), _key: 'hero' },
            { ...cloneDefault('productGrid'), _key: 'grid' },
            { ...cloneDefault('footer'), _key: 'footer' }
        ];
        productSections = [
            { ...cloneDefault('header'), _key: 'header' },
            { ...cloneDefault('productGrid'), _key: 'grid' },
            { ...cloneDefault('footer'), _key: 'footer' }
        ];
    } else if (template === "basalt") {
        homeSections = [
            { ...cloneDefault(`${template}Header`), _key: 'header' },
            { ...cloneDefault(`${template}EcommerceHero`), _key: 'hero' },
            { ...cloneDefault(`${template}BestSellers`), _key: 'bestsellers' },
            { ...cloneDefault(`${template}Footer`), _key: 'footer' }
        ];
        productSections = [
            { ...cloneDefault(`${template}Header`), _key: 'header' },
            { ...cloneDefault(`${template}ProductGrid`), _key: 'grid' },
            { ...cloneDefault(`${template}Footer`), _key: 'footer' }
        ];
    } else if (template === "aue-sobol") {
        homeSections = [
            { ...cloneDefault('aueSobolHeader'), _key: 'header' },
            { ...cloneDefault('aueSobolEcommerceHero'), _key: 'hero' },
            { ...cloneDefault('aueSobolProductGrid'), _key: 'products' },
            { ...cloneDefault('aueSobolGallery'), _key: 'gallery' },
            { ...cloneDefault('aueSobolFooter'), _key: 'footer' }
        ];
        productSections = [
            { ...cloneDefault('aueSobolHeader'), _key: 'header' },
            { ...cloneDefault('aueSobolProductGrid'), _key: 'grid' },
            { ...cloneDefault('aueSobolFooter'), _key: 'footer' }
        ];
    } else {
        homeSections = [
            { ...cloneDefault(`${template}Header`), _key: 'header' },
            { ...cloneDefault(`${template}EcommerceHero`), _key: 'hero' },
            { ...cloneDefault(`${template}ProductGrid`), _key: 'grid' },
            { ...cloneDefault(`${template}Footer`), _key: 'footer' }
        ];
        productSections = [
            { ...cloneDefault(`${template}Header`), _key: 'header' },
            { ...cloneDefault(`${template}ProductGrid`), _key: 'grid' },
            { ...cloneDefault(`${template}Footer`), _key: 'footer' }
        ];
    }
    return { home: homeSections, product: productSections };
}

// GET - Fetch sites, specific site, or specific page
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const siteId = searchParams.get('siteId')
        const pageId = searchParams.get('pageId')
        const subdomain = searchParams.get('subdomain')

        if (subdomain) {
            // Fetch site by subdomain (for public access - no auth required) - no caching
            const site = await db.site.findFirst({
                where: { 
                    subdomain: subdomain,
                    isPublished: true
                },
                include: {
                    pages: {
                        orderBy: { createdAt: 'asc' }
                    },
                    products: {
                        where: { available: true },
                        orderBy: { createdAt: 'desc' }
                    }
                }
            })

            if (!site) {
                return NextResponse.json({ error: 'Site not found or not published' }, { status: 404 })
            }

            // console.log('🔍 API GET: Public site returned (cached or fresh):', !!site, 'pages length:', site?.pages?.length)
            return NextResponse.json(site)
        }

        // For authenticated requests, check session
        const session = await auth()
        if (!session?.user?.id) {
            // console.error('No authenticated session found')
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        if (pageId) {
            // Fetch specific page
            // console.log('🔍 API GET: Fetching specific page')
            const page = await db.page.findFirst({
                where: { 
                    id: pageId,
                    site: { userId: session.user.id }
                },
                include: {
                    site: true
                }
            })

            if (!page) {
                return NextResponse.json({ error: 'Page not found' }, { status: 404 })
            }

            // console.log('🔍 API GET: Page fetched:', page.title)
            return NextResponse.json(page)
        }

        if (siteId) {
            // Fetch specific site with pages
            // console.log('🔍 API GET: Fetching specific site with pages')
            const site = await db.site.findFirst({
                where: { 
                    id: siteId,
                    userId: session.user.id
                },
                include: {
                    pages: {
                        orderBy: { createdAt: 'asc' }
                    },
                    products: {
                        orderBy: { createdAt: 'desc' }
                    }
                }
            })

            if (!site) {
                return NextResponse.json({ error: 'Site not found' }, { status: 404 })
            }

            // console.log('🔍 API GET: Site fetched:', site.title, 'pages length:', site.pages?.length)
            return NextResponse.json(site)
        }

        // Fetch all sites for authenticated user (no caching)
        const sites = await db.site.findMany({
            where: { userId: session.user.id },
            include: {
                pages: {
                    orderBy: { createdAt: 'asc' }
                },
                _count: {
                    select: { pages: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        })

        // Transform data to match expected format
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const transformedSites = sites.map((site: any) => ({
            ...site,
            pageCount: site._count.pages
        }))

        // console.log('🔍 API GET: Sites returned (cached or fresh):', transformedSites.length)
        return NextResponse.json(transformedSites)

    } catch (_error) {
        // console.error('Error in GET /api/builder:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

// POST - Create a new site or page
export async function POST(request: NextRequest) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            // console.error('No authenticated session found')
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const { type, siteId, ...data } = body

        // console.log('POST request body:', { type, siteId, dataKeys: Object.keys(data) })

        if (type === 'page') {
            // Create new page
            if (!siteId) {
                return NextResponse.json({ error: 'Site ID is required for creating pages' }, { status: 400 })
            }

            // Verify site ownership
            const site = await db.site.findFirst({
                where: { 
                    id: siteId,
                    userId: session.user.id
                }
            })

            if (!site) {
                return NextResponse.json({ error: 'Site not found or access denied' }, { status: 404 })
            }

            const page = await db.page.create({
                data: {
                    siteId: siteId,
                    title: data.title,
                    slug: data.slug,
                    description: data.description || '',
                    sections: data.sections || [],
                    seoTitle: data.seoTitle,
                    seoDescription: data.seoDescription,
                    isHomePage: data.isHomePage || false,
                }
            })

            // console.log('Page created successfully:', page.id)
            return NextResponse.json(page)
        } else {
            // Create new site
            try {
                // Get default sections for the template
                const templateSections = createThemeSections(data.template || 'fashion');
                const defaultHeader = templateSections.home.find(section => 
                    section._type && (section._type.includes('header') || section._type.includes('Header'))
                );
                const defaultFooter = templateSections.home.find(section => 
                    section._type && (section._type.includes('footer') || section._type.includes('Footer'))
                );

                const site = await db.site.create({
                    data: {
                        userId: session.user.id,
                        subdomain: data.subdomain,
                        template: data.template || 'fashion',
                        title: data.title,
                        description: data.description || '',
                        primaryColor: data.primaryColor || '#000000',
                        secondaryColor: data.secondaryColor || '#ffffff',
                        isPublished: false,
                        logo: data.logo,
                        customDomain: data.customDomain,
                        header: defaultHeader,
                        footer: defaultFooter,
                    }
                })

                // console.log('Site created successfully:', site.id)

                                 // Handle template-specific setup
                 if (['ecomm', 'fashion', 'skincare', 'fitness', 'performance', 'tavi', 'minimalist', 'drinks', 'basalt', 'aue-sobol'].includes(site.template)) {
                     // Create default home page for e-commerce templates
                     const homePageSections = createThemeSections(site.template).home.filter(section => 
                         !section._type || (
                             !section._type.includes('header') && 
                             !section._type.includes('Header') &&
                             !section._type.includes('footer') && 
                             !section._type.includes('Footer')
                         )
                     );
                     
                     const _homePage = await db.page.create({
                         data: {
                             siteId: site.id,
                             title: 'Home',
                             slug: 'home',
                             description: site.description || '',
                             sections: homePageSections,
                             seoTitle: site.title,
                             seoDescription: site.description,
                             isHomePage: true,
                         }
                     })
                    //  console.log('Default home page created for e-commerce site', _homePage.id)

                     // Create default product page for e-commerce templates
                     const productPageSections = createThemeSections(site.template).product.filter(section => 
                         !section._type || (
                             !section._type.includes('header') && 
                             !section._type.includes('Header') &&
                             !section._type.includes('footer') && 
                             !section._type.includes('Footer')
                         )
                     );
                     
                     const _productPage = await db.page.create({
                         data: {
                             siteId: site.id,
                             title: 'Products',
                             slug: 'products',
                             description: 'Browse our product collection',
                             sections: productPageSections,
                             seoTitle: `${site.title} - Products`,
                             seoDescription: 'Browse our product collection',
                             isHomePage: false,
                         }
                     })
                    //  console.log('Default product page created for e-commerce site', _productPage.id)
                 }

                 // No caching - site created successfully
                 return NextResponse.json(site)
            } catch (_error) {
                // console.error('Error creating site:', error)
                return NextResponse.json({ error: 'Failed to create site' }, { status: 500 })
            }
        }

    } catch (_error) {
        // console.error('POST /api/builder error:', error)
        return NextResponse.json({ error: 'Failed to create resource' }, { status: 500 })
    }
}

// PUT - Update existing site or page
export async function PUT(request: NextRequest) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const { type, id, ...data } = body

        // console.log('PUT request:', { type, id, dataKeys: Object.keys(data) })

        if (type === 'page') {
            // Update page
            const page = await db.page.findFirst({
                where: { 
                    id: id,
                    site: { userId: session.user.id }
                }
            })

            if (!page) {
                return NextResponse.json({ error: 'Page not found or access denied' }, { status: 404 })
            }

            // No longer need page-level header/footer handling since they're site-level only

            const updatedPage = await db.page.update({
                where: { id: id },
                data: {
                    title: data.title,
                    slug: data.slug,
                    description: data.description,
                    sections: data.sections,
                    seoTitle: data.seoTitle,
                    seoDescription: data.seoDescription,
                    isHomePage: data.isHomePage,
                }
            })

            // No caching - page updated successfully

            // console.log('Page updated successfully:', updatedPage.id)
            return NextResponse.json(updatedPage)
        } else {
            // Update site
            console.log('🔍 API DEBUG: Site update request received for site ID:', id);
            console.log('🔍 API DEBUG: Request data:', JSON.stringify(data, null, 2));
            console.log('🔍 API DEBUG: Header in request:', data.header ? 'EXISTS' : 'NOT PROVIDED');
            console.log('🔍 API DEBUG: Footer in request:', data.footer ? 'EXISTS' : 'NOT PROVIDED');
            
            const site = await db.site.findFirst({
                where: { 
                    id: id,
                    userId: session.user.id
                }
            })

            if (!site) {
                return NextResponse.json({ error: 'Site not found or access denied' }, { status: 404 })
            }

            console.log('🔍 API DEBUG: Current site header:', site.header ? 'EXISTS' : 'NOT FOUND');
            console.log('🔍 API DEBUG: Current site footer:', site.footer ? 'EXISTS' : 'NOT FOUND');

            // Build update data, only including fields that are provided
            const updateData: Record<string, unknown> = {};
            
            if (data.title !== undefined) updateData.title = data.title;
            if (data.description !== undefined) updateData.description = data.description;
            if (data.primaryColor !== undefined) updateData.primaryColor = data.primaryColor;
            if (data.secondaryColor !== undefined) updateData.secondaryColor = data.secondaryColor;
            if (data.isPublished !== undefined) updateData.isPublished = data.isPublished;
            if (data.logo !== undefined) updateData.logo = data.logo;
            if (data.customDomain !== undefined) updateData.customDomain = data.customDomain;
            if (data.productPageTemplate !== undefined) updateData.productPageTemplate = data.productPageTemplate;
            
            // Only update header/footer if they are explicitly provided (not undefined)
            if (data.header !== undefined) {
                updateData.header = data.header;
                console.log('🔍 API DEBUG: Will update header');
            } else {
                console.log('🔍 API DEBUG: Header not provided, keeping existing');
            }
            if (data.footer !== undefined) {
                updateData.footer = data.footer;
                console.log('🔍 API DEBUG: Will update footer');
            } else {
                console.log('🔍 API DEBUG: Footer not provided, keeping existing');
            }

            console.log('🔍 API DEBUG: Final update data:', JSON.stringify(updateData, null, 2));

            const updatedSite = await db.site.update({
                where: { id: id },
                data: updateData
            })

            console.log('🔍 API DEBUG: Updated site header:', updatedSite.header ? 'EXISTS' : 'NOT FOUND');
            console.log('🔍 API DEBUG: Updated site footer:', updatedSite.footer ? 'EXISTS' : 'NOT FOUND');

            // No caching - site updated successfully

            // console.log('Site updated successfully:', updatedSite.id)
            return NextResponse.json(updatedSite)
        }

    } catch (_error) {
        // console.error('PUT /api/builder error:', error)
        return NextResponse.json({ error: 'Failed to update resource' }, { status: 500 })
    }
}

// DELETE - Delete site or page
export async function DELETE(request: NextRequest) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { searchParams } = new URL(request.url)
        const id = searchParams.get('id')
        const type = searchParams.get('type')

        if (!id || !type) {
            return NextResponse.json({ error: 'ID and type are required' }, { status: 400 })
        }

        // console.log('DELETE request:', { type, id })

        if (type === 'page') {
            // Delete page
            const page = await db.page.findFirst({
                where: { 
                    id: id,
                    site: { userId: session.user.id }
                }
            })

            if (!page) {
                return NextResponse.json({ error: 'Page not found or access denied' }, { status: 404 })
            }

            await db.page.delete({
                where: { id: id }
            })

            // No caching - page deleted successfully

            // console.log('Page deleted successfully:', id)
            return NextResponse.json({ success: true })
        } else if (type === 'site') {
            // Delete site
            const site = await db.site.findFirst({
                where: { 
                    id: id,
                    userId: session.user.id
                }
            })

            if (!site) {
                return NextResponse.json({ error: 'Site not found or access denied' }, { status: 404 })
            }

            // Delete site (cascade will handle pages and products)
            await db.site.delete({
                where: { id: id }
            })

            // No caching - site deleted successfully

            // console.log('Site deleted successfully:', id)
            return NextResponse.json({ success: true })
        }

        return NextResponse.json({ error: 'Invalid type' }, { status: 400 })

    } catch (_error) {
        // console.error('DELETE /api/builder error:', error)
        return NextResponse.json({ error: 'Failed to delete resource' }, { status: 500 })
    }
}
