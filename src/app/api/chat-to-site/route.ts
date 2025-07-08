import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { generateSiteFromConversation, createSiteWithProduct, SiteStructure } from '@/lib/site-generator';



export async function POST(request: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const {
            conversationHistory,
            productImageJson,
            productImageUrl,
            triggerPoint
        }: {
            conversationHistory: Array<{ role: string; content: string }>;
            productImageJson?: any;
            productImageUrl?: string;
            triggerPoint: 'storefront-preview' | 'final-launch' | 'manual';
        } = await request.json();

        if (!conversationHistory || conversationHistory.length === 0) {
            return NextResponse.json({
                error: 'Conversation history is required for site generation.'
            }, { status: 400 });
        }

        console.log('Generating site from conversation...');
        console.log('Trigger point:', triggerPoint);
        console.log('Has product image:', !!productImageUrl);
        console.log('Conversation history length:', conversationHistory.length);
        console.log('Sample conversation entries:', conversationHistory.slice(0, 3));

        // Generate site structure from conversation
        const siteStructure = await generateSiteFromConversation(
            conversationHistory,
            productImageJson,
            productImageUrl
        );

        // Cast through unknown to bypass structural mismatch warnings
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        const typedSiteStructure = siteStructure as unknown as SiteStructure;

        const { site, product } = await createSiteWithProduct(
            session.user.id,
            typedSiteStructure,
            productImageUrl
        );

        return NextResponse.json({
            success: true,
            site: {
                _id: site._id,
                title: site.title,
                subdomain: site.subdomain,
                url: `https://${site.subdomain}.tryelevyn.com`,
                builderUrl: `/dashboard/sites/${site._id}/builder`,
                dashboardUrl: `/dashboard/sites/${site._id}`
            },
            product: {
                _id: product._id,
                title: product.title,
                price: product.price,
                url: `https://${site.subdomain}.tryelevyn.com/products/${(product as any).slug?.current ?? ''}`
            },
            siteStructure,
            message: `Your ${site.title} website has been created! You can view it at ${site.subdomain}.tryelevyn.com`
        });

    } catch (error: unknown) {
        console.error('Site generation error:', error);
        return NextResponse.json(
            {
                error: 'Failed to generate site from conversation',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}

export async function GET() {
    return NextResponse.json({ message: "Chat to Site API is running!" });
} 