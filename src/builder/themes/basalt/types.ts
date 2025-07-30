import React from "react";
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
export interface BasaltHeaderProps {
  title?: string;
  logo?: {
    image?: string | { alt: string; src: string };
  };
  navigation?: NavigationItem[];
  showCart?: boolean;
  showSearch?: boolean;
  showAccount?: boolean;
  isPreview?: boolean;
  className?: string;
}

// Footer types
export interface BasaltFooterProps {
  logo?: Logo;
  description?: string;
  newsletter?: {
    title?: string;
    placeholder?: string;
    buttonText?: string;
  };
  navigation?: NavigationItem[];
  support?: NavigationItem[];
  location?: string;
  copyright?: string;
  showNewsletter?: boolean;
  showNavigation?: boolean;
  showSupport?: boolean;
  isPreview?: boolean;
  className?: string;
}

// Sidebar types
export interface BasaltSidebarProps {
  categories?: Array<{
    id: string;
    label: string;
  }>;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  title?: string;
  className?: string;
}

// Product Card types
export interface BasaltProductCardProps {
  id: string;
  name: string;
  price: number;
  image: string;
  href?: string;
  isPreview?: boolean;
  className?: string;
}

// Product Grid types
export interface BasaltProductGridProps {
  products?: DisplayProduct[];
  selectedCategory?: string;
  gridCols?: number;
  isPreview?: boolean;
  className?: string;
  getProductId: (product: DisplayProduct) => string;
  getProductPrice: (product: DisplayProduct) => number;
  getProductName: (product: DisplayProduct) => string;
  getProductImage: (product: DisplayProduct) => string;
}

// Best Sellers types
export interface BestSellersProduct {
  id: string;
  name: string;
  price: string;
  image: string;
}

export interface BasaltBestSellersProps {
  products: BestSellersProduct[];
  title?: string;
  className?: string;
}

// Ecommerce Hero types
export interface BasaltEcommerceHeroProps {
  videoSrc?: string;
  imageSrc?: string;
  title?: React.ReactNode;
  description?: string;
  buttonText?: string;
  buttonHref?: string;
  onButtonClick?: () => void;
  isPreview?: boolean;
  className?: string;
}

// Main Products types
export interface BasaltProductsProps {
  products?: DisplayProduct[];
  categories?: Array<{
    id: string;
    label: string;
  }>;
  sidebar?: {
    title?: string;
    categories?: Array<{
      id: string;
      label: string;
    }>;
  };
  gridCols?: number;
  isPreview?: boolean;
  className?: string;
  siteId?: string;
  site?: { subdomain: string };
  selectedProducts?: string[];
  maxProducts?: number;
} 