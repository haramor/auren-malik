// Secure cart item - only stores IDs and quantity
export interface SecureCartItem {
  productId: string;
  variantId?: string;
  quantity: number;
  timestamp: string;
}

// Cart item with full product details (fetched from server)
export interface CartItemWithDetails extends SecureCartItem {
  product: {
    id: string;
    title: string;
    description?: string;
    basePrice: number;
    images: Array<{
      src: string;
      alt?: string;
      caption?: string;
    }>;
    category?: string;
    sku?: string;
    available: boolean;
    hasVariants: boolean;
    variants?: Array<{
      _key: string;
      name: string;
      price?: number;
      sku?: string;
      available?: boolean;
    }>;
  };
  variant?: {
    _key: string;
    name: string;
    price?: number;
    sku?: string;
    available?: boolean;
  };
  effectivePrice: number; // The actual price to use (variant price or base price)
}

// Legacy cart item interface for backward compatibility
export interface LegacyCartItem {
  price_data: {
    currency: string;
    product_data: {
      name: string;
      description: string;
      images?: string[];
    };
  };
  unit_amount: number;
  tax_behavior: string;
  quantity: number;
  productId: string;
  variantId?: string;
  variantName?: string;
  timestamp: string;
} 