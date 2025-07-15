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
                isPublished: false
            }
        })

        // Create the home page with template sections
        let sections = getTemplateSections(template.id)

        // If content is provided, hydrate the sections with it
        if (content) {
            sections = hydrateSectionsWithContent(sections, content)
        }

        const createdPage = await db.page.create({
            data: {
                siteId: createdSite.id,
                title: 'Home',
                slug: 'home',
                description: createdSite.description,
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                sections: sections as any, // JSON field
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
        await cacheSiteStructure(createdSite.id, sections)
        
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

            case 'about':
                return {
                    ...section,
                    title: content.aboutTitle || section.title,
                    content: content.aboutContent ? [
                        {
                            _type: 'block',
                            children: [{ _type: 'span', text: content.aboutContent }]
                        }
                    ] : section.content
                }

            case 'services':
                return {
                    ...section,
                    title: content.servicesTitle || section.title,
                    description: content.servicesDescription || section.description,
                    services: content.services || section.services
                }

            case 'portfolio':
                return {
                    ...section,
                    title: content.portfolioTitle || section.title,
                    description: content.portfolioDescription || section.description,
                    projects: content.projects || section.projects
                }

            case 'testimonials':
                return {
                    ...section,
                    title: content.testimonialsTitle || section.title,
                    testimonials: content.testimonials || section.testimonials
                }

            case 'contact':
                return {
                    ...section,
                    title: content.contactTitle || section.title,
                    description: content.contactDescription || section.description,
                    email: content.email || section.email,
                    phone: content.phone || section.phone,
                    address: content.address || section.address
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