"use client";

import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/lib/api";
import { MinimalistProductGridSection } from "@/types/builder";
import { useProducts } from "@/hooks/useProducts";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const MINIMALIST_PRODUCT_GRID_EDITOR_CONFIG: EditorField[] = [
  // Content
  { type: 'text', key: 'title', label: 'Section Title', placeholder: 'Featured Products' },
  { type: 'text', key: 'description', label: 'Section Description', placeholder: 'Discover our curated selection' },
  
  // Visibility toggles
  { type: 'checkbox', key: 'showTitle', label: 'Show Title', group: 'Display', defaultValue: true },
  { type: 'checkbox', key: 'showDescription', label: 'Show Description', group: 'Display', defaultValue: true },
  { type: 'checkbox', key: 'showViewAllButton', label: 'Show View All Button', group: 'Display', defaultValue: true },
  { type: 'checkbox', key: 'showCategory', label: 'Show Product Categories', group: 'Display', defaultValue: false },
  
  // View All Button
  { type: 'text', key: 'viewAllText', label: 'View All Button Text', placeholder: 'View All' },
  { type: 'text', key: 'viewAllLink', label: 'View All Button Link', placeholder: '/products' },
  
  // Layout
  { type: 'select', key: 'gridCols', label: 'Grid Columns', group: 'Layout', options: [
    { label: '1 Column', value: 1 },
    { label: '2 Columns', value: 2 },
    { label: '3 Columns', value: 3 },
    { label: '4 Columns', value: 4 },
    { label: '5 Columns', value: 5 },
    { label: '6 Columns', value: 6 }
  ], defaultValue: 4 },
  { type: 'select', key: 'maxProducts', label: 'Maximum Products to Show', options: [
    { value: 4, label: '4 Products' },
    { value: 8, label: '8 Products' },
    { value: 12, label: '12 Products' },
    { value: 16, label: '16 Products' }
  ], group: 'Layout', defaultValue: 8 },
  
  // Product Selection
  { type: 'productSelector', key: 'selectedProducts', label: 'Select Specific Products (leave empty to show latest products)' },
  
  // Empty State
  { type: 'text', key: 'emptyStateMessage', label: 'Empty State Message', placeholder: 'No products available yet.' },
  
  // Note: No color editors because this component uses hardcoded gray/white styles
];

type DisplayProduct = Product & {
  id?: string;
  name?: string;
  priceInCents?: number;
};

interface MinimalistProductGridSectionProps
  extends MinimalistProductGridSection {
  isPreview?: boolean;
  siteId?: string;
  primaryColor?: string;
  secondaryColor?: string;
  products?: DisplayProduct[];
  site?: { subdomain: string };
  currentProduct?: DisplayProduct;
}

// Helper function to get product ID consistently
const getProductId = (product: DisplayProduct): string => {
  if ("id" in product && product.id) {
    return product.id;
  }
  if ("id" in product && product.id) {
    return product.id;
  }
  return "";
};

// Wrapper component that handles data fetching
export function MinimalistProductGridSectionComponent({
  isPreview = false,
  siteId,
  products: passedProducts,
  site,
  currentProduct,
  ...section
}: MinimalistProductGridSectionProps) {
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

  // If we're on a product page, filter out the current product from related products
  if (currentProduct && products) {
    products = products.filter((product: DisplayProduct) => {
      const currentId = currentProduct.id ?? currentProduct.id;
      const prodId = product.id ?? product.id;
      return prodId !== currentId;
    });
  }

  return (
    <MinimalistProductGrid
      {...section}
      products={products}
      site={site}
      isPreview={isPreview}
    />
  );
}

export default function MinimalistProductGrid({
  title: _title = "Featured Products",
  description: _description = "Discover our curated selection",
  showTitle: _showTitle = true,
  showDescription: _showDescription = true,
  showViewAllButton: _showViewAllButton = true,
  viewAllLink: _viewAllLink = "/products",
  viewAllText: _viewAllText = "View All",
  gridCols = 4,
  showCategory = false,
  emptyStateMessage = "No products available yet.",
  maxProducts: _maxProducts = 8,
  selectedProducts: _selectedProducts = [],
  products = [],
  isPreview = false,
  site,
}: MinimalistProductGridSection & {
  products?: DisplayProduct[];
  isPreview?: boolean;
  site?: { subdomain: string };
}) {
  // Only filter by maxProducts, not selectedProducts
  const getGridColsClass = (cols: number) => {
    switch (cols) {
      case 1:
        return "grid-cols-1";
      case 2:
        return "grid-cols-1 md:grid-cols-2";
      case 3:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
      case 4:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-4";
      case 5:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5";
      case 6:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6";
      default:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-4";
    }
  };

  const formatPrice = (priceInCents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(priceInCents / 100);
  };

  // Only filter by maxProducts
  const displayProducts = products.slice(0, _maxProducts || 8);

  return (
    <section className="bg-white">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-16">
        {/* Products Grid */}
        {displayProducts && displayProducts.length > 0 ? (
          <div className={`grid gap-8 ${getGridColsClass(gridCols || 4)}`}>
            {displayProducts.map((product) => {
              const productId = getProductId(product);
              const productName = product.name || product.title || "";
              const productSlug =
                product.slug ||
                productName.toLowerCase().replace(/\s+/g, "-") ||
                productId;
              const productHref = isPreview
                ? `/products/${productSlug}`
                : `/${site?.subdomain}/products/${productSlug}`;

              return (
                <div key={productId} className="group">
                  <div className="bg-white">
                    {/* Product Image */}
                    <div className="aspect-[3/4] bg-gray-100 rounded-lg overflow-hidden mb-4 relative">
                      {isPreview ? (
                        <Link href={productHref}>
                          {product.images?.[0] ? (
                            <>
                              {/* Main image */}
                              <Image
                                src={
                                  typeof product.images[0] === "string"
                                    ? product.images[0]
                                    : product.images[0].src
                                }
                                alt={
                                  typeof product.images[0] === "string"
                                    ? productName || "Product"
                                    : product.images[0].alt ||
                                      productName ||
                                      "Product"
                                }
                                width={400}
                                height={400}
                                className="w-full h-full object-cover transition-all duration-700"
                              />
                              {/* Second image for hover effect */}
                              {product.images.length > 1 && (
                                <Image
                                  src={
                                    typeof product.images[1] === "string"
                                      ? product.images[1]
                                      : product.images[1].src
                                  }
                                  alt={
                                    typeof product.images[1] === "string"
                                      ? productName || "Product"
                                      : product.images[1].alt ||
                                        productName ||
                                        "Product"
                                  }
                                  width={400}
                                  height={400}
                                  className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700 opacity-0 group-hover:opacity-100"
                                />
                              )}
                            </>
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-100">
                              <span className="text-gray-400 text-sm">
                                No Image
                              </span>
                            </div>
                          )}
                        </Link>
                      ) : (
                        <>
                          {product.images?.[0] ? (
                            <>
                              {/* Main image */}
                              <Image
                                src={
                                  typeof product.images[0] === "string"
                                    ? product.images[0]
                                    : product.images[0].src
                                }
                                alt={
                                  typeof product.images[0] === "string"
                                    ? productName || "Product"
                                    : product.images[0].alt ||
                                      productName ||
                                      "Product"
                                }
                                width={400}
                                height={400}
                                className="w-full h-full object-cover"
                              />
                              {/* Second image for hover effect */}
                              {product.images.length > 1 && (
                                <Image
                                  src={
                                    typeof product.images[1] === "string"
                                      ? product.images[1]
                                      : product.images[1].src
                                  }
                                  alt={
                                    typeof product.images[1] === "string"
                                      ? productName || "Product"
                                      : product.images[1].alt ||
                                        productName ||
                                        "Product"
                                  }
                                  width={400}
                                  height={400}
                                  className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700 opacity-0 group-hover:opacity-100"
                                />
                              )}
                            </>
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-100">
                              <span className="text-gray-400 text-sm">
                                No Image
                              </span>
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="space-y-1">
                      {showCategory && product.category && (
                        <p className="text-gray-500 text-sm uppercase tracking-wide">
                          {product.category}
                        </p>
                      )}
                      <h3 className="text-gray-900 font-normal text-base">
                        {isPreview ? (
                          <Link
                            href={productHref}
                            className="hover:text-gray-600 transition-colors"
                          >
                            {productName}
                          </Link>
                        ) : (
                          productName
                        )}
                      </h3>
                      <p className="text-gray-700 font-medium">
                        {formatPrice(
                          product.priceInCents || product.basePrice || 0
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-normal text-gray-900 mb-2">
                No Products Yet
              </h3>
              <p className="text-gray-600">{emptyStateMessage}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
