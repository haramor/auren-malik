import type { Product as ApiProduct } from '@/lib/api';
import { SimplifiedProduct } from "@/hooks/useProducts";

// Union type for products that can come from different sources
export type DisplayProduct = ApiProduct | SimplifiedProduct;

// Common types
export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category?: string;
}

export interface NavigationItem {
  name: string;
  href: string;
}

export interface Logo {
  text?: string;
  image?: string | { alt: string; src: string };
}

// Header types
export interface AueSobolHeaderProps {
  title?: string;
  logo?: {
    image?: string | { alt: string; src: string };
  };
  navigation?: NavigationItem[];
  showCart?: boolean;
  titleColor?: string;
  isPreview?: boolean;
  className?: string;
}

// Footer types
export interface AueSobolFooterProps {
  newsletter?: {
    title?: string;
    description?: string;
    placeholder?: string;
    buttonText?: string;
  };
  showNewsletter?: boolean;
  brandName?: string;
  logo?: {
    image?: string | { alt: string; src: string };
  };
  brandColor?: string;
  showSocial?: boolean;
  social?: {
    instagram?: string;
    email?: string;
  };
  credits?: string;
  isPreview?: boolean;
  className?: string;
}

// Ecommerce Hero types
export interface AueSobolEcommerceHeroProps {
  quote?: string;
  textColor?: string;
  showDivider?: boolean;
  isPreview?: boolean;
  className?: string;
}

// Product Grid types
export interface AueSobolProductGridProps {
  products?: DisplayProduct[];
  selectedProducts?: string[];
  selectedCategory?: string;
  title?: string;
  titleColor?: string;
  showDivider?: boolean;
  gridStyle?: 'books' | 'uniform';
  gridCols?: number;
  isPreview?: boolean;
  className?: string;
  site?: { subdomain: string };
  siteId?: string;
  getProductId?: (product: DisplayProduct) => string;
  getProductPrice?: (product: DisplayProduct) => number;
  getProductName?: (product: DisplayProduct) => string;
  getProductImage?: (product: DisplayProduct) => string;
}

// Gallery Section types
export interface AueSobolGalleryProps {
  images?: Array<{
    id: string;
    src: string;
    alt: string;
  }>;
  title?: string;
  titleColor?: string;
  gridCols?: number;
  isPreview?: boolean;
  className?: string;
}