import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const { username } = await req.json();

        if (!username) {
            return NextResponse.json({ message: 'Instagram username is required' }, { status: 400 });
        }

        // TODO: Implement Meta Graph API integration
        // This is a placeholder response
        return NextResponse.json({
            success: true,
            data: {
                username,
                followers: 0,
                posts: [],
                engagement: 0
            }
        }, { status: 200 });

    } catch (error: any) {
        console.error("Instagram API error:", error);
        return NextResponse.json(
            { message: "Error communicating with Instagram API", error: error.message || "Unknown error" },
            { status: 500 }
        );
    }
}

export async function GET() {
    return NextResponse.json({ message: 'GET method not supported for this API.' }, { status: 405 });
} 