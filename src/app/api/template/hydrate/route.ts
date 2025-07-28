import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
// Remove auth check for now - add back when auth setup is complete
// import { getServerSession } from 'next-auth/next'
// import { authOptions } from '@/lib/auth'
import { getTemplate, generateSubdomain, getTemplateSections } from '@/builder/utils'
import { Site, Section } from '@/types/builder'
import { 
    cacheSite, 
    cacheSiteStructure, 
    invalidateUserSitesCache
} from '@/lib/cache'

export async function POST(request: NextRequest) {
    try {
        // TODO: Add auth check when NextAuth is properly configured
        // const session = await getServerSession(authOptions)
        // if (!session?.user) {
        //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        // }

        const body = await request.json()
        const { templateId, siteTitle, customSubdomain, content } = body

        // Validate template
        const template = getTemplate(templateId)
        if (!template) {
            return NextResponse.json({ error: 'Template not found' }, { status: 404 })
        }

        // Generate or use custom subdomain
        const subdomain = customSubdomain || generateSubdomain()

        // Check if subdomain is available using Prisma
        const existingSite = await db.site.findFirst({
            where: { subdomain }
        })

        if (existingSite) {
            return NextResponse.json({ error: 'Subdomain already taken' }, { status: 409 })
        }

        // Create the home page with template sections
        let sections = getTemplateSections(template.id)

        // If content is provided, hydrate the sections with it
        if (content) {
            sections = hydrateSectionsWithContent(sections, content)
        }

        // Extract header and footer for site-level storage
        const defaultHeader = sections.find(section => 
            section._type && (section._type.includes('header') || section._type.includes('Header'))
        );
        const defaultFooter = sections.find(section => 
            section._type && (section._type.includes('footer') || section._type.includes('Footer'))
        );

        // Filter out header and footer from page sections since they're now global
        const pageSections = sections.filter(section => 
            !section._type || (
                !section._type.includes('header') && 
                !section._type.includes('Header') &&
                !section._type.includes('footer') && 
                !section._type.includes('Footer')
            )
        );

        // Create the site document using Prisma
        const createdSite = await db.site.create({
            data: {
                userId: 'demo-user', // TODO: Replace with session.user.id when auth is configured
                subdomain,
                template: templateId as Site['template'],
                title: siteTitle || template.name + ' Site',
                description: `A beautiful ${template.name.toLowerCase()} website`,
                primaryColor: '#000000',
                secondaryColor: '#ffffff',
                isPublished: false,
                header: defaultHeader as unknown as any,
                footer: defaultFooter as unknown as any,
            }
        })

        const createdPage = await db.page.create({
            data: {
                siteId: createdSite.id,
                title: 'Home',
                slug: 'home',
                description: createdSite.description,
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                sections: pageSections as any, // JSON field
                seoTitle: createdSite.title,
                seoDescription: createdSite.description,
                isHomePage: true
            }
        })

        // Cache the created site and its structure
        const siteWithPages = {
            ...createdSite,
            pages: [createdPage]
        }
        
        await cacheSite(createdSite.id, siteWithPages)
        await cacheSiteStructure(createdSite.id, pageSections)
        
        // Invalidate user sites cache if we have a user ID
        if (createdSite.userId && createdSite.userId !== 'demo-user') {
            await invalidateUserSitesCache(createdSite.userId)
        }

        return NextResponse.json({
            success: true,
            data: {
                site: siteWithPages,
                message: 'Site created successfully'
            }
        })
    } catch (error) {
        console.error('Template hydration error:', error)
        return NextResponse.json({ error: 'Failed to create site' }, { status: 500 })
    }
}

function hydrateSectionsWithContent(
    sections: Section[],
    content: Record<string, unknown>
): Section[] {
    return sections.map(section => {
        switch (section._type) {
            case 'hero':
                return {
                    ...section,
                    headline: content.heroHeadline || section.headline,
                    subheadline: content.heroSubheadline || section.subheadline,
                    ctaText: content.heroCta || section.ctaText
                }



            default:
                return section
        }
    }) as Section[]
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const siteId = searchParams.get('siteId')

        if (!siteId) {
            return NextResponse.json({ error: 'Site ID required' }, { status: 400 })
        }

        // Fetch site with populated pages using Prisma
        const site = await db.site.findFirst({
            where: { id: siteId },
            include: {
                pages: true
            }
        })

        if (!site) {
            return NextResponse.json({ error: 'Site not found' }, { status: 404 })
        }

        return NextResponse.json({
            success: true,
            data: site
        })
    } catch (error) {
        console.error('Site fetch error:', error)
        return NextResponse.json({ error: 'Failed to fetch site' }, { status: 500 })
    }
} 