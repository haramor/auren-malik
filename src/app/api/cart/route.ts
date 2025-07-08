import { NextRequest, NextResponse } from 'next/server';
import { serverSanityClient } from '@/lib/sanity';
import type { SecureCartItem, CartItemWithDetails } from '@/types/cart';

interface ProductVariant {
  _key?: string;
  name?: string;
  price?: number;
}

interface FetchedProduct {
  _id: string;
  title: string;
  description?: string;
  basePrice: number;
  images?: Array<{ src?: string; alt?: string; caption?: string }>;
  category?: string;
  sku?: string;
  available?: boolean;
  hasVariants?: boolean;
  variants?: ProductVariant[];
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { cartItems, siteId, subdomain }: { 
      cartItems: SecureCartItem[], 
      siteId?: string,
      subdomain?: string 
    } = body;

    console.log('Cart API called with:', {
      cartItemsCount: cartItems?.length || 0,
      siteId,
      subdomain,
      productIds: cartItems?.map(item => item.productId) || []
    });

    if (!Array.isArray(cartItems) || cartItems.length === 0) {
      return NextResponse.json([]);
    }

    // Extract unique product IDs
    const productIds = [...new Set(cartItems.map(item => item.productId))];

    let query: string;
    const params: Record<string, unknown> = { productIds };

    if (siteId) {
      // Filter by siteId reference
      query = `*[_type == "product" && _id in $productIds && references($siteId)] {
        _id,
        title,
        description,
        basePrice,
        "images": images[]{
          src,
          alt,
          caption
        },
        category,
        sku,
        available,
        hasVariants,
        variants,
        variantName,
        "siteId": siteId._ref,
        _createdAt,
        _updatedAt
      }`;
      params.siteId = siteId;
    } else if (subdomain) {
      // Filter by subdomain
      query = `*[_type == "product" && _id in $productIds && siteId->subdomain == $subdomain] {
        _id,
        title,
        description,
        basePrice,
        "images": images[]{
          src,
          alt,
          caption
        },
        category,
        sku,
        available,
        hasVariants,
        variants,
        variantName,
        "siteId": siteId._ref,
        "subdomain": siteId->subdomain,
        _createdAt,
        _updatedAt
      }`;
      params.subdomain = subdomain;
    } else {
      // No site filtering - allow all products (fallback)
      query = `*[_type == "product" && _id in $productIds] {
        _id,
        title,
        description,
        basePrice,
        "images": images[]{
          src,
          alt,
          caption
        },
        category,
        sku,
        available,
        hasVariants,
        variants,
        variantName,
        _createdAt,
        _updatedAt
      }`;
    }

    const products: FetchedProduct[] = await serverSanityClient.fetch(query, params);

    // Log for debugging
    const requestedCount = productIds.length;
    const foundCount = products.length;
    console.log(`Cart API: Requested ${requestedCount} products, found ${foundCount} valid products for site ${siteId || subdomain || 'global'}`, {
      requestedIds: productIds,
      foundIds: products.map((p) => p._id),
      query,
      params
    });

    if (requestedCount !== foundCount) {
      const missingIds = productIds.filter(id => !products.find((p) => p._id === id));
      console.log(`Missing product IDs:`, missingIds);
    }

    // Map cart items to detailed cart items
    const cartItemsWithDetails: CartItemWithDetails[] = cartItems.map(cartItem => {
      const product = products.find((p) => p._id === cartItem.productId);
      
      if (!product) {
        // Product not found or doesn't belong to this site
        return null;
      }

      // Find the specific variant if variantId is provided
      let variant = undefined;
      let effectivePrice = product.basePrice;

      if (cartItem.variantId && product.variants) {
        console.log(`Looking for variant ${cartItem.variantId} in product ${product._id}:`, {
          productVariants: product.variants.map((v) => ({ _key: v._key, name: v.name })),
          searchingFor: cartItem.variantId
        });
        
        // Try matching by _key first, then by name if _key is undefined
        variant = product.variants.find((v) => 
          v._key === cartItem.variantId || v.name === cartItem.variantId
        );
        
        console.log(`Variant lookup result for ${cartItem.variantId}:`, {
          found: !!variant,
          variant: variant ? { _key: variant._key, name: variant.name, price: variant.price } : null
        });
        
        if (variant && variant.price) {
          effectivePrice = variant.price;
        }
      } else if (cartItem.variantId) {
        console.log(`Product ${product._id} has no variants but cart item has variantId: ${cartItem.variantId}`);
      }

      return {
        productId: cartItem.productId,
        variantId: cartItem.variantId,
        quantity: cartItem.quantity,
        timestamp: cartItem.timestamp,
        product: {
          id: product._id,
          title: product.title,
          description: product.description,
          basePrice: product.basePrice,
          images: product.images || [],
          category: product.category,
          sku: product.sku,
          available: product.available,
          hasVariants: product.hasVariants,
          variants: product.variants,
        },
        variant,
        effectivePrice,
      };
    }).filter(Boolean) as CartItemWithDetails[];

    return NextResponse.json(cartItemsWithDetails);

  } catch (error) {
    console.error('POST /api/cart error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cart details' },
      { status: 500 }
    );
  }
} 