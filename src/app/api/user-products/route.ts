import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const siteId = searchParams.get('siteId');
    const category = searchParams.get('category');
    const featured = searchParams.get('featured') === 'true';
    const available = searchParams.get('available');
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined;

    // Build where clause - ALWAYS filter by user ownership
    const whereClause: any = {
      site: {
        userId: session.user.id
      }
    };
    
    if (siteId) {
      whereClause.siteId = siteId;
    }
    if (category) {
      whereClause.category = category;
    }
    if (featured) {
      whereClause.featured = featured;
    }
    if (available !== null) {
      whereClause.available = available === 'true';
    }

    // Fetch products from database
    const dbProducts = await db.product.findMany({
      where: whereClause,
      include: {
        site: {
          select: { subdomain: true, title: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: limit
    });

    return NextResponse.json(dbProducts);

  } catch (error) {
    console.error('GET /api/user-products error:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');

    if (!productId) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    // Verify the product belongs to the user
    const product = await db.product.findFirst({
      where: {
        id: productId,
        site: {
          userId: session.user.id
        }
      }
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found or access denied' }, { status: 404 });
    }

    // Delete the product
    await db.product.delete({
      where: {
        id: productId
      }
    });

    return NextResponse.json({ message: 'Product deleted successfully' });

  } catch (error) {
    console.error('DELETE /api/user-products error:', error);
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
