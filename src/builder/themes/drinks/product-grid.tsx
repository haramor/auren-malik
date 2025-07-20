"use client";

import React from 'react';
import { DrinksProductGridSection } from '@/types/builder';
import { Button } from '@/components/ui/button';
import { ShoppingCart, Star } from 'lucide-react';
import { useSecureCart } from "@/hooks/useSecureCart";
import { useProducts, SimplifiedProduct } from "@/hooks/useProducts";
import Image from 'next/image';
import type { Product } from '@/lib/api';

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
  showCategory = false,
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
      <section className="py-16 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="container mx-auto px-6 text-center">
          <p className="text-gray-600 text-lg">{emptyStateMessage}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="container mx-auto px-6">
        {/* Header */}
        {(showTitle || showDescription) && (
          <div className="text-center mb-12">
            {showTitle && title && (
              <h2 className="text-4xl lg:text-5xl font-black text-blue-900 mb-4 tracking-tight uppercase">
                {title}
              </h2>
            )}
            {showDescription && description && (
              <p className="text-lg text-blue-700 max-w-2xl mx-auto">
                {description}
              </p>
            )}
          </div>
        )}

        {/* Product Grid */}
        <div className={`grid ${gridColsClass} gap-8 mb-12`}>
          {displayProducts.map((product) => (
            <div 
              key={product.id} 
              className="group bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-blue-100"
            >
              {/* Product Image */}
              <div className="relative mb-6 overflow-hidden rounded-xl bg-gradient-to-br from-blue-100 to-purple-100">
                <Image
                  src={product.images?.[0]?.src || '/api/placeholder/300/400'}
                  alt={getProductName(product) || 'Product'}
                  width={300}
                  height={256}
                  className="w-full h-64 object-contain group-hover:scale-110 transition-transform duration-500"
                  unoptimized={(product.images?.[0]?.src || '/api/placeholder/300/400').includes('api/placeholder')}
                />
                
                {/* Floating effects */}
                <div className="absolute top-4 left-4 w-8 h-8 bg-yellow-400/30 rounded-full blur-sm"></div>
                <div className="absolute bottom-4 right-4 w-6 h-6 bg-pink-400/30 rounded-full blur-sm"></div>
              </div>

              {/* Product Info */}
              <div className="space-y-3">
                {showCategory && "category" in product && product.category && (
                  <span className="inline-block bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                    {product.category}
                  </span>
                )}
                
                <h3 className="text-xl font-bold text-blue-900 group-hover:text-purple-700 transition-colors">
                  {getProductName(product)}
                </h3>
                
                {"description" in product && product.description && (
                  <p className="text-blue-600 text-sm line-clamp-2">
                    {product.description}
                  </p>
                )}

                {(() => {
                  if ("rating" in product && product.rating && typeof product.rating === 'number') {
                    const rating = product.rating as number;
                    return (
                      <div className="flex items-center space-x-1">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`h-4 w-4 ${i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                          />
                        ))}
                        <span className="text-sm text-blue-600 ml-2">({rating})</span>
                      </div>
                    );
                  }
                  return null;
                })()}

                {/* Price and Actions */}
                <div className="flex items-center justify-between pt-4">
                  <div className="text-2xl font-black text-blue-900">
                    ${getProductPrice(product).toFixed(2)}
                  </div>
                  
                  <Button
                    onClick={() => handleAddToCart(product)}
                    className="bg-yellow-400 hover:bg-yellow-300 text-blue-900 font-bold px-6 py-2 rounded-xl transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl"
                    disabled={isPreview}
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    ADD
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
              className="bg-yellow-400 hover:bg-yellow-300 text-blue-900 font-bold px-8 py-4 text-lg uppercase tracking-wider rounded-xl"
            >
              <a href={viewAllLink}>{viewAllText}</a>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}