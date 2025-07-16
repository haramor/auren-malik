// Secure cart item - only stores IDs and quantity
export interface SecureCartItem {
  productId: string;
  variantId?: string; // Legacy field for backward compatibility
  selectedOptions?: Record<string, string>; // New multi-variant field: {Size: "Medium", Color: "Orange"}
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
    variantDimensions?: Array<{
      name: string;
      options: string[];
    }>;
    variants?: Array<{
      _key: string;
      name: string;
      dimensions?: Record<string, string>; // New multi-variant structure
      price?: number;
      sku?: string;
      available?: boolean;
    }>;
  };
  variant?: {
    _key: string;
    name: string;
    dimensions?: Record<string, string>; // New multi-variant structure
    price?: number;
    sku?: string;
    available?: boolean;
  };
  effectivePrice: number; // The actual price to use (variant price or base price)
  variantDisplayName?: string; // Human-readable display name for selected options
  selectedImage?: {
    src: string;
    alt?: string;
    caption?: string;
  }; // Variant-specific image based on selected options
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