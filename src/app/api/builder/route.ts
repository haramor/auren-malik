import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { 
    cacheSite, 
    invalidateSiteCache,
    invalidateUserSitesCache,
    getOrSetCached,
    CACHE_KEYS,
    CACHE_TTL
} from '@/lib/cache'

// GET - Fetch sites, specific site, or specific page
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const siteId = searchParams.get('siteId')
        const pageId = searchParams.get('pageId')
        const subdomain = searchParams.get('subdomain')

        if (subdomain) {
            // Fetch site by subdomain (for public access - no auth required) with caching
            // console.log('🔍 API GET: Fetching site by subdomain for public access')
            
            const cacheKey = `public_site:${subdomain}`
            const site = await getOrSetCached(
                cacheKey,
                async () => {
                    const dbSite = await db.site.findFirst({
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
                    
                    // console.log('🔍 API GET: Public site fetched from DB:', !!dbSite, 'pages length:', dbSite?.pages?.length)
                    return dbSite
                },
                {
                    ttl: CACHE_TTL.SITE_CONTENT
                }
            )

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

        // Fetch all sites for authenticated user with caching
        // console.log('🔍 API GET: Fetching all sites for user')
        
        const transformedSites = await getOrSetCached(
            session.user.id,
            async () => {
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
                const transformed = sites.map((site: any) => ({
                    ...site,
                    pageCount: site._count.pages
                }))

                // console.log('🔍 API GET: Sites fetched from DB:', transformed.length)
                return transformed
            },
            {
                namespace: CACHE_KEYS.USER_SITES,
                ttl: CACHE_TTL.USER_SITES
            }
        )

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
                const site = await db.site.create({
                    data: {
                        userId: session.user.id,
                        subdomain: data.subdomain,
                        template: data.template || 'portfolio',
                        title: data.title,
                        description: data.description || '',
                        primaryColor: data.primaryColor || '#000000',
                        secondaryColor: data.secondaryColor || '#ffffff',
                        isPublished: false,
                        logo: data.logo,
                        customDomain: data.customDomain,
                    }
                })

                // console.log('Site created successfully:', site.id)

                                 // Handle template-specific setup
                 if (['ecomm', 'fashion', 'skincare', 'fitness', 'performance', 'tavi', 'minimalist', 'drinks'].includes(site.template)) {
                     // Create default home page for e-commerce templates
                     const _homePage = await db.page.create({
                         data: {
                             siteId: site.id,
                             title: 'Home',
                             slug: 'home',
                             description: site.description || '',
                             sections: [],
                             seoTitle: site.title,
                             seoDescription: site.description,
                             isHomePage: true,
                         }
                     })
                     // console.log('Default home page created for e-commerce site', _homePage.id)
                 }

                // Cache the new site and invalidate user sites cache
                await cacheSite(site.id, site)
                await invalidateUserSitesCache(session.user.id)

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

            // Invalidate site cache since page structure changed
            await invalidateSiteCache(page.siteId)

            // Also invalidate the public_site:<subdomain> cache key
            const site = await db.site.findFirst({ where: { id: page.siteId } });
            if (site?.subdomain) {
              const { Redis } = await import('@upstash/redis');
              const redis = Redis.fromEnv();
              await redis.del(`public_site:${site.subdomain}`);
            }

            // console.log('Page updated successfully:', updatedPage.id)
            return NextResponse.json(updatedPage)
        } else {
            // Update site
            const site = await db.site.findFirst({
                where: { 
                    id: id,
                    userId: session.user.id
                }
            })

            if (!site) {
                return NextResponse.json({ error: 'Site not found or access denied' }, { status: 404 })
            }

            const updatedSite = await db.site.update({
                where: { id: id },
                data: {
                    title: data.title,
                    description: data.description,
                    primaryColor: data.primaryColor,
                    secondaryColor: data.secondaryColor,
                    isPublished: data.isPublished,
                    logo: data.logo,
                    customDomain: data.customDomain,
                    productPageTemplate: data.productPageTemplate,
                }
            })

            // Invalidate site cache and user sites cache
            await invalidateSiteCache(id)
            await invalidateUserSitesCache(session.user.id)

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

            // Invalidate site cache since page structure changed
            await invalidateSiteCache(page.siteId)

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

            // Invalidate all cache related to this site
            await invalidateSiteCache(id)
            await invalidateUserSitesCache(site.userId)

            // console.log('Site deleted successfully:', id)
            return NextResponse.json({ success: true })
        }

        return NextResponse.json({ error: 'Invalid type' }, { status: 400 })

    } catch (_error) {
        // console.error('DELETE /api/builder error:', error)
        return NextResponse.json({ error: 'Failed to delete resource' }, { status: 500 })
    }
}
