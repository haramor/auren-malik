"use client";

import { Button } from "@/components/ui/button";
// import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
// import { Heart, ArrowRight } from "lucide-react";
// import Image from "next/image";
import Link from "next/link";
// import { formatPriceRange } from "@/lib/utils";
import ProductCard from "./product-card";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - includes properties this component actually supports and uses
export const ECOMMERCE_PRODUCT_GRID_EDITOR_CONFIG: EditorField[] = [
  // Content
  { type: 'text', key: 'title', label: 'Section Title', placeholder: 'Featured Products' },
  { type: 'text', key: 'description', label: 'Section Description', multiline: true, rows: 2, placeholder: 'Discover our hand-picked selection of premium products' },
  
  // Product selection
  { type: 'productSelector', key: 'selectedProducts', label: 'Select Products to Display' },
  { type: 'select', key: 'maxProducts', label: 'Maximum Products to Show', options: [
    { value: 4, label: '4 Products' },
    { value: 8, label: '8 Products' },
    { value: 12, label: '12 Products' },
    { value: 16, label: '16 Products' }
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
  { type: 'text', key: 'viewAllText', label: 'View All Button Text', placeholder: 'View All Products' },
  { type: 'linkPicker', key: 'viewAllLink', label: 'View All Button Link' },
  
  // Empty state
  { type: 'text', key: 'emptyStateMessage', label: 'No Products Message', placeholder: 'No products available yet.' },
  
  // Visibility toggles
  { type: 'checkbox', key: 'showTitle', label: 'Show Section Title', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showDescription', label: 'Show Section Description', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showViewAllButton', label: 'Show View All Button', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showCategory', label: 'Show Product Categories', group: 'Visibility', defaultValue: true },
  
  // Note: Uses standard white background and system colors - no color customization available
];

export interface ProductGridProps {
  title?: string;
  description?: string;
  products: Array<{
    id?: string;
    _id?: string; // Add legacy _id field
    name?: string;
    title?: string; // Sanity uses 'title' instead of 'name'
    description?: string | null;
    priceInCents?: number | null;
    price?: number; // Sanity stores price as dollars, not cents
    basePrice?: number; // Alternative price field
    sku?: string | null;
    images?: Array<{ src: string; alt?: string; caption?: string }>;
    category?: string | null;
    hasVariants?: boolean;
    slug?: { current: string } | string; // Product slug for URL
    variants?: Array<{
      id?: string;
      _key?: string; // Sanity uses _key
      option?: string;
      name?: string; // Alternative name field
      priceInCents?: number | null;
      price?: number; // Price in dollars
    }>;
  }>;
  showTitle?: boolean;
  showDescription?: boolean;
  showViewAllButton?: boolean;
  viewAllLink?: string;
  viewAllText?: string;
  gridCols?: 1 | 2 | 3 | 4 | 5 | 6;
  showCategory?: boolean;
  // showWishlistButton?: boolean;
  emptyStateMessage?: string;
  maxProducts?: number;
  className?: string;
  siteSubdomain?: string; // Site subdomain for product links
}

export default function ProductGrid({
  title = "Products",
  description,
  products = [],
  showTitle = true,
  showDescription = true,
  showViewAllButton = true,
  viewAllLink = "/products",
  viewAllText = "View all",
  gridCols = 4,
  showCategory = true,
  // showWishlistButton = true,
  emptyStateMessage = "No products available yet.",
  maxProducts,
  className = "",
  siteSubdomain,
}: ProductGridProps) {
  const displayProducts = maxProducts
    ? products.slice(0, maxProducts)
    : products;

  const getGridColsClass = () => {
    const colsMap = {
      1: "grid-cols-1",
      2: "grid-cols-1 sm:grid-cols-2",
      3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
      4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
      5: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5",
      6: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6",
    };
    return colsMap[gridCols];
  };

  return (
    <section className={`py-16 bg-white ${className}`}>
      <div className="w-full max-w-[1500px] mx-auto px-8 md:px-16 lg:px-24 xl:px-32">
        {(showTitle || showViewAllButton) && (
          <div className="flex justify-between items-center mb-8">
            <div>
              {showTitle && (
                <h2 className="text-3xl font-semibold tracking-tight">
                  {title}
                </h2>
              )}
              {showDescription && description && (
                <p className="text-muted-foreground mt-2">{description}</p>
              )}
            </div>
            {showViewAllButton && (
              <Button variant="outline" size="lg" asChild>
                <Link href={viewAllLink}>
                  {viewAllText} <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            )}
          </div>
        )}

        <div className={`grid ${getGridColsClass()} gap-6`}>
          {displayProducts.length > 0 ? (
            displayProducts.map((product) => (
              <ProductCard
                key={product.id || product._id}
                product={product}
                showCategory={showCategory}
                // showWishlistButton={showWishlistButton}
                siteSubdomain={siteSubdomain}
              />
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-lg text-muted-foreground">
                {emptyStateMessage}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
