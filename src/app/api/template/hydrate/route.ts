import { NextRequest, NextResponse } from 'next/server'
import { serverSanityClient } from '@/lib/sanity'
// Remove auth check for now - add back when auth setup is complete
// import { getServerSession } from 'next-auth/next'
// import { authOptions } from '@/lib/auth'
import { getTemplate, generateSubdomain, getTemplateSections } from '@/builder/utils'
import { Site, Page, Section } from '@/types/builder'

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

        // Check if subdomain is available
        const existingSite = await serverSanityClient
            .fetch(`*[_type == "site" && subdomain == $subdomain][0]`, { subdomain })

        if (existingSite) {
            return NextResponse.json({ error: 'Subdomain already taken' }, { status: 409 })
        }

        // Create the site document
        const site: Omit<Site, '_id' | '_createdAt' | '_updatedAt'> = {
            userId: 'demo-user', // TODO: Replace with session.user.id when auth is configured
            subdomain,
            template: templateId as Site['template'],
            title: siteTitle || template.name + ' Site',
            description: `A beautiful ${template.name.toLowerCase()} website`,
            primaryColor: '#000000',
            secondaryColor: '#ffffff',
            pages: [],
            isPublished: false
        }

        const createdSite = await serverSanityClient.create({
            _type: 'site',
            ...site
        })

        // Create the home page with template sections
        let sections = getTemplateSections(template.id)

        // If content is provided, hydrate the sections with it
        if (content) {
            sections = hydrateSectionsWithContent(sections, content)
        }

        const homePage: Omit<Page, '_id' | '_createdAt' | '_updatedAt'> = {
            title: 'Home',
            slug: { current: 'home' },
            description: site.description,
            sections,
            seoTitle: site.title,
            seoDescription: site.description,
            isHomePage: true
        }

        const createdPage = await serverSanityClient.create({
            _type: 'page',
            ...homePage
        })

        // Update site with page reference
        await serverSanityClient
            .patch(createdSite._id)
            .set({ pages: [{ _type: 'reference', _ref: createdPage._id }] })
            .commit()

        return NextResponse.json({
            success: true,
            data: {
                site: {
                    ...createdSite,
                    pages: [createdPage]
                },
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

        // Fetch site with populated pages
        const site = await serverSanityClient.fetch(`
      *[_type == "site" && _id == $siteId][0] {
        ...,
        pages[]-> {
          ...
        }
      }
    `, { siteId })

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