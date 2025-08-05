"use client";

import React from 'react';
import { DrinksProductGridSection } from '@/types/builder';
import { Button } from '@/components/ui/button';
import { useSecureCart } from "@/hooks/useSecureCart";
import { useProducts, SimplifiedProduct } from "@/hooks/useProducts";
import Image from 'next/image';
import type { Product } from '@/lib/api';
import { EditorField } from '@/builder/components/unified-editors/UnifiedSectionEditor';

// Editor configuration - includes properties this component actually supports and uses
export const DRINKS_PRODUCT_GRID_EDITOR_CONFIG: EditorField[] = [
  // Content
  { type: 'text', key: 'title', label: 'Section Title', placeholder: 'OUR FLAVORS' },
  { type: 'text', key: 'description', label: 'Section Description', multiline: true, rows: 2, placeholder: 'Discover our premium collection of refreshing vodka sodas' },
  
  // Product selection
  { type: 'productSelector', key: 'selectedProducts', label: 'Select Products to Display' },
  { type: 'select', key: 'maxProducts', label: 'Maximum Products to Show', options: [
    { value: 3, label: '3 Products' },
    { value: 6, label: '6 Products' },
    { value: 9, label: '9 Products' },
    { value: 12, label: '12 Products' }
  ]},
  
  // Layout
  { type: 'select', key: 'gridCols', label: 'Grid Columns', options: [
    { value: 1, label: '1 Column' },
    { value: 2, label: '2 Columns' },
    { value: 3, label: '3 Columns' },
    { value: 4, label: '4 Columns' },
    { value: 5, label: '5 Columns' },
    { value: 6, label: '6 Columns' }
  ]},
  
  // View All Button
  { type: 'text', key: 'viewAllText', label: 'View All Button Text', placeholder: 'VIEW ALL FLAVORS' },
  { type: 'linkPicker', key: 'viewAllLink', label: 'View All Button Link' },
  
  // Empty state
  { type: 'text', key: 'emptyStateMessage', label: 'No Products Message', placeholder: 'No flavors available' },
  
  // Visibility toggles
  { type: 'checkbox', key: 'showTitle', label: 'Show Section Title', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showDescription', label: 'Show Section Description', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showViewAllButton', label: 'Show View All Button', group: 'Visibility', defaultValue: true },
  
  // Note: Colors are hardcoded (#e3ecf1 background, #003865 titles, #15803d buttons) - no color customization available
];

// Union type for products that can come from different sources
type DisplayProduct = Product | SimplifiedProduct;

interface DrinksProductGridProps extends DrinksProductGridSection {
  products?: DisplayProduct[];
  isPreview?: boolean;
  siteId?: string;
  site?: { subdomain: string };
}

// Helper function to get product ID consistently
const getProductId = (product: DisplayProduct): string => {
  if ("id" in product && product.id) {
    return product.id;
  }
  return "";
};

// Helper function to get product price consistently
const getProductPrice = (product: DisplayProduct): number => {
  if ("priceInCents" in product && product.priceInCents) {
    return product.priceInCents / 100;
  }
  if ("basePrice" in product && product.basePrice) {
    return product.basePrice / 100;
  }
  return 0;
};

// Helper function to get product name consistently
const getProductName = (product: DisplayProduct): string => {
  if ("name" in product && product.name) {
    return product.name;
  }
  if ("title" in product && product.title) {
    return product.title;
  }
  return "";
};

// Wrapper component that handles data fetching
export function DrinksProductGridSectionComponent({
  isPreview = false,
  siteId,
  products: passedProducts,
  site,
  ...section
}: DrinksProductGridProps) {
  const { products: rawFetchedProducts } = useProducts(
    siteId,
    section.selectedProducts,
    isPreview
  );

  // Use fetched products directly since they're already SimplifiedProduct format
  const fetchedProducts: DisplayProduct[] = rawFetchedProducts || [];

  // Use passed products in preview mode, fetched products otherwise
  const products = isPreview ? passedProducts || [] : fetchedProducts;

  return (
    <DrinksProductGrid
      {...section}
      products={products}
      isPreview={isPreview}
      siteId={siteId}
      site={site}
    />
  );
}

export default function DrinksProductGrid({
  title = "OUR FLAVORS",
  description = "Discover our premium collection of refreshing vodka sodas",
  showTitle = true,
  showDescription = true,
  showViewAllButton = true,
  viewAllLink = "/shop",
  viewAllText = "VIEW ALL FLAVORS",
  gridCols = 3,
  showCategory = false, // eslint-disable-line @typescript-eslint/no-unused-vars
  emptyStateMessage = "No flavors available",
  maxProducts = 6,
  selectedProducts = [],
  products = [],
  isPreview = false,
}: DrinksProductGridProps) {
  const { addToCart } = useSecureCart();

  // Filter products based on selection
  const displayProducts = React.useMemo(() => {
    if (!products || products.length === 0) {
      return [];
    }
    
    let filtered = products;
    
    // If specific products are selected, filter by those
    if (selectedProducts && selectedProducts.length > 0) {
      filtered = products.filter(product => {
        const productId = getProductId(product);
        return selectedProducts.includes(productId);
      });
    }
    
    return filtered.slice(0, maxProducts);
  }, [products, selectedProducts, maxProducts]);

  const gridColsClass = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
    5: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5',
    6: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6',
  }[gridCols] || 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  const handleAddToCart = (product: DisplayProduct) => {
    if (!isPreview) {
      addToCart(getProductId(product), undefined, undefined, 1);
    }
  };

  if (displayProducts.length === 0) {
    return (
      <section className="py-20" style={{ backgroundColor: '#e3ecf1' }}>
        <div className="container mx-auto px-6 text-center">
          <p className="text-gray-600 text-lg">{emptyStateMessage}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20" style={{ backgroundColor: '#e3ecf1' }}>
      <div className="container mx-auto px-6">
        {/* Header */}
        {(showTitle || showDescription) && (
          <div className="text-center mb-12">
            {showTitle && title && (
              <h2 className="text-3xl lg:text-4xl font-bold mb-4 tracking-normal uppercase" style={{ color: '#003865' }}>
                {title}
              </h2>
            )}
            {showDescription && description && (
              <p className="text-base text-gray-600 max-w-2xl mx-auto">
                {description}
              </p>
            )}
          </div>
        )}

        {/* Product Grid */}
        <div className={`grid ${gridColsClass} gap-6 mb-12`}>
          {displayProducts.map((product) => (
            <div 
              key={product.id} 
              className="group bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 flex flex-col max-w-xs mx-auto"
            >
              {/* Product Image */}
              <div className="relative mb-4 overflow-hidden rounded-xl bg-gray-50" style={{ aspectRatio: '1/1' }}>
                <Image
                  src={product.images?.[0]?.src || '/api/placeholder/300/400'}
                  alt={getProductName(product) || 'Product'}
                  width={300}
                  height={300}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  unoptimized={(product.images?.[0]?.src || '/api/placeholder/300/400').includes('api/placeholder')}
                />
              </div>

              {/* Product Info - Centered */}
              <div className="flex flex-col items-center text-center space-y-3 flex-1 pb-4">
                <h3 className="text-base font-medium text-black leading-tight" style={{ fontFamily: 'Georgia, serif' }}>
                  {getProductName(product)}
                </h3>
                
                <div className="text-lg font-semibold text-black" style={{ fontFamily: 'Georgia, serif' }}>
                  ${getProductPrice(product).toFixed(2)}
                </div>
                
                {/* Add to Cart Button */}
                <div className="pt-2">
                  <Button
                    onClick={() => handleAddToCart(product)}
                    className="font-medium px-12 py-5 rounded-lg transition-all duration-200 text-white hover:bg-opacity-90 text-base"
                    style={{ backgroundColor: '#15803d', fontFamily: 'Georgia, serif' }}
                    disabled={isPreview}
                  >
                    Add to cart
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* View All Button */}
        {showViewAllButton && viewAllLink && (
          <div className="text-center">
            <Button 
              asChild
              size="lg"
              className="text-white hover:bg-opacity-90 font-semibold px-8 py-3 text-base uppercase tracking-wide rounded-md transition-colors"
              style={{ backgroundColor: '#003865' }}
            >
              <a href={viewAllLink}>{viewAllText}</a>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}