"use client";
import React from "react";
import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";
import { useProducts } from "@/hooks/useProducts";

import { AueSobolProductGridProps, DisplayProduct } from "./types";

// Wrapper component props that match section.tsx expectations
interface AueSobolProductGridSectionProps extends AueSobolProductGridProps {
  isPreview?: boolean;
  siteId?: string;
  primaryColor?: string;
  secondaryColor?: string;
  products?: DisplayProduct[]; // Products passed from parent
  site?: { subdomain: string }; // Site data with subdomain
  currentProduct?: DisplayProduct; // Current product to exclude from grid (for related products)
}

// Wrapper component that handles data fetching
export function AueSobolProductGridSectionComponent({
  isPreview = false,
  siteId,
  products: passedProducts,
  site,
  currentProduct,
  ...section
}: AueSobolProductGridSectionProps) {
  const { products: rawFetchedProducts } = useProducts(
    siteId,
    section.selectedProducts,
    isPreview
  );

  // Cast fetched products to local Product type for compatibility
  const fetchedProducts = rawFetchedProducts as unknown as DisplayProduct[];

  // Use passed products if available (for published sites), otherwise use fetched products (for preview/builder)
  let products: DisplayProduct[] = passedProducts ?? fetchedProducts;

  // Filter products by selectedProducts if we have selectedProducts and passedProducts
  if (passedProducts && section.selectedProducts?.length) {
    const safeGetProductId = section.getProductId || ((product: DisplayProduct) => product.id || String(Math.random()));
    const filteredProducts = passedProducts.filter((product: DisplayProduct) =>
      section.selectedProducts!.includes(safeGetProductId(product))
    );

    // Maintain the order specified in selectedProducts
    const orderedProducts = section.selectedProducts
      .map((id) => filteredProducts.find((p: DisplayProduct) => safeGetProductId(p) === id))
      .filter(Boolean) as DisplayProduct[];

    products = orderedProducts;
  }

  // If selectedProducts is defined and empty, show no products
  if (section.selectedProducts && section.selectedProducts.length === 0) {
    products = [];
  }

  // If we're on a product page, filter out the current product from related products
  if (currentProduct && products) {
    const safeGetProductId = section.getProductId || ((product: DisplayProduct) => product.id || String(Math.random()));
    const currentId = safeGetProductId(currentProduct);
    products = products.filter((product: DisplayProduct) => {
      const prodId = safeGetProductId(product);
      return prodId !== currentId;
    });
  }

  return (
    <AueSobolProductGrid
      {...section}
      products={products}
      isPreview={isPreview}
      site={site}
      siteId={siteId}
    />
  );
}

// Editor configuration
export const AUE_SOBOL_PRODUCT_GRID_EDITOR_CONFIG: EditorField[] = [
  { type: 'text', key: 'title', label: 'Section Title', placeholder: 'SHOP' },
  { type: 'color', key: 'titleColor', label: 'Title Color', group: 'Colors', defaultValue: '#000000' },
  { type: 'checkbox', key: 'showDivider', label: 'Show Bottom Divider', group: 'Features', defaultValue: true },
  { type: 'select', key: 'gridStyle', label: 'Grid Layout', options: [
    { value: 'books', label: 'Books Layout (Variable Heights)' },
    { value: 'uniform', label: 'Uniform Grid' }
  ], group: 'Layout', defaultValue: 'books' },
  { type: 'productSelector', key: 'selectedProducts', label: 'Select Products to Display' },
];

export default function AueSobolProductGrid({
  products = [],
  selectedProducts = [],
  selectedCategory,
  title = "SHOP",
  titleColor = "#000000",
  showDivider = true,
  gridStyle = "books",
  gridCols = 3,
  isPreview = false,
  className = "",
  getProductId,
  getProductPrice,
  getProductName,
  getProductImage,
}: AueSobolProductGridProps) {

  // Default fallback functions
  const safeGetProductId = getProductId || ((product: DisplayProduct) => product.id || String(Math.random()));
  const safeGetProductName = getProductName || ((product: DisplayProduct) => (product as any).name || (product as any).title || 'Untitled Product');
  const safeGetProductPrice = getProductPrice || ((product: DisplayProduct) => (product as any).price || (product as any).priceInCents || 0);
  const safeGetProductImage = getProductImage || ((product: DisplayProduct) => {
    // Handle different image formats
    const productImage = (product as any).image;
    if (typeof productImage === 'string') {
      return productImage;
    }
    if (productImage && typeof productImage === 'object') {
      return (productImage as { src?: string }).src || '/placeholder.jpg';
    }
    if (product.images && Array.isArray(product.images) && product.images.length > 0) {
      const firstImage = product.images[0];
      if (typeof firstImage === 'string') {
        return firstImage;
      }
      if (firstImage && typeof firstImage === 'object') {
        return (firstImage as { src?: string }).src || '/placeholder.jpg';
      }
    }
    return '/placeholder.jpg';
  });

  // Handle product selection logic
  let displayProducts: DisplayProduct[] = [];
  
  // If selectedProducts is defined and has items, use only those products
  if (selectedProducts && selectedProducts.length > 0) {
    const filteredProducts = products.filter(product => 
      selectedProducts.includes(safeGetProductId(product))
    );
    
    // Maintain the order specified in selectedProducts
    displayProducts = selectedProducts
      .map(id => filteredProducts.find(p => safeGetProductId(p) === id))
      .filter(Boolean) as DisplayProduct[];
  }
  // If selectedProducts is defined but empty, show no products
  else if (selectedProducts && selectedProducts.length === 0) {
    displayProducts = [];
  }
  // Legacy behavior: filter by category and show first 3
  else {
    const filteredProducts = selectedCategory && selectedCategory !== 'all'
      ? products.filter(product => {
          const productCategory = (product as { category?: string }).category;
          return productCategory === selectedCategory;
        })
      : products;
    displayProducts = filteredProducts.slice(0, 3);
  }

  // Default aspect ratios for books layout
  const bookAspects = ['aspect-[3/4]', 'aspect-[4/3]', 'aspect-[3.5/4]'];
  const bookAlignments = ['', 'self-below', ''];

  return (
    <>
      <section className={`w-full pt-16 lg:pt-24 px-4 lg:px-8 ${className}`}>
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="flex items-center mb-16">
            <h2 
              className="text-3xl underline lg:text-4xl leading-[38px] font-black tracking-tight"
              style={{ color: titleColor }}
            >
              {title}
            </h2>
            <ChevronRight
              className="w-14 h-14 items-center text-3xl font-black"
              style={{ color: titleColor }}
              strokeWidth={2}
            />
          </div>

          {/* Products Grid */}
          <div className={
            gridStyle === 'books' 
              ? "flex flex-col md:grid md:grid-cols-2 lg:flex lg:flex-row lg:items-end gap-8 lg:gap-12 px-4 lg:px-0"
              : `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-${Math.min(gridCols, displayProducts.length)} gap-8 lg:gap-12`
          }>
            {displayProducts.map((product, index) => {
              const productId = safeGetProductId(product);
              const productName = safeGetProductName(product);
              const productPrice = safeGetProductPrice(product);
              const productImage = safeGetProductImage(product);
              
              const aspectClass = gridStyle === 'books' ? bookAspects[index % bookAspects.length] : 'aspect-[3/4]';
              const alignClass = gridStyle === 'books' ? bookAlignments[index % bookAlignments.length] : '';
              
              return (
                <div
                  key={productId}
                  className={`group cursor-pointer flex flex-col items-center ${alignClass}`}
                >
                  <div className={`${aspectClass} overflow-hidden bg-muted rounded-lg mb-4 shadow-md w-full`}>
                    {isPreview ? (
                      <Link href={`/products/${productId}`}>
                        <Image
                          src={productImage}
                          alt={productName}
                          width={400}
                          height={400}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                      </Link>
                    ) : (
                      <Image
                        src={productImage}
                        alt={productName}
                        width={400}
                        height={400}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    )}
                  </div>
                  
                  {/* Product info (optional, can be hidden for books layout) */}
                  <div className="text-center">
                    <h3 className="font-bold text-sm tracking-wide">{productName}</h3>
                    {productPrice > 0 && (
                      <p className="text-sm text-gray-600 mt-1">${productPrice}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      {showDivider && (
        <hr className="mt-8 border-t-1 border-black w-full" />
      )}
    </>
  );
}