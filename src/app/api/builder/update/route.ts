import { NextRequest, NextResponse } from 'next/server'
import { serverSanityClient } from '@/lib/sanity'
// Remove auth check for now - add back when auth setup is complete
// import { getServerSession } from 'next-auth'
// import { authOptions } from '@/lib/auth'
import { AICommand } from '@/types/builder'

export async function POST(request: NextRequest) {
    try {
        // TODO: Add auth check when NextAuth is properly configured
        // const session = await getServerSession(authOptions)
        // if (!session?.user) {
        //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        // }

        const body = await request.json()
        const { command, siteId, pageId } = body

        // Validate the AI command
        if (!command || !command.intent) {
            return NextResponse.json({ error: 'Invalid command' }, { status: 400 })
        }

        const aiCommand: AICommand = command

        // Process different command intents
        switch (aiCommand.intent) {
            case 'create_section':
                return await handleCreateSection(siteId, pageId, aiCommand, 'demo-user')

            case 'update_section':
                return await handleUpdateSection(siteId, pageId, aiCommand, 'demo-user')

            case 'delete_section':
                return await handleDeleteSection(siteId, pageId, aiCommand, 'demo-user')

            case 'update_content':
                return await handleUpdateContent(siteId, pageId, aiCommand, 'demo-user')

            case 'change_theme':
                return await handleChangeTheme(siteId, aiCommand, 'demo-user')

            default:
                return NextResponse.json({ error: 'Unknown command intent' }, { status: 400 })
        }
    } catch (error) {
        console.error('Builder update error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

async function handleCreateSection(siteId: string, pageId: string, command: AICommand, _userId: string) {
    try {
        // Generate a unique key for the new section
        const sectionKey = `section_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

        const newSection = {
            _key: sectionKey,
            _type: command.target || 'custom',
            ...command.data
        }

        // Add section to the page
        await serverSanityClient
            .patch(pageId)
            .setIfMissing({ sections: [] })
            .append('sections', [newSection])
            .commit()

        return NextResponse.json({
            success: true,
            data: {
                section: newSection,
                message: `Added new ${command.target} section`
            }
        })
    } catch (error) {
        console.error('Create section error:', error)
        return NextResponse.json({ error: 'Failed to create section' }, { status: 500 })
    }
}

async function handleUpdateSection(siteId: string, pageId: string, command: AICommand, _userId: string) {
    try {
        if (!command.target) {
            return NextResponse.json({ error: 'Section target required' }, { status: 400 })
        }

        // Update specific section by key
        await serverSanityClient
            .patch(pageId)
            .set({
                [`sections[_key=="${command.target}"]`]: {
                    ...command.data,
                    _key: command.target
                }
            })
            .commit()

        return NextResponse.json({
            success: true,
            data: {
                message: `Updated ${command.target} section`
            }
        })
    } catch (error) {
        console.error('Update section error:', error)
        return NextResponse.json({ error: 'Failed to update section' }, { status: 500 })
    }
}

async function handleDeleteSection(siteId: string, pageId: string, command: AICommand, _userId: string) {
    try {
        if (!command.target) {
            return NextResponse.json({ error: 'Section target required' }, { status: 400 })
        }

        // Remove section by key
        await serverSanityClient
            .patch(pageId)
            .unset([`sections[_key=="${command.target}"]`])
            .commit()

        return NextResponse.json({
            success: true,
            data: {
                message: `Deleted section`
            }
        })
    } catch (error) {
        console.error('Delete section error:', error)
        return NextResponse.json({ error: 'Failed to delete section' }, { status: 500 })
    }
}

interface ContentUpdates {
    title?: string;
    description?: string;
    sections?: unknown[];
}

async function handleUpdateContent(siteId: string, pageId: string, command: AICommand, _userId: string) {
    try {
        const updates: ContentUpdates = {}

        // Handle different content updates
        if (command.data.title) {
            updates.title = command.data.title
        }

        if (command.data.description) {
            updates.description = command.data.description
        }

        if (command.data.sections) {
            updates.sections = command.data.sections
        }

        await serverSanityClient
            .patch(pageId)
            .set(updates)
            .commit()

        return NextResponse.json({
            success: true,
            data: {
                message: 'Content updated successfully'
            }
        })
    } catch (error) {
        console.error('Update content error:', error)
        return NextResponse.json({ error: 'Failed to update content' }, { status: 500 })
    }
}

interface ThemeUpdates {
    primaryColor?: string;
    secondaryColor?: string;
    template?: string;
}

async function handleChangeTheme(siteId: string, command: AICommand, _userId: string) {
    try {
        const themeUpdates: ThemeUpdates = {}

        if (command.data.primaryColor) {
            themeUpdates.primaryColor = command.data.primaryColor
        }

        if (command.data.secondaryColor) {
            themeUpdates.secondaryColor = command.data.secondaryColor
        }

        if (command.data.template) {
            themeUpdates.template = command.data.template
        }

        await serverSanityClient
            .patch(siteId)
            .set(themeUpdates)
            .commit()

        return NextResponse.json({
            success: true,
            data: {
                message: 'Theme updated successfully'
            }
        })
    } catch (error) {
        console.error('Change theme error:', error)
        return NextResponse.json({ error: 'Failed to change theme' }, { status: 500 })
    }
} 