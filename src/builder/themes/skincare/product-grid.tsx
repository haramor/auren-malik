"use client";

import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const SKINCARE_PRODUCT_GRID_EDITOR_CONFIG: EditorField[] = [
  // Content
  { type: 'text', key: 'title', label: 'Title', placeholder: 'Our Products' },
  { type: 'text', key: 'description', label: 'Description', multiline: true, rows: 2, placeholder: 'Discover our carefully curated collection of premium skincare essentials' },
  
  // Product Selection
  { type: 'productSelector', key: 'selectedProducts', label: 'Select Products', group: 'Products' },
  { type: 'checkbox', key: 'showFeaturedOnly', label: 'Show Featured Products Only', group: 'Products', defaultValue: false },
  
  // Layout
  { type: 'select', key: 'gridCols', label: 'Grid Columns', options: [
    { value: 1, label: '1 Column' },
    { value: 2, label: '2 Columns' },
    { value: 3, label: '3 Columns' },
    { value: 4, label: '4 Columns' }
  ], group: 'Layout' },
  { type: 'select', key: 'maxProducts', label: 'Maximum Products', options: [
    { value: 3, label: '3 Products' },
    { value: 6, label: '6 Products' },
    { value: 9, label: '9 Products' },
    { value: 12, label: '12 Products' }
  ], group: 'Layout' },
  
  // View All Button
  { type: 'checkbox', key: 'showViewAllButton', label: 'Show View All Button', group: 'View All Button', defaultValue: true },
  { type: 'text', key: 'viewAllText', label: 'View All Button Text', placeholder: 'View All Products', group: 'View All Button' },
  { type: 'linkPicker', key: 'viewAllLink', label: 'View All Button Link', group: 'View All Button' },
  
  // Visibility toggles
  { type: 'checkbox', key: 'showTitle', label: 'Show Title', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showDescription', label: 'Show Description', group: 'Visibility', defaultValue: true },
  
  // Other settings
  { type: 'text', key: 'emptyStateMessage', label: 'Empty State Message', placeholder: 'No products available yet.', group: 'Settings' },
];

import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SkincareProductGridSection } from "@/types/builder";
import { useProducts } from "@/hooks/useProducts";

interface SkincareProductGridSectionProps extends SkincareProductGridSection {
  isPreview?: boolean;
  siteId?: string;
  primaryColor?: string;
  secondaryColor?: string;
  products?: Product[]; // Products passed from parent
  site?: { subdomain: string }; // Site data with subdomain
  currentProduct?: Product; // Current product to exclude from grid (for related products)
}

// Wrapper component that handles data fetching
export function SkincareProductGridSectionComponent({
  isPreview = false,
  siteId,
  products: passedProducts,
  site,
  currentProduct,
  ...section
}: SkincareProductGridSectionProps) {
  const { products: rawFetchedProducts } = useProducts(
    siteId,
    section.selectedProducts,
    isPreview
  );

  // Cast fetched products to local Product type for compatibility
  const fetchedProducts = rawFetchedProducts as unknown as Product[];

  // Use passed products if available (for published sites), otherwise use fetched products (for preview/builder)
  let products: Product[] = passedProducts ?? fetchedProducts;

  // Filter products by selectedProducts if we have selectedProducts and passedProducts
  if (passedProducts && section.selectedProducts?.length) {
    const filteredProducts = passedProducts.filter((product: Product) =>
      section.selectedProducts!.includes((product.id ?? product.id) as string)
    );

    // Maintain the order specified in selectedProducts
    const orderedProducts = section.selectedProducts
      .map((id) => filteredProducts.find((p: Product) => (p.id ?? p.id) === id))
      .filter(Boolean) as Product[];

    products = orderedProducts as Product[];
  }

  // If selectedProducts is defined and empty, show no products
  if (section.selectedProducts && section.selectedProducts.length === 0) {
    products = [];
  }

  // Debug logging
  // console.log("🔍 SkincareProductGridSection Debug:", {
  //   passedProductsCount: passedProducts?.length,
  //   fetchedProductsCount: fetchedProducts?.length,
  //   selectedProductsCount: section.selectedProducts?.length,
  //   filteredProductsCount: products?.length,
  //   currentProduct: currentProduct?.id,
  //   isPreview,
  //   siteId,
  //   selectedProducts: section.selectedProducts,
  // });

  // If we're on a product page, filter out the current product from related products
  if (currentProduct && products) {
    // const originalCount = products.length;
    products = products.filter((product: Product) => {
      const currentId = currentProduct.id ?? currentProduct.id;
      const prodId = product.id ?? product.id;
      return prodId !== currentId;
    });
    // console.log(
    //   "🔍 Filtered skincare products:",
    //   originalCount,
    //   "->",
    //   products.length
    // );
  }

  return (
    <SkincareProductGrid
      {...section}
      products={products}
      isPreview={isPreview}
      site={site}
      siteId={siteId}
    />
  );
}

interface Product {
  id?: string;
  title?: string;
  name?: string; // Converted format
  price?: number;
  priceInCents?: number; // Converted format
  basePrice?: number; // Alternative price field
  images?: Array<{
    src: string;
    alt?: string;
    caption?: string;
  }>;
  hasVariants?: boolean;
  variants?: Array<{
    id: string;
    option: string;
    priceInCents: number;
  }>;
  category?: string;
  featured?: boolean;
  slug?:
    | {
        current: string;
      }
    | string; // Can be object or string
  description?: string; // For converted format
  shortDescription?: string; // Alternative description field
}

interface SkincareProductGridProps {
  title?: string;
  description?: string;
  products?: Product[];
  showTitle?: boolean;
  showDescription?: boolean;
  showViewAllButton?: boolean;
  viewAllLink?: string;
  viewAllText?: string;
  gridCols?: number;
  showCategory?: boolean;
  // showWishlistButton?: boolean;
  emptyStateMessage?: string;
  maxProducts?: number;
  selectedProducts?: string[];
  showFeaturedOnly?: boolean;
  site?: { subdomain: string };
  className?: string;
  isPreview?: boolean;
  siteId?: string;
  primaryColor?: string;
  secondaryColor?: string;
}

export default function SkincareProductGrid({
  title = "Our Products",
  description = "Discover our carefully curated collection of premium skincare essentials",
  products = [],
  showTitle = true,
  showDescription = true,
  showViewAllButton = true,
  viewAllLink = "/products",
  viewAllText = "View All Products",
  gridCols = 3,
  // showCategory = true,
  // showWishlistButton = true,
  emptyStateMessage = "No products available yet.",
  maxProducts = 6,
  showFeaturedOnly = false,
  site,
  className = "",
}: // isPreview = false,
// siteId,
// primaryColor,
// secondaryColor,
SkincareProductGridProps) {
  // Only filter by showFeaturedOnly and maxProducts, not selectedProducts
  let filteredProducts: Product[] = products ?? [];

  if (showFeaturedOnly) {
    filteredProducts = filteredProducts.filter(
      (product: Product) => product.featured
    );
  }

  if (maxProducts) {
    filteredProducts = filteredProducts.slice(0, maxProducts);
  }

  // const formatPrice = (price: number) => {
  //   return `$${(price / 100).toFixed(2)}`;
  // };

  const gridColsClass =
    {
      1: "grid-cols-1",
      2: "grid-cols-1 md:grid-cols-2",
      3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
      4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
      5: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5",
      6: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6",
    }[gridCols] || "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  if (filteredProducts.length === 0) {
    return (
      <section
        className={`py-20 bg-gradient-to-br from-green-50/30 via-white to-emerald-50/30 ${className}`}
      >
        <div className="max-w-6xl mx-auto px-6 lg:px-8">
          <div className="text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-green-100 to-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingCart className="w-12 h-12 text-green-500" />
            </div>
            <h3 className="text-2xl font-serif font-medium text-gray-800 mb-4">
              {emptyStateMessage}
            </h3>
            <p className="text-gray-600 font-light">
              Check back soon for our curated collection of wellness products.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className={`py-20 bg-gradient-to-br from-green-50/30 via-white to-emerald-50/30 ${className}`}
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        {(showTitle || showDescription) && (
          <div className="text-center mb-16">
            {showTitle && (
              <h2 className="text-4xl md:text-5xl font-serif font-light text-gray-800 mb-6 tracking-wide">
                {title}
              </h2>
            )}
            {showDescription && (
              <p className="text-xl text-gray-600 font-light max-w-3xl mx-auto leading-relaxed">
                {description}
              </p>
            )}
          </div>
        )}

        <div className={`grid ${gridColsClass} gap-8`}>
          {filteredProducts.map((product) => (
            <div
              key={product.id || product.id || "unknown"}
              className="group bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 border border-green-100/50"
            >
              <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-green-50 to-emerald-50">
                {product.images && product.images[0] ? (
                  <Image
                    src={product.images[0].src}
                    alt={
                      product.images[0].alt ||
                      product.title ||
                      product.name ||
                      ""
                    }
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-green-100 to-emerald-100">
                    <div className="text-green-500">
                      <ShoppingCart className="w-16 h-16" />
                    </div>
                  </div>
                )}

                {/* {showWishlistButton && (
                  <button className="absolute top-4 right-4 w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-600 hover:text-red-500 hover:bg-white transition-all duration-300 shadow-lg">
                    <Heart className="w-5 h-5" />
                  </button>
                )} */}
              </div>

              <div className="p-6">
                <div className="mb-4">
                  <h3 className="text-xl font-serif font-medium text-gray-800 mb-2 group-hover:text-green-600 transition-colors">
                    {product.title || product.name}
                  </h3>

                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-light text-gray-800">
                      {(() => {
                        // Prices are now consistently in cents
                        const price =
                          product.priceInCents || product.basePrice || 0;
                        return `$${(price / 100).toFixed(2)}`;
                      })()}
                    </span>
                  </div>
                </div>

                <Link
                  href={
                    site
                      ? `https://${site.subdomain}.auren.co/products/${
                          typeof product.slug === "string"
                            ? product.slug
                            : product.slug?.current || "untitled"
                        }`
                      : `/products/${
                          typeof product.slug === "string"
                            ? product.slug
                            : product.slug?.current || "untitled"
                        }`
                  }
                  className="block"
                >
                  <Button className="w-full bg-gradient-to-r from-green-400 to-emerald-500 text-white hover:from-green-500 hover:to-emerald-600 rounded-full py-3 font-medium shadow-lg hover:shadow-xl transition-all duration-300 border-0">
                    Add to Cart
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>

        {showViewAllButton && viewAllLink && (
          <div className="text-center mt-16">
            <Link href={viewAllLink}>
              <Button
                variant="outline"
                size="lg"
                className="border-2 border-green-300 text-green-700 hover:border-green-400 hover:text-green-800 hover:bg-green-50 rounded-full px-8 py-4 text-lg font-medium transition-all duration-300"
              >
                {viewAllText}
              </Button>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
