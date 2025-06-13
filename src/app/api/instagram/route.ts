import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const { username }: { username: string } = await req.json();

        if (!username) {
            return NextResponse.json({ message: 'Instagram username is required' }, { status: 400 });
        }

        return NextResponse.json({
            success: true,
            data: {
                username,
                followers: 0,
                posts: [],
                engagement: 0
            }
        }, { status: 200 });

    } catch (error: unknown) {
        console.error('Instagram API error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch Instagram data' },
            { status: 500 }
        );
    }
}

export async function GET() {
    return NextResponse.json({ message: 'GET method not supported for this API.' }, { status: 405 });
} 