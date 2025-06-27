import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
    try {
        const count = await db.waitlist.count();

        return NextResponse.json(
            { count },
            {
                status: 200,
                headers: {
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'Pragma': 'no-cache',
                    'Expires': '0'
                }
            }
        );
    } catch (error) {
        console.error('Waitlist count error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch waitlist count', count: 0 },
            { status: 500 }
        );
    }
} 