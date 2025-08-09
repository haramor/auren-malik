import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { 
    cacheProduct,
    invalidateSiteCache,
    invalidateProductListCache
} from '@/lib/cache';

const PRINTIFY_API_BASE = 'https://api.printify.com/v1';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const apiKey = process.env.PRINTIFY_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Printify API key not configured' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { shopId, productData, siteId } = body;

    if (!shopId) {
      return NextResponse.json(
        { error: 'Shop ID is required' },
        { status: 400 }
      );
    }

    if (!productData) {
      return NextResponse.json(
        { error: 'Product data is required' },
        { status: 400 }
      );
    }

    if (!siteId) {
      return NextResponse.json(
        { error: 'Site ID is required' },
        { status: 400 }
      );
    }

    // Verify site ownership
    const site = await db.site.findFirst({
      where: { 
        id: siteId,
        userId: session.user.id
      }
    });

    if (!site) {
      return NextResponse.json({ error: 'Site not found or access denied' }, { status: 404 });
    }

    // Create product in Printify
    const printifyResponse = await fetch(`${PRINTIFY_API_BASE}/shops/${shopId}/products.json`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'Printify-Test-App/1.0'
      },
      body: JSON.stringify(productData)
    });

    if (!printifyResponse.ok) {
      const errorText = await printifyResponse.text();
      console.error('Printify API error:', printifyResponse.status, errorText);
      return NextResponse.json(
        { error: `Printify API error: ${printifyResponse.status}`, details: errorText },
        { status: printifyResponse.status }
      );
    }

    const printifyData = await printifyResponse.json();

    // Extract images from the uploaded images
    interface PrintifyImage {
      preview_url?: string;
      url?: string;
    }

    const rawUploadImages = productData.print_areas?.[0]?.placeholders?.[0]?.images?.map((img: PrintifyImage) => ({
      src: img.preview_url || img.url || '',
      alt: productData.title || '',
      caption: ''
    })) || [];

    // Fetch mockup images from Printify after product creation
    let mockupImages: Array<{ src: string; alt: string; caption: string }> = [];
    
    try {
      // Wait a moment for Printify to generate mockups
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockupResponse = await fetch(`${PRINTIFY_API_BASE}/shops/${shopId}/products/${printifyData.id}.json`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'User-Agent': 'Printify-Test-App/1.0'
        }
      });

      if (mockupResponse.ok) {
        const productDetails = await mockupResponse.json();
        
        // Extract mockup images from the response
        if (productDetails.images && Array.isArray(productDetails.images)) {
          mockupImages = productDetails.images.map((img: any) => ({
            src: img.src || '',
            alt: productData.title || '',
            caption: `Mockup - ${img.position || 'Product'}`
          }));
        }
        
        // Also check for mockups field if images is empty
        if (mockupImages.length === 0 && productDetails.mockups && Array.isArray(productDetails.mockups)) {
          mockupImages = productDetails.mockups.map((img: any) => ({
            src: img.src || '',
            alt: productData.title || '',
            caption: `Mockup - ${img.position || 'Product'}`
          }));
        }
        
        console.log('Fetched mockup images:', mockupImages.length);
      } else {
        console.warn('Failed to fetch mockup images from Printify');
      }
    } catch (error) {
      console.error('Error fetching mockup images:', error);
      // Continue without mockup images if there's an error
    }

    // Helper: proxy remote URLs and drop empties
    const toProxied = (url: string) => {
      if (!url || typeof url !== 'string') return '';
      if (url.startsWith('http')) {
        return `/api/proxy-image?url=${encodeURIComponent(url)}`;
      }
      return url;
    };

    const imageUrls = rawUploadImages
      .map((i: { src: string; alt: string; caption: string }) => ({
        ...i,
        src: toProxied(i.src),
      }))
      .filter((i: { src: string }) => i.src && i.src.trim().length > 0);

    const mockupClean = mockupImages
      .map((i: { src: string; alt: string; caption: string }) => ({
        ...i,
        src: toProxied(i.src),
      }))
      .filter((i: { src: string }) => i.src && i.src.trim().length > 0);

    // Combine uploaded images and mockup images (cleaned)
    const allImages = [...imageUrls, ...mockupClean];

    // Extract variants from the product data (prices already include floor pricing from frontend)
    const variants = productData.variants?.map((variant: {
      id?: number;
      title?: string;
      name?: string;
      price?: number;
      cost?: number;
      base_price?: number;
      sku?: string;
      is_enabled?: boolean;
      inventory_quantity?: number;
    }) => ({
      id: variant.id?.toString() || Math.random().toString(36).substr(2, 9),
      name: variant.title || variant.name || 'Unknown Variant',
      dimensions: {
        size: variant.title?.split(' / ')[1] || variant.title || '',
        color: variant.title?.split(' / ')[0] || variant.title || ''
      },
      price: variant.price || variant.cost || variant.base_price || 2000,
      sku: variant.sku || '',
      available: variant.is_enabled !== false,
      inventory: {
        quantity: variant.inventory_quantity || 0
      }
    })) || [];

    // Log pricing information for debugging
    console.log('Product variants with pricing:', variants.map((v: { name: string; price: number }) => ({
      name: v.name,
      price: v.price,
      priceInDollars: (v.price / 100).toFixed(2)
    })));

    // Generate slug from title with timestamp to ensure uniqueness
    const timestamp = Date.now();
    const baseSlug = productData.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "");
    
    let slug = `${baseSlug}-${timestamp}`;

    // Check if product with same slug already exists for this site (shouldn't happen with timestamp)
    const existingProduct = await db.product.findFirst({
      where: { 
        siteId: siteId,
        slug: slug
      }
    });

    if (existingProduct) {
      // If by some chance the slug exists, append a random string
      const randomSuffix = Math.random().toString(36).substring(2, 8);
      slug = `${baseSlug}-${timestamp}-${randomSuffix}`;
    }

    // Create product in database
    const dbProduct = await db.product.create({
      data: {
        siteId: siteId,
        title: productData.title,
        slug: slug,
        shortDescription: productData.description?.substring(0, 100) || '',
        description: productData.description || '',
        basePrice: variants.length > 0 ? Math.min(...variants.map((v: { price: number }) => v.price)) : 2000,
        images: allImages, // Save both uploaded images and mockup images
        category: 'apparel', // Default category for Printify products
        sku: productData.sku || '',
        available: true,
        inventory: {
          trackQuantity: false,
          quantity: 0
        },
        hasVariants: variants.length > 1,
        variantDimensions: variants.length > 1 ? [
          { name: 'Color', options: [...new Set(variants.map((v: { dimensions: { color: string } }) => v.dimensions.color))] },
          { name: 'Size', options: [...new Set(variants.map((v: { dimensions: { size: string } }) => v.dimensions.size))] }
        ] as any : [], // eslint-disable-line @typescript-eslint/no-explicit-any
        variants: variants,
        specifications: [],
        featured: false,
        tags: [],
        seoTitle: productData.title,
        seoDescription: productData.description?.substring(0, 160) || '',
      }
    });

    // Cache the new product and invalidate product list cache
    await cacheProduct(dbProduct.id, dbProduct);
    await invalidateSiteCache(siteId);
    await invalidateProductListCache(siteId);

    return NextResponse.json({
      printifyProduct: printifyData,
      databaseProduct: dbProduct
    });

  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    );
  }
} 