"use client";

import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { FitnessProductGridSection } from "@/types/builder";
import { useProducts } from "@/hooks/useProducts";
import type { Product } from "@/lib/api";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const FITNESS_PRODUCT_GRID_EDITOR_CONFIG: EditorField[] = [
  // Content
  { type: 'text', key: 'title', label: 'Title', placeholder: 'Featured Fitness Gear' },
  { type: 'text', key: 'description', label: 'Description', multiline: true, rows: 2, placeholder: 'Top picks for your workout journey.' },
  { type: 'productSelector', key: 'selectedProducts', label: 'Select Products for Grid' },
  
  // Grid settings
  { type: 'select', key: 'gridCols', label: 'Grid Columns', options: [
    { value: 1, label: '1 Column' },
    { value: 2, label: '2 Columns' },
    { value: 3, label: '3 Columns' },
    { value: 4, label: '4 Columns' },
    { value: 5, label: '5 Columns' },
    { value: 6, label: '6 Columns' }
  ], group: 'Layout', defaultValue: 4 },
  { type: 'select', key: 'maxProducts', label: 'Max Products', options: [
    { value: 4, label: '4 Products' },
    { value: 8, label: '8 Products' },
    { value: 12, label: '12 Products' },
    { value: 16, label: '16 Products' }
  ], group: 'Layout', defaultValue: 8 },
  
  // View All Button
  { type: 'text', key: 'viewAllText', label: 'View All Button Text', placeholder: 'VIEW ALL', group: 'View All Button' },
  { type: 'linkPicker', key: 'viewAllLink', label: 'View All Link', group: 'View All Button' },
  
  // Colors - only primaryColor works for button styling, background uses hardcoded gradient
  { type: 'color', key: 'primaryColor', label: 'Button Color', group: 'Colors' },
  
  // Product Display Options
  { type: 'checkbox', key: 'showCategory', label: 'Show Product Categories', group: 'Product Display', defaultValue: true },
  { type: 'checkbox', key: 'showFeaturedOnly', label: 'Show Featured Products Only', group: 'Product Display' },
  
  // Visibility toggles
  { type: 'checkbox', key: 'showTitle', label: 'Show Title', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showDescription', label: 'Show Description', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showViewAllButton', label: 'Show View All Button', group: 'Visibility', defaultValue: true },
  
  // Empty State
  { type: 'text', key: 'emptyStateMessage', label: 'Empty State Message', placeholder: 'No products available yet.', group: 'Empty State' },
];

// Local extension of Product to include converted-field aliases used in the grid code
type DisplayProduct = Product & {
  id?: string; // alias of id after conversion
  name?: string; // alias of title after conversion
  priceInCents?: number; // ensured cents pricing
};

interface FitnessProductGridSectionProps extends FitnessProductGridSection {
  isPreview?: boolean;
  siteId?: string;
  primaryColor?: string;
  secondaryColor?: string;
  products?: DisplayProduct[]; // Products passed from parent
  site?: { subdomain: string }; // Site data with subdomain
  currentProduct?: DisplayProduct; // Current product to exclude from grid (for related products)
}

// Wrapper component that handles data fetching
export function FitnessProductGridSectionComponent({
  isPreview = false,
  siteId,
  products: passedProducts,
  site,
  currentProduct,
  ...section
}: FitnessProductGridSectionProps) {
  const { products: rawFetchedProducts } = useProducts(
    siteId,
    section.selectedProducts,
    isPreview
  );

  const fetchedProducts = rawFetchedProducts as unknown as DisplayProduct[];

  // Use passed products if available (for published sites), otherwise use fetched products (for preview/builder)
  let products: DisplayProduct[] = passedProducts ?? fetchedProducts;

  // Filter products by selectedProducts if we have selectedProducts and passedProducts
  if (passedProducts && section.selectedProducts?.length) {
    const filteredProducts = passedProducts.filter((product: DisplayProduct) =>
      section.selectedProducts!.includes((product.id ?? product.id) as string)
    );

    // Maintain the order specified in selectedProducts
    const orderedProducts = section.selectedProducts
      .map((id) =>
        filteredProducts.find((p: DisplayProduct) => (p.id ?? p.id) === id)
      )
      .filter(Boolean) as DisplayProduct[];

    products = orderedProducts as DisplayProduct[];
  }

  // If selectedProducts is defined and empty, show no products
  if (section.selectedProducts && section.selectedProducts.length === 0) {
    products = [];
  }

  // Debug logging
  // console.log("🔍 FitnessProductGridSection Debug:", {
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
    products = products.filter((product: DisplayProduct) => {
      const currentId = currentProduct.id ?? currentProduct.id;
      const prodId = product.id ?? product.id;
      return prodId !== currentId;
    });
    // console.log(
    //   "🔍 Filtered fitness products:",
    //   originalCount,
    //   "->",
    //   products.length
    // );
  }

  return (
    <FitnessProductGrid
      {...section}
      products={products}
      isPreview={isPreview}
      site={site}
      siteId={siteId}
    />
  );
}

interface FitnessProductGridProps {
  title?: string;
  description?: string;
  products?: DisplayProduct[];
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

export default function FitnessProductGrid({
  title = "Featured Fitness Gear",
  description = "Top picks for your workout journey.",
  products = [],
  showTitle = true,
  showDescription = true,
  showViewAllButton = true,
  viewAllLink = "/products",
  viewAllText = "VIEW ALL",
  gridCols = 4,
  showCategory = true,
  // showWishlistButton = true,
  emptyStateMessage = "No products available yet.",
  maxProducts = 8,
  showFeaturedOnly = false,
  site,
  className = "",
  // isPreview = false,
  // siteId,
  primaryColor,
}: // secondaryColor,
FitnessProductGridProps) {
  // Only filter by showFeaturedOnly and maxProducts, not selectedProducts
  let filteredProducts: DisplayProduct[] = products ?? [];

  if (showFeaturedOnly) {
    filteredProducts = filteredProducts.filter(
      (product: DisplayProduct) => product.featured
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
        className={`bg-gradient-to-br from-white via-blue-50 to-green-50 py-16 lg:py-24 ${className}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="text-6xl mb-4">🏋️‍♂️</div>
            <h3 className="text-2xl font-bold text-green-700 mb-2 uppercase">
              {emptyStateMessage}
            </h3>
            <p className="text-blue-700">
              New fitness gear coming soon. Stay tuned for the latest drops.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className={`bg-gradient-to-br from-white via-blue-50 to-green-50 py-16 lg:py-24 ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {(showTitle || showDescription) && (
          <div className="text-center mb-12">
            {showTitle && (
              <h2 className="text-4xl lg:text-5xl font-extrabold text-green-700 mb-4 tracking-tight uppercase">
                {title}
              </h2>
            )}
            {showDescription && (
              <p className="text-lg text-blue-700 max-w-2xl mx-auto">
                {description}
              </p>
            )}
          </div>
        )}

        <div className={`grid ${gridColsClass} gap-8`}>
          {filteredProducts.map((product) => (
            <div
              key={product.id || product.id || "unknown"}
              className="group bg-white rounded-2xl shadow-xl border-4 border-green-400/30 hover:border-orange-400/60 transition-all duration-300 p-4 flex flex-col"
            >
              <div className="relative aspect-[3/4] bg-gradient-to-br from-green-100 via-blue-100 to-orange-100 mb-4 overflow-hidden rounded-xl flex items-center justify-center">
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
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-green-400 text-3xl">🏋️‍♂️</span>
                  </div>
                )}

                {/* {showWishlistButton && (
                  <button className="absolute top-4 right-4 w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-600 hover:text-red-500 hover:bg-white transition-all duration-300 shadow-lg">
                    <Heart className="w-5 h-5" />
                  </button>
                )} */}

                {showCategory && product.category && (
                  <div className="absolute top-4 left-4">
                    <span className="bg-orange-400 text-white px-3 py-1 text-xs font-bold uppercase tracking-wide rounded-full shadow">
                      {product.category}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-bold text-green-700 uppercase tracking-wide group-hover:text-orange-500 transition-colors duration-200">
                  {product.title || product.name}
                </h3>

                {(product.shortDescription || product.description) && (
                  <p className="text-sm text-blue-700 line-clamp-2">
                    {product.shortDescription || product.description}
                  </p>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-2xl font-light text-gray-800">
                    {(() => {
                      // Prices are now consistently in cents
                      const price =
                        product.priceInCents || product.basePrice || 0;
                      return `$${(price / 100).toFixed(2)}`;
                    })()}
                  </span>

                  <Link
                    href={
                      site
                        ? `https://${site.subdomain}.auren.co/products/${
                            typeof product.slug === "string"
                              ? product.slug
                              : product.slug || "untitled"
                          }`
                        : `/products/${
                            typeof product.slug === "string"
                              ? product.slug
                              : product.slug || "untitled"
                          }`
                    }
                    className="block"
                  >
                    <Button
                      className="bg-green-500 hover:bg-orange-400 text-white px-4 py-2 text-sm font-bold uppercase tracking-wide rounded-full shadow transition-colors duration-200 border-0"
                      style={{ backgroundColor: primaryColor || undefined }}
                    >
                      ADD TO CART
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {showViewAllButton && viewAllLink && (
          <div className="text-center mt-12">
            <Link href={viewAllLink}>
              <Button
                variant="outline"
                size="lg"
                className="bg-green-500 hover:bg-orange-400 text-white px-8 py-4 text-lg font-bold uppercase tracking-wide rounded-full shadow-lg transition-colors duration-200 border-0"
                style={{ backgroundColor: primaryColor || undefined }}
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
