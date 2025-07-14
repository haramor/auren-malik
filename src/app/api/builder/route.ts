import { NextRequest, NextResponse } from 'next/server'
import { serverSanityClient } from '@/lib/sanity'
import { auth } from '@/lib/auth'

// GET - Fetch sites for the authenticated user
export async function GET(request: NextRequest) {
    try {
        console.log('🔍 API GET: Request received')

        const { searchParams } = new URL(request.url)
        const siteId = searchParams.get('siteId')
        const pageId = searchParams.get('pageId')
        const subdomain = searchParams.get('subdomain')

        console.log('🔍 API GET: siteId:', siteId, 'pageId:', pageId, 'subdomain:', subdomain)

        // Get session for authenticated requests
        let session = null
        if (!subdomain) {
            session = await auth()
            console.log('🔍 API GET: Session check:', !!session, session?.user?.id)

            if (!session?.user?.id) {
                console.error('🔍 API GET: Unauthorized - no session or user ID')
                return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
            }
        }

        if (subdomain) {
            // Fetch site by subdomain (for public access - no auth required)
            console.log('🔍 API GET: Fetching site by subdomain for public access')
            const site = await serverSanityClient.fetch(
                `*[_type == "site" && subdomain == $subdomain][0]{
          _id,
          subdomain,
          template,
          title,
          description,
          logo,
          primaryColor,
          secondaryColor,
          isPublished,
          customDomain,
          productPageTemplate,
          _createdAt,
          _updatedAt,
          "pages": pages[]->{
            _id,
            title,
            slug,
            description,
            sections,
            seoTitle,
            seoDescription,
            isHomePage
          },
          "products": *[_type == "product" && references(^._id)]
        }`,
                { subdomain }
            )

            if (!site) {
                return NextResponse.json({ error: 'Site not found or not published' }, { status: 404 })
            }

            console.log('🔍 API GET: Public site fetched:', !!site, 'pages length:', site?.pages?.length)
            return NextResponse.json(site)
        } else if (siteId && pageId) {
            // Fetch specific page
            console.log('🔍 API GET: Fetching specific page')
            const page = await serverSanityClient.fetch(
                `*[_type == "page" && _id == $pageId][0]{
          _id,
          title,
          slug,
          description,
          sections,
          seoTitle,
          seoDescription,
          isHomePage
        }`,
                { pageId }
            )
            return NextResponse.json(page)
        } else if (siteId) {
            // Fetch specific site with pages
            if (!session?.user?.id) {
                return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
            }
            console.log('🔍 API GET: Fetching specific site with pages (dereference)')
            const site = await serverSanityClient.fetch(
                `*[_type == "site" && _id == $siteId && userId == $userId][0]{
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
          productPageTemplate,
          _createdAt,
          _updatedAt,
          "pages": pages[]->{
            _id,
            title,
            slug,
            description,
            sections,
            seoTitle,
            seoDescription,
            isHomePage
          },
          "products": *[_type == "product" && references(^._id)]
        }`,
                { siteId, userId: session.user.id }
            )
            console.log('🔍 API GET: Site fetched with dereferenced pages:', !!site, 'pages length:', site?.pages?.length)
            return NextResponse.json(site)
        } else {
            // Fetch all sites for user
            if (!session?.user?.id) {
                return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
            }
            const sites = await serverSanityClient.fetch(
                `*[_type == "site" && userId == $userId] | order(_createdAt desc) {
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
          _createdAt,
          _updatedAt,
          "pageCount": count(*[_type == "page" && site._ref == ^._id])
        }`,
                { userId: session.user.id }
            )
            return NextResponse.json(sites)
        }
    } catch (error) {
        console.error('GET /api/builder error:', error)
        return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 })
    }
}

// POST - Create a new site or page
export async function POST(request: NextRequest) {
    try {
        // Check critical environment variables first
        if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) {
            console.error('Missing NEXT_PUBLIC_SANITY_PROJECT_ID')
            return NextResponse.json({ error: 'Missing Sanity project configuration' }, { status: 500 })
        }

        if (!process.env.SANITY_API_TOKEN) {
            console.error('Missing SANITY_API_TOKEN')
            return NextResponse.json({ error: 'Missing Sanity API token' }, { status: 500 })
        }

        // Debug: Check if token is loaded
        console.log('Sanity token exists:', !!process.env.SANITY_API_TOKEN)
        console.log('Sanity token preview:', process.env.SANITY_API_TOKEN?.substring(0, 8) + '...')

        const session = await auth()
        if (!session?.user?.id) {
            console.error('No authenticated session found')
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }
        console.log('User authenticated:', session.user.id)
        console.log('dotenv stuff', process.env.NEXT_PUBLIC_SANITY_PROJECT_ID)
        console.log('dotenv stuff', process.env.SANITY_API_KEY)

        const body = await request.json()
        const { type, siteId, ...data } = body

        console.log('POST request body:', { type, siteId, dataKeys: Object.keys(data) })

        if (type === 'site') {
            // Validate required fields
            if (!data.subdomain || !data.title) {
                console.error('Missing required fields for site creation:', { subdomain: data.subdomain, title: data.title })
                return NextResponse.json({ error: 'Missing required fields: subdomain and title are required' }, { status: 400 })
            }

            // Check if subdomain already exists
            try {
                const existingSubdomain = await serverSanityClient.fetch(
                    `*[_type == "site" && subdomain == $subdomain][0]`,
                    { subdomain: data.subdomain }
                )

                if (existingSubdomain) {
                    return NextResponse.json({
                        error: 'Subdomain already exists',
                        field: 'subdomain'
                    }, { status: 400 })
                }
            } catch (sanityError) {
                console.error('Error checking existing subdomain:', sanityError)
                return NextResponse.json({ error: 'Database connection error while checking subdomain' }, { status: 500 })
            }

            // Create new site
            try {
                const siteData = {
                    _type: 'site',
                    userId: session.user.id,
                    subdomain: data.subdomain,
                    template: data.template || 'portfolio',
                    title: data.title,
                    description: data.description || '',
                    primaryColor: data.primaryColor || '#000000',
                    secondaryColor: data.secondaryColor || '#ffffff',
                    isPublished: false,
                    ...data
                }

                console.log('Creating site with data:', siteData)
                const site = await serverSanityClient.create(siteData)
                console.log('Site created successfully:', site._id)

                // Handle template-specific setup
                if (site && ['ecomm', 'fashion', 'skincare', 'fitness', 'performance', 'tavi', 'minimalist'].includes(siteData.template)) {
                    // Define sections based on template
                    let mainPageSections, productsPageSections, productPageSections;

                    if (siteData.template === 'ecomm') {
                        mainPageSections = [
                            { _type: 'header', _key: 'main-header' },
                            { _type: 'ecommerceHero', _key: 'main-hero' },
                            { _type: 'productGrid', _key: 'main-grid' },
                            { _type: 'footer', _key: 'main-footer' }
                        ];
                        productsPageSections = [
                            { _type: 'header', _key: 'products-header' },
                            { _type: 'productGrid', _key: 'products-grid' },
                            { _type: 'footer', _key: 'products-footer' }
                        ];
                        productPageSections = [
                            { _type: 'header', _key: 'product-header' },
                            { _type: 'productDetails', _key: 'product-details', layout: 'side-by-side' },
                            { _type: 'footer', _key: 'product-footer' }
                        ];
                    } else if (siteData.template === 'fashion') {
                        mainPageSections = [
                            { _type: 'fashionHeader', _key: 'main-header' },
                            { _type: 'fashionEcommerceHero', _key: 'main-hero' },
                            { _type: 'fashionProductGrid', _key: 'main-grid' },
                            { _type: 'fashionFooter', _key: 'main-footer' }
                        ];
                        productsPageSections = [
                            { _type: 'fashionHeader', _key: 'products-header' },
                            { _type: 'fashionProductGrid', _key: 'products-grid' },
                            { _type: 'fashionFooter', _key: 'products-footer' }
                        ];
                        productPageSections = [
                            { _type: 'fashionHeader', _key: 'product-header' },
                            { _type: 'productDetails', _key: 'product-details', layout: 'side-by-side' },
                            { _type: 'fashionFooter', _key: 'product-footer' }
                        ];
                    } else if (siteData.template === 'skincare') {
                        mainPageSections = [
                            { _type: 'skincareHeader', _key: 'main-header' },
                            { _type: 'skincareEcommerceHero', _key: 'main-hero' },
                            { _type: 'skincareProductGrid', _key: 'main-grid' },
                            { _type: 'skincareFooter', _key: 'main-footer' }
                        ];
                        productsPageSections = [
                            { _type: 'skincareHeader', _key: 'products-header' },
                            { _type: 'skincareProductGrid', _key: 'products-grid' },
                            { _type: 'skincareFooter', _key: 'products-footer' }
                        ];
                        productPageSections = [
                            { _type: 'skincareHeader', _key: 'product-header' },
                            { _type: 'productDetails', _key: 'product-details', layout: 'side-by-side' },
                            { _type: 'skincareFooter', _key: 'product-footer' }
                        ];
                    } else if (siteData.template === 'fitness') {
                        mainPageSections = [
                            { _type: 'fitnessHeader', _key: 'main-header' },
                            { _type: 'fitnessEcommerceHero', _key: 'main-hero' },
                            { _type: 'fitnessProductGrid', _key: 'main-grid' },
                            { _type: 'fitnessFooter', _key: 'main-footer' }
                        ];
                        productsPageSections = [
                            { _type: 'fitnessHeader', _key: 'products-header' },
                            { _type: 'fitnessProductGrid', _key: 'products-grid' },
                            { _type: 'fitnessFooter', _key: 'products-footer' }
                        ];
                        productPageSections = [
                            { _type: 'fitnessHeader', _key: 'product-header' },
                            { _type: 'productDetails', _key: 'product-details', layout: 'side-by-side' },
                            { _type: 'fitnessFooter', _key: 'product-footer' }
                        ];
                    } else if (siteData.template === 'performance') {
                        mainPageSections = [
                            { _type: 'performanceHeader', _key: 'main-header' },
                            { _type: 'performanceEcommerceHero', _key: 'main-hero' },
                            { _type: 'performanceProductGrid', _key: 'main-grid' },
                            { _type: 'performanceFooter', _key: 'main-footer' }
                        ];
                        productsPageSections = [
                            { _type: 'performanceHeader', _key: 'products-header' },
                            { _type: 'performanceProductGrid', _key: 'products-grid' },
                            { _type: 'performanceFooter', _key: 'products-footer' }
                        ];
                        productPageSections = [
                            { _type: 'performanceHeader', _key: 'product-header' },
                            { _type: 'productDetails', _key: 'product-details', layout: 'side-by-side' },
                            { _type: 'performanceFooter', _key: 'product-footer' }
                        ];
                    } else if (siteData.template === 'tavi') {
                        mainPageSections = [
                            { _type: 'taviHeader', _key: 'main-header' },
                            { _type: 'taviEcommerceHero', _key: 'main-hero' },
                            { _type: 'taviProductGrid', _key: 'main-grid' },
                            { _type: 'taviFooter', _key: 'main-footer' }
                        ];
                        productsPageSections = [
                            { _type: 'taviHeader', _key: 'products-header' },
                            { _type: 'taviProductGrid', _key: 'products-grid' },
                            { _type: 'taviFooter', _key: 'products-footer' }
                        ];
                        productPageSections = [
                            { _type: 'taviHeader', _key: 'product-header' },
                            { _type: 'productDetails', _key: 'product-details', layout: 'side-by-side' },
                            { _type: 'taviFooter', _key: 'product-footer' }
                        ];
                    } else if (siteData.template === 'minimalist') {
                        mainPageSections = [
                            { _type: 'minimalistHeader', _key: 'main-header' },
                            { _type: 'minimalistEcommerceHero', _key: 'main-hero' },
                            { _type: 'minimalistProductGrid', _key: 'main-grid' },
                            { _type: 'minimalistFooter', _key: 'main-footer' }
                        ];
                        productsPageSections = [
                            { _type: 'minimalistHeader', _key: 'products-header' },
                            { _type: 'minimalistProductGrid', _key: 'products-grid' },
                            { _type: 'minimalistFooter', _key: 'products-footer' }
                        ];
                        productPageSections = [
                            { _type: 'minimalistHeader', _key: 'product-header' },
                            { _type: 'productDetails', _key: 'product-details', layout: 'side-by-side' },
                            { _type: 'minimalistFooter', _key: 'product-footer' }
                        ];
                    }

                    // Create the main page
                    const mainPage = await serverSanityClient.create({
                        _type: 'page',
                        title: 'Home',
                        slug: { _type: 'slug', current: 'home' },
                        sections: mainPageSections,
                        isHomePage: true,
                        site: { _type: 'reference', _ref: site._id }
                    });

                    // Create the products page
                    const productsPage = await serverSanityClient.create({
                        _type: 'page',
                        title: 'Products',
                        slug: { _type: 'slug', current: 'products' },
                        sections: productsPageSections,
                        isHomePage: false,
                        site: { _type: 'reference', _ref: site._id }
                    });

                    // Set up default product page template and link pages to the site
                    await serverSanityClient
                        .patch(site._id)
                        .setIfMissing({
                            pages: [],
                            productPageTemplate: {
                                sections: productPageSections
                            }
                        })
                        .append('pages', [
                            { _type: 'reference', _ref: mainPage._id },
                            { _type: 'reference', _ref: productsPage._id }
                        ])
                        .commit();
                } else if (site && siteData.template === 'portfolio') {
                    // Portfolio template
                    const mainPageSections = [
                        { _type: 'header', _key: 'main-header' },
                        { _type: 'hero', _key: 'main-hero' },
                        { _type: 'portfolio', _key: 'main-portfolio' },
                        { _type: 'about', _key: 'main-about' },
                        { _type: 'footer', _key: 'main-footer' }
                    ];

                    const mainPage = await serverSanityClient.create({
                        _type: 'page',
                        title: 'Home',
                        slug: { _type: 'slug', current: 'home' },
                        sections: mainPageSections,
                        isHomePage: true,
                        site: { _type: 'reference', _ref: site._id }
                    });

                    await serverSanityClient
                        .patch(site._id)
                        .setIfMissing({ pages: [] })
                        .append('pages', [{ _type: 'reference', _ref: mainPage._id }])
                        .commit();
                } else if (site && siteData.template === 'business') {
                    // Business/Services template
                    const mainPageSections = [
                        { _type: 'header', _key: 'main-header' },
                        { _type: 'hero', _key: 'main-hero' },
                        { _type: 'services', _key: 'main-services' },
                        { _type: 'testimonials', _key: 'main-testimonials' },
                        { _type: 'contact', _key: 'main-contact' },
                        { _type: 'footer', _key: 'main-footer' }
                    ];

                    const mainPage = await serverSanityClient.create({
                        _type: 'page',
                        title: 'Home',
                        slug: { _type: 'slug', current: 'home' },
                        sections: mainPageSections,
                        isHomePage: true,
                        site: { _type: 'reference', _ref: site._id }
                    });

                    await serverSanityClient
                        .patch(site._id)
                        .setIfMissing({ pages: [] })
                        .append('pages', [{ _type: 'reference', _ref: mainPage._id }])
                        .commit();
                } else if (site && siteData.template === 'blog') {
                    // Blog template
                    const mainPageSections = [
                        { _type: 'header', _key: 'main-header' },
                        { _type: 'hero', _key: 'main-hero' },
                        { _type: 'blog', _key: 'main-blog' },
                        { _type: 'footer', _key: 'main-footer' }
                    ];

                    const mainPage = await serverSanityClient.create({
                        _type: 'page',
                        title: 'Home',
                        slug: { _type: 'slug', current: 'home' },
                        sections: mainPageSections,
                        isHomePage: true,
                        site: { _type: 'reference', _ref: site._id }
                    });

                    await serverSanityClient
                        .patch(site._id)
                        .setIfMissing({ pages: [] })
                        .append('pages', [{ _type: 'reference', _ref: mainPage._id }])
                        .commit();
                }

                return NextResponse.json(site)
            } catch (sanityError) {
                console.error('Error creating site in Sanity:', sanityError)
                return NextResponse.json({
                    error: 'Failed to create site',
                    details: sanityError instanceof Error ? sanityError.message : 'Unknown database error'
                }, { status: 500 })
            }
        } else if (type === 'page') {
            // Validate required fields for page
            if (!data.title || !data.slug) {
                console.error('Missing required fields for page creation:', { title: data.title, slug: data.slug })
                return NextResponse.json({ error: 'Missing required fields: title and slug are required' }, { status: 400 })
            }

            try {
                // Create new page
                const pageData = {
                    _type: 'page',
                    title: data.title,
                    slug: { _type: 'slug', current: data.slug.current || data.slug },
                    description: data.description || '',
                    sections: data.sections || [],
                    seoTitle: data.seoTitle || data.title,
                    seoDescription: data.seoDescription || data.description,
                    isHomePage: data.isHomePage || false,
                    site: siteId ? { _type: 'reference', _ref: siteId } : undefined
                }

                console.log('Creating page with data:', pageData)
                const page = await serverSanityClient.create(pageData)
                console.log('Page created successfully:', page._id)

                // Add page reference to site
                if (siteId) {
                    try {
                        await serverSanityClient
                            .patch(siteId)
                            .setIfMissing({ pages: [] })
                            .append('pages', [{ _type: 'reference', _ref: page._id }])
                            .commit()
                        console.log('Page added to site successfully')
                    } catch (patchError) {
                        console.error('Error adding page to site:', patchError)
                        // Page was created but couldn't be added to site - return warning
                        return NextResponse.json({
                            ...page,
                            warning: 'Page created but could not be linked to site'
                        })
                    }
                }

                return NextResponse.json(page)
            } catch (sanityError) {
                console.error('Error creating page in Sanity:', sanityError)
                return NextResponse.json({
                    error: 'Failed to create page',
                    details: sanityError instanceof Error ? sanityError.message : 'Unknown database error'
                }, { status: 500 })
            }
        }

        return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
    } catch (error) {
        console.error('POST /api/builder error:', error)
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        const errorStack = error instanceof Error ? error.stack : 'No stack trace'

        console.error('Error details:', { message: errorMessage, stack: errorStack })

        return NextResponse.json({
            error: 'Failed to create data',
            details: errorMessage,
            timestamp: new Date().toISOString()
        }, { status: 500 })
    }
}

// PUT - Update site or page
export async function PUT(request: NextRequest) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const { type, id, ...data } = body

        if (type === 'site') {
            // Verify ownership
            const existingSite = await serverSanityClient.fetch(
                `*[_type == "site" && _id == $id && userId == $userId][0]`,
                { id, userId: session.user.id }
            )

            if (!existingSite) {
                return NextResponse.json({ error: 'Site not found or unauthorized' }, { status: 404 })
            }

            // Check subdomain conflict if updating subdomain
            if (data.subdomain && data.subdomain !== existingSite.subdomain) {
                const subdomainConflict = await serverSanityClient.fetch(
                    `*[_type == "site" && subdomain == $subdomain && _id != $id][0]`,
                    { subdomain: data.subdomain, id }
                )

                if (subdomainConflict) {
                    return NextResponse.json({
                        error: 'Subdomain already exists',
                        field: 'subdomain'
                    }, { status: 400 })
                }
            }

            // Update the site
            await serverSanityClient
                .patch(id)
                .set(data)
                .commit()

            // Fetch the complete site with pages after update
            const siteWithPages = await serverSanityClient.fetch(
                `*[_type == "site" && _id == $id && userId == $userId][0]{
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
                    _createdAt,
                    _updatedAt,
                    "pages": pages[]->{
                        _id,
                        title,
                        slug,
                        description,
                        sections,
                        seoTitle,
                        seoDescription,
                        isHomePage
                    }
                }`,
                { id, userId: session.user.id }
            )

            return NextResponse.json(siteWithPages)
        } else if (type === 'page') {
            // Verify ownership - check if page belongs to a site owned by the user
            const pageWithSite = await serverSanityClient.fetch(
                `*[_type == "page" && _id == $pageId][0]{
                    _id,
                    "site": *[_type == "site" && references(^._id) && userId == $userId][0]._id
                }`,
                { pageId: id, userId: session.user.id }
            )

            if (!pageWithSite || !pageWithSite.site) {
                return NextResponse.json({ error: 'Page not found or unauthorized' }, { status: 404 })
            }

            console.log('🚀 API PUT /api/builder - Updating page:', id)
            console.log('🚀 API PUT data received:', data)
            console.log('🚀 API PUT sections data:', data.sections)
            console.log('🚀 API PUT sections count:', data.sections?.length)

            const updatedPage = await serverSanityClient
                .patch(id)
                .set(data)
                .commit()

            console.log('✅ API PUT page updated successfully:', updatedPage._id)
            console.log('✅ API PUT updated page sections:', updatedPage.sections?.length)

            return NextResponse.json(updatedPage)
        }

        return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
    } catch (error) {
        console.error('PUT /api/builder error:', error)
        return NextResponse.json({ error: 'Failed to update data' }, { status: 500 })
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
            return NextResponse.json({ error: 'Missing id or type' }, { status: 400 })
        }

        if (type === 'site') {
            // Verify ownership
            const existingSite = await serverSanityClient.fetch(
                `*[_type == "site" && _id == $id && userId == $userId][0]`,
                { id, userId: session.user.id }
            )

            if (!existingSite) {
                return NextResponse.json({ error: 'Site not found or unauthorized' }, { status: 404 })
            }

            // First, clear all references from the site to prevent referential integrity issues
            await serverSanityClient
                .patch(id)
                .unset(['pages', 'productPageTemplate'])
                .commit()

            // Delete all pages associated with the site
            const pages = await serverSanityClient.fetch(
                `*[_type == "page" && references($siteId)]._id`,
                { siteId: id }
            )

            // Delete all products associated with the site
            const products = await serverSanityClient.fetch(
                `*[_type == "product" && references($siteId)]._id`,
                { siteId: id }
            )

            // Delete pages
            if (pages.length > 0) {
                await serverSanityClient.delete(pages)
            }

            // Delete products
            if (products.length > 0) {
                await serverSanityClient.delete(products)
            }

            // Finally delete the site
            await serverSanityClient.delete(id)
            return NextResponse.json({ success: true })
        } else if (type === 'page') {
            await serverSanityClient.delete(id)
            return NextResponse.json({ success: true })
        }

        return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
    } catch (error) {
        console.error('DELETE /api/builder error:', error)
        return NextResponse.json({ error: 'Failed to delete data' }, { status: 500 })
    }
}
