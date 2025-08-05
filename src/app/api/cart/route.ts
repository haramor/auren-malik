import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import type { SecureCartItem, CartItemWithDetails } from '@/types/cart';
import { selectVariantImage } from '@/lib/variant-image-selector';

interface ProductVariant {
  _key?: string;
  name?: string;
  dimensions?: Record<string, string>;
  price?: number;
}

// Add type for database product
interface DbProduct {
  id: string;
  title: string;
  description: string | null;
  basePrice: number;
  images: unknown;
  category: string | null;
  sku: string | null;
  available: boolean;
  hasVariants: boolean;
  variantDimensions: unknown;
  variants: unknown;
  inventory: unknown;
  siteId: string;
  site: {
    subdomain: string;
  };
}

interface FetchedProduct {
  id: string;
  title: string;
  description?: string;
  basePrice: number;
  images?: Array<{ src?: string; alt?: string; caption?: string }>;
  category?: string;
  sku?: string;
  available?: boolean;
  hasVariants?: boolean;
  variantDimensions?: Array<{
    name: string;
    options: string[];
  }>;
  variants?: ProductVariant[];
  inventory?: {
    trackQuantity: boolean;
    quantity?: number;
    variants?: Record<string, number>;
  };
  siteId: string;
  site?: {
    subdomain: string;
  };
}

// Helper function to generate variant display name from selectedOptions
const generateVariantDisplayName = (selectedOptions: Record<string, string>): string => {
  return Object.values(selectedOptions).join(' - ');
};

// Helper function to validate that all selected options exist in the product's variants
const validateSelectedOptions = (selectedOptions: Record<string, string>, product: FetchedProduct): boolean => {
  if (!product.variants || product.variants.length === 0) {
    return false;
  }

  // Check that each selected dimension value exists as a variant
  for (const [dimensionName, selectedValue] of Object.entries(selectedOptions)) {
    const hasVariantWithValue = product.variants.some(variant => 
      variant.dimensions && variant.dimensions[dimensionName] === selectedValue
    );
    if (!hasVariantWithValue) {
      return false;
    }
  }
  
  return true;
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { cartItems, siteId, subdomain }: { 
      cartItems: SecureCartItem[], 
      siteId?: string,
      subdomain?: string 
    } = body;

    // console.log('Cart API called with:', {
    //   cartItemsCount: cartItems?.length || 0,
    //   siteId,
    //   subdomain,
    //   productIds: cartItems?.map(item => item.productId) || [],
    //   cartItemsDetails: cartItems?.map(item => ({
    //     productId: item.productId,
    //     selectedOptions: item.selectedOptions,
    //     variantId: item.variantId,
    //     quantity: item.quantity
    //   })) || []
    // });

    if (!Array.isArray(cartItems) || cartItems.length === 0) {
      return NextResponse.json([]);
    }

    // Extract unique product IDs
    const productIds = [...new Set(cartItems.map(item => item.productId))];

    let products: FetchedProduct[] = [];

    if (siteId) {
      // Filter by siteId
      const dbProducts = await db.product.findMany({
        where: {
          id: { in: productIds },
          siteId: siteId
        },
        include: {
          site: {
            select: { subdomain: true }
          }
        }
      });

      products = dbProducts.map((product: DbProduct) => ({
        id: product.id,
        title: product.title,
        description: product.description || undefined,
        basePrice: product.basePrice,
        images: product.images as Array<{ src?: string; alt?: string; caption?: string }>,
        category: product.category || undefined,
        sku: product.sku || undefined,
        available: product.available,
        hasVariants: product.hasVariants,
        variantDimensions: product.variantDimensions as Array<{ name: string; options: string[] }>,
        variants: product.variants as ProductVariant[],
        inventory: product.inventory as {
          trackQuantity: boolean;
          quantity?: number;
          variants?: Record<string, number>;
        } | undefined,
        siteId: product.siteId,
        site: product.site
      }));
    } else if (subdomain) {
      // Filter by subdomain
      const dbProducts = await db.product.findMany({
        where: {
          id: { in: productIds },
          site: {
            subdomain: subdomain
          }
        },
        include: {
          site: {
            select: { subdomain: true }
          }
        }
      });

      products = dbProducts.map((product: DbProduct) => ({
        id: product.id,
        title: product.title,
        description: product.description || undefined,
        basePrice: product.basePrice,
        images: product.images as Array<{ src?: string; alt?: string; caption?: string }>,
        category: product.category || undefined,
        sku: product.sku || undefined,
        available: product.available,
        hasVariants: product.hasVariants,
        variantDimensions: product.variantDimensions as Array<{ name: string; options: string[] }>,
        variants: product.variants as ProductVariant[],
        inventory: product.inventory as {
          trackQuantity: boolean;
          quantity?: number;
          variants?: Record<string, number>;
        } | undefined,
        siteId: product.siteId,
        site: product.site
      }));
    } else {
      // No site filtering - allow all products (fallback)
      const dbProducts = await db.product.findMany({
        where: {
          id: { in: productIds }
        },
        include: {
          site: {
            select: { subdomain: true }
          }
        }
      });

      products = dbProducts.map((product: DbProduct) => ({
        id: product.id,
        title: product.title,
        description: product.description || undefined,
        basePrice: product.basePrice,
        images: product.images as Array<{ src?: string; alt?: string; caption?: string }>,
        category: product.category || undefined,
        sku: product.sku || undefined,
        available: product.available,
        hasVariants: product.hasVariants,
        variantDimensions: product.variantDimensions as Array<{ name: string; options: string[] }>,
        variants: product.variants as ProductVariant[],
        inventory: product.inventory as {
          trackQuantity: boolean;
          quantity?: number;
          variants?: Record<string, number>;
        } | undefined,
        siteId: product.siteId,
        site: product.site
      }));
    }

    // Log for debugging
    const requestedCount = productIds.length;
    const foundCount = products.length;
    // console.log(`Cart API: Requested ${requestedCount} products, found ${foundCount} valid products for site ${siteId || subdomain || 'global'}`, {
    //   requestedIds: productIds,
    //   foundIds: products.map((p) => p.id),
    // });

    if (requestedCount !== foundCount) {
      // const missingIds = productIds.filter(id => !products.find((p) => p.id === id));
      // console.log(`Missing product IDs:`, missingIds);
    }

    // Validate total cart item quantities against inventory
    const productVariantTotals: Record<string, number> = {};
    for (const cartItem of cartItems) {
      const key = cartItem.productId + '__' + (cartItem.selectedOptions ? Object.values(cartItem.selectedOptions).join('-') : '');
      productVariantTotals[key] = (productVariantTotals[key] || 0) + cartItem.quantity;
    }
    for (const cartItem of cartItems) {
      const product = products.find((p) => p.id === cartItem.productId);
      if (!product) continue;
      const inventory = product.inventory;
      if (!inventory || inventory.trackQuantity === false) continue;
      let available = 0;
      if (product.hasVariants && inventory.variants && cartItem.selectedOptions) {
        const variantKey = Object.values(cartItem.selectedOptions).join("-");
        available = inventory.variants[variantKey] ?? 0;
      } else {
        available = inventory.quantity ?? 0;
      }
      const key = cartItem.productId + '__' + (cartItem.selectedOptions ? Object.values(cartItem.selectedOptions).join('-') : '');
      if (productVariantTotals[key] > available) {
        return NextResponse.json({
          error: `Requested quantity for ${product.title} exceeds available stock (${available})`,
          productId: product.id,
        }, { status: 400 });
      }
    }

    // Map cart items to detailed cart items
    const cartItemsWithDetails: CartItemWithDetails[] = cartItems.map(cartItem => {
      const product = products.find((p) => p.id === cartItem.productId);
      
      if (!product) {
        // Product not found or doesn't belong to this site
        return null;
      }

      // Handle both new multi-variant system and legacy single variant system
      let variant = undefined;
      let effectivePrice = product.basePrice;
      let variantDisplayName = undefined;

      if (cartItem.selectedOptions && Object.keys(cartItem.selectedOptions).length > 0) {
        // New multi-variant system - validate selected options
        // console.log(`Processing selectedOptions for product ${product.id}:`, {
        //   selectedOptions: cartItem.selectedOptions,
        //   productVariants: product.variants?.map((v) => ({ 
        //     _key: v._key, 
        //     name: v.name, 
        //     dimensions: v.dimensions 
        //   }))
        // });

        const isValid = validateSelectedOptions(cartItem.selectedOptions, product);
        
        if (isValid) {
          variantDisplayName = generateVariantDisplayName(cartItem.selectedOptions);
          // For now, use base price since all variants have the same price in the simplified system
          effectivePrice = product.basePrice;
          
          // console.log(`Valid selectedOptions for ${product.id}:`, {
          //   selectedOptions: cartItem.selectedOptions,
          //   variantDisplayName,
          //   effectivePrice
          // });
        } else {
          // console.log(`Invalid selectedOptions for product ${product.id}:`, {
          //   selectedOptions: cartItem.selectedOptions,
          //   availableVariants: product.variants?.map(v => v.dimensions)
          // });
          // Invalid options, skip this cart item
          return null;
        }
      } else if (cartItem.variantId && product.variants) {
        // Legacy system - find variant by variantId
        // console.log(`Looking for legacy variant ${cartItem.variantId} in product ${product.id}:`, {
        //   productVariants: product.variants.map((v) => ({ _key: v._key, name: v.name })),
        //   searchingFor: cartItem.variantId
        // });
        
        // Try matching by _key first, then by name if _key is undefined
        variant = product.variants.find((v) => 
          v._key === cartItem.variantId || v.name === cartItem.variantId
        );
        
        // console.log(`Legacy variant lookup result for ${cartItem.variantId}:`, {
        //   found: !!variant,
        //   variant: variant ? { _key: variant._key, name: variant.name, price: variant.price } : null
        // });
        
        if (variant && variant.price) {
          effectivePrice = variant.price;
        }
      } else if (cartItem.variantId) {
        // console.log(`Product ${product.id} has no variants but cart item has variantId: ${cartItem.variantId}`);
      }

      // Select the appropriate image based on variant options
      const selectedImage = selectVariantImage(
        product.images || [],
        cartItem.selectedOptions,
      );

      return {
        productId: cartItem.productId,
        variantId: cartItem.variantId,
        selectedOptions: cartItem.selectedOptions,
        quantity: cartItem.quantity,
        timestamp: cartItem.timestamp,
        product: {
          id: product.id,
          title: product.title,
          description: product.description,
          basePrice: product.basePrice,
          images: product.images || [],
          category: product.category,
          sku: product.sku,
          available: product.available,
          hasVariants: product.hasVariants,
          variantDimensions: product.variantDimensions,
          variants: product.variants,
        },
        variant,
        effectivePrice,
        variantDisplayName,
        selectedImage,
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