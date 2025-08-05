import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
    try {
        const { email, option } = await request.json();

        // Validate email
        if (!email || !email.includes('@')) {
            return NextResponse.json(
                { error: 'Valid email is required' },
                { status: 400 }
            );
        }

        // Check if email already exists
        const existingEntry = await db.waitlist.findUnique({
            where: { email }
        });

        if (existingEntry) {
            return NextResponse.json(
                { message: 'Email already on waitlist', email },
                { status: 200 }
            );
        }

        // Create new waitlist entry
        const waitlistEntry = await db.waitlist.create({
            data: {
                email,
                option,
            },
        });

        // console.log('Waitlist signup successful:', { id: waitlistEntry.id, email, option });

        // You might also want to send a welcome email here
        // await sendWelcomeEmail(email, option);

        return NextResponse.json(
            { message: 'Successfully joined waitlist', email, id: waitlistEntry.id },
            { status: 201 }
        );

    } catch (error) {
        console.error('Waitlist signup error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// GET endpoint to retrieve waitlist entries (admin only)
export async function GET() {
    try {
        // In a production app, you'd want to add authentication check here
        // const session = await auth();
        // if (!session?.user?.email?.endsWith('@yourdomain.com')) {
        //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        // }

        const waitlistEntries = await db.waitlist.findMany({
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                email: true,
                option: true,
                createdAt: true,
            }
        });

        return NextResponse.json(
            {
                count: waitlistEntries.length,
                entries: waitlistEntries
            },
            { status: 200 }
        );
    } catch (error) {
        console.error('Waitlist GET error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
} 