"use client";

import { TaviProductGridSection } from "@/types/builder";
import { Button } from "@/components/ui/button";
import { useProducts, SimplifiedProduct } from "@/hooks/useProducts";
import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/lib/api";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const TAVI_PRODUCT_GRID_EDITOR_CONFIG: EditorField[] = [
  // Header content
  { type: 'checkbox', key: 'showTitle', label: 'Show Title', group: 'Header', defaultValue: true },
  { type: 'text', key: 'title', label: 'Title', placeholder: 'Featured Products', group: 'Header' },
  { type: 'checkbox', key: 'showDescription', label: 'Show Description', group: 'Header', defaultValue: true },
  { type: 'text', key: 'description', label: 'Description', multiline: true, rows: 2, placeholder: 'Discover our curated selection of elegant pieces', group: 'Header' },
  
  // Product selection and display
  { type: 'productSelector', key: 'selectedProducts', label: 'Select Products', group: 'Products' },
  { type: 'checkbox', key: 'showFeaturedOnly', label: 'Show Only Featured Products', group: 'Products', defaultValue: false },
  { type: 'select', key: 'maxProducts', label: 'Maximum Products to Show', options: [
    { value: 4, label: '4 Products' },
    { value: 6, label: '6 Products' },
    { value: 8, label: '8 Products' },
    { value: 12, label: '12 Products' },
    { value: 16, label: '16 Products' },
    { value: 20, label: '20 Products' }
  ], group: 'Products', defaultValue: 6 },
  
  // Layout
  { type: 'select', key: 'gridCols', label: 'Grid Columns', options: [
    { label: '2 Columns', value: 2 },
    { label: '3 Columns', value: 3 },
    { label: '4 Columns', value: 4 },
    { label: '5 Columns', value: 5 }
  ], group: 'Layout', defaultValue: 4 },
  
  // View All Button
  { type: 'checkbox', key: 'showViewAllButton', label: 'Show View All Button', group: 'View All', defaultValue: true },
  { type: 'text', key: 'viewAllText', label: 'View All Button Text', placeholder: 'View All', group: 'View All' },
  { type: 'linkPicker', key: 'viewAllLink', label: 'View All Link', group: 'View All' },
  
  // Empty state
  { type: 'text', key: 'emptyStateMessage', label: 'Empty State Message', placeholder: 'No products available yet.', group: 'Empty State' },
  
  // Note: No color customization included as this component uses hardcoded Tailwind classes (bg-white, text-gray-900, etc.)
];

// Union type for products that can come from different sources
type DisplayProduct = Product | SimplifiedProduct;

// Helper function to get product ID consistently
const getProductId = (product: DisplayProduct): string => {
  return "id" in product ? product.id : "";
};

// Helper function to get product title consistently
const getProductTitle = (product: DisplayProduct): string => {
  return "title" in product ? product.title : product.name;
};

// Helper function to get product price consistently
const getProductPrice = (product: DisplayProduct): number => {
  return "basePrice" in product ? product.basePrice : product.priceInCents;
};

// Helper function to get product slug consistently
const getProductSlug = (product: DisplayProduct): string => {
  if ("slug" in product && product.slug) {
    return product.slug;
  }
  return getProductId(product); // fallback to ID for SimplifiedProduct
};

// Helper function to check if product is featured
const isProductFeatured = (product: DisplayProduct): boolean => {
  return "featured" in product ? product.featured : false;
};

interface TaviProductGridProps extends TaviProductGridSection {
  products?: DisplayProduct[];
  isPreview?: boolean;
  primaryColor?: string;
  secondaryColor?: string;
  siteId?: string;
  site?: { subdomain: string };
  currentProduct?: DisplayProduct;
}

function TaviProductGrid({
  title = "Featured Products",
  description = "Discover our curated selection of elegant pieces",
  showTitle = true,
  showDescription = true,
  showViewAllButton = true,
  viewAllLink = "/products",
  viewAllText = "View All",
  gridCols = 4,
  emptyStateMessage = "No products available yet.",
  maxProducts = 6,
  showFeaturedOnly = false,
  products,
  site,
}: TaviProductGridProps) {
  // Only filter by showFeaturedOnly and maxProducts, not selectedProducts
  let filteredProducts = products || [];

  if (showFeaturedOnly) {
    filteredProducts = filteredProducts.filter((product: DisplayProduct) =>
      isProductFeatured(product)
    );
  }

  if (maxProducts) {
    filteredProducts = filteredProducts.slice(0, maxProducts);
  }

  const baseUrl = site?.subdomain ? `https://${site.subdomain}.auren.co` : "";

  return (
    <section className="py-16 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          {showTitle && (
            <h2 className="text-3xl md:text-4xl font-light tracking-wide text-gray-900 mb-4">
              {title}
            </h2>
          )}
          {showDescription && description && (
            <p className="text-lg font-light text-gray-600 max-w-2xl mx-auto leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {/* Products Grid */}
        {filteredProducts.length > 0 ? (
          <div
            className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-${gridCols} gap-6 mb-12`}
          >
            {filteredProducts.map((product: DisplayProduct) => (
              <Link
                key={getProductId(product)}
                href={`${baseUrl}/products/${getProductSlug(product)}`}
                className="group block"
              >
                <div className="space-y-4">
                  {/* Product Image - No box, even larger */}
                  <div className="aspect-[3/4] bg-gradient-to-br from-slate-50 to-gray-50 overflow-hidden relative">
                    {product.images && product.images[0] ? (
                      <Image
                        src={
                          typeof product.images[0] === "string"
                            ? product.images[0]
                            : product.images[0].src
                        }
                        alt={
                          typeof product.images[0] === "string"
                            ? getProductTitle(product)
                            : product.images[0].alt ||
                              getProductTitle(product) ||
                              ""
                        }
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="text-center">
                          <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-3">
                            <svg
                              className="w-8 h-8 text-slate-600"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                              />
                            </svg>
                          </div>
                          <p className="text-slate-600 font-light text-sm tracking-wider uppercase">
                            Product Image
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Quick Shop Overlay */}
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <Button className="bg-white text-gray-900 hover:bg-slate-50 font-light tracking-wider uppercase text-sm px-6 py-2 rounded-none shadow-lg">
                        Quick Shop
                      </Button>
                    </div>
                  </div>

                  {/* Product Info - Left aligned, no box */}
                  <div className="text-left space-y-2">
                    <h3 className="text-lg font-light text-gray-900 group-hover:text-slate-700 transition-colors duration-300">
                      {getProductTitle(product)}
                    </h3>

                    {product.description && (
                      <p className="text-sm font-light text-gray-600 leading-relaxed">
                        {product.description}
                      </p>
                    )}

                    <div className="flex items-center gap-3">
                      <span className="text-lg font-light text-gray-900">
                        {(() => {
                          // Prices are now consistently in cents
                          const price = getProductPrice(product);
                          return `$${(price / 100).toFixed(2)}`;
                        })()}
                      </span>

                      {/* Only show original price if it exists and is higher than current price */}
                      {"originalPrice" in product &&
                        typeof product.originalPrice === "number" &&
                        product.originalPrice > getProductPrice(product) && (
                          <span className="text-sm font-light text-gray-400 line-through">
                            ${(product.originalPrice / 100).toFixed(2)}
                          </span>
                        )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg
                className="w-12 h-12 text-slate-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"
                />
              </svg>
            </div>
            <p className="text-gray-500 font-light text-lg mb-4">
              {emptyStateMessage}
            </p>
            <p className="text-gray-400 font-light text-sm">
              Add some products to showcase them here
            </p>
          </div>
        )}

        {/* View All Button */}
        {showViewAllButton && filteredProducts.length > 0 && (
          <div className="text-center">
            <Link href={viewAllLink}>
              <Button
                variant="outline"
                size="lg"
                className="border-slate-300 text-slate-700 hover:bg-slate-50 font-light tracking-wider uppercase text-sm px-8 py-3 rounded-none shadow-md hover:shadow-lg transition-all duration-300"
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

// Wrapper component with proper data fetching
export function TaviProductGridSectionComponent({
  isPreview = false,
  siteId,
  products: passedProducts,
  site,
  currentProduct,
  ...section
}: TaviProductGridProps) {
  const { products: fetchedProducts } = useProducts(
    siteId,
    section.selectedProducts,
    isPreview
  );

  // Use passed products if available (for published sites), otherwise use fetched products (for preview/builder)
  let products = passedProducts || fetchedProducts;

  // Filter products by selectedProducts if we have selectedProducts and passedProducts
  if (passedProducts && section.selectedProducts?.length) {
    const filteredProducts = passedProducts.filter((product: DisplayProduct) =>
      section.selectedProducts!.includes(getProductId(product))
    );

    // Maintain the order specified in selectedProducts
    const orderedProducts = section.selectedProducts
      .map((id) =>
        filteredProducts.find((p: DisplayProduct) => getProductId(p) === id)
      )
      .filter(Boolean);

    products = orderedProducts as DisplayProduct[];
  }

  // If selectedProducts is defined and empty, show no products
  if (section.selectedProducts && section.selectedProducts.length === 0) {
    products = [];
  }

  // If we're on a product page, filter out the current product from related products
  if (currentProduct && products) {
    products = products.filter(
      (product: DisplayProduct) =>
        getProductId(product) !== getProductId(currentProduct)
    );
  }

  return (
    <TaviProductGrid
      {...section}
      products={products}
      site={site}
      isPreview={isPreview}
    />
  );
}

export default TaviProductGrid;
