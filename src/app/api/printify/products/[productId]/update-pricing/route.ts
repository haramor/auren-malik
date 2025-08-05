import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { cacheProduct, invalidateSiteCache, invalidateProductListCache } from '@/lib/cache';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { productId } = await params;
    const { variants, siteId } = await request.json();

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    if (!variants || !Array.isArray(variants)) {
      return NextResponse.json(
        { error: 'Variants data is required' },
        { status: 400 }
      );
    }

    if (!siteId) {
      return NextResponse.json(
        { error: 'Site ID is required' },
        { status: 400 }
      );
    }

    // Verify the product belongs to the user's site
    const existingProduct = await db.product.findFirst({
      where: {
        id: productId,
        siteId: siteId
      }
    });

    if (!existingProduct) {
      return NextResponse.json(
        { error: 'Product not found or access denied' },
        { status: 404 }
      );
    }

    // Update the product with new variant pricing
    const updatedProduct = await db.product.update({
      where: { id: productId },
      data: {
        variants: variants,
        basePrice: variants.length > 0 ? Math.min(...variants.map((v: { price: number }) => v.price)) : existingProduct.basePrice,
      }
    });

    // Cache the updated product and invalidate related caches
    await cacheProduct(updatedProduct.id, updatedProduct);
    await invalidateSiteCache(siteId);
    await invalidateProductListCache(siteId);

    console.log('Product pricing updated:', {
      productId,
      siteId,
      variantsCount: variants.length,
      newBasePrice: updatedProduct.basePrice
    });

    return NextResponse.json({
      success: true,
      product: updatedProduct
    });

  } catch (error) {
    console.error('Error updating product pricing:', error);
    return NextResponse.json(
      { error: 'Failed to update product pricing' },
      { status: 500 }
    );
  }
} 