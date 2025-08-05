"use client";

import { PerformanceProductGridSection } from "@/types/builder";
import { useProducts, SimplifiedProduct } from "@/hooks/useProducts";
import { Button } from "@/components/ui/button";
import { useParams } from "next/navigation";
import OptimizedImage from "@/components/OptimizedImage";
import type { Product } from "@/lib/api";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const PERFORMANCE_PRODUCT_GRID_EDITOR_CONFIG: EditorField[] = [
  // Content
  { type: 'text', key: 'title', label: 'Title', placeholder: 'FEATURED PRODUCTS' },
  { type: 'text', key: 'description', label: 'Description', multiline: true, rows: 2, placeholder: 'Discover our latest high-performance athletic wear' },
  { type: 'productSelector', key: 'selectedProducts', label: 'Select Products for Grid' },
  
  // Grid settings
  { type: 'select', key: 'gridCols', label: 'Grid Columns', options: [
    { value: 2, label: '2 Columns' },
    { value: 3, label: '3 Columns' },
    { value: 4, label: '4 Columns' }
  ], group: 'Layout' },
  
  // View All button
  { type: 'text', key: 'viewAllText', label: 'View All Button Text', placeholder: 'VIEW ALL', group: 'View All Button' },
  { type: 'linkPicker', key: 'viewAllLink', label: 'View All Button Link', group: 'View All Button' },
  
  // Other settings
  { type: 'text', key: 'emptyStateMessage', label: 'Empty State Message', placeholder: 'No products available yet.' },
  
  // Visibility toggles
  { type: 'checkbox', key: 'showTitle', label: 'Show Title', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showDescription', label: 'Show Description', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showViewAllButton', label: 'Show View All Button', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showCategory', label: 'Show Product Categories', group: 'Visibility', defaultValue: true },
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

// Helper function to check if product is featured
const isProductFeatured = (product: DisplayProduct): boolean => {
  return "featured" in product ? product.featured : false;
};

// Helper function to get product slug consistently
const getProductSlug = (product: DisplayProduct): string => {
  if ("slug" in product && product.slug) {
    return product.slug;
  }
  return getProductId(product); // fallback to ID for SimplifiedProduct
};

interface PerformanceProductGridSectionProps
  extends PerformanceProductGridSection {
  isPreview?: boolean;
  siteId?: string;
  primaryColor?: string;
  secondaryColor?: string;
  products?: DisplayProduct[]; // Products passed from parent
  site?: { subdomain: string }; // Site data with subdomain
  currentProduct?: DisplayProduct; // Current product to exclude from grid (for related products)
}

// Wrapper component that handles data fetching
export function PerformanceProductGridSectionComponent({
  isPreview = false,
  siteId,
  products: passedProducts,
  site,
  currentProduct,
  ...section
}: PerformanceProductGridSectionProps) {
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

  // Filter out current product if specified (for related products sections)
  if (currentProduct) {
    products = products.filter(
      (product: DisplayProduct) =>
        getProductId(product) !== getProductId(currentProduct)
    );
  }

  // Apply showFeaturedOnly filter
  if (section.showFeaturedOnly) {
    products = products.filter((product: DisplayProduct) =>
      isProductFeatured(product)
    );
  }

  // Limit to maxProducts
  if (section.maxProducts) {
    products = products.slice(0, section.maxProducts);
  }

  return (
    <PerformanceProductGrid {...section} products={products} site={site} />
  );
}

// Pure UI component
export default function PerformanceProductGrid({
  title = "FEATURED PRODUCTS",
  description = "Discover our latest high-performance athletic wear",
  showTitle = true,
  showDescription = true,
  showViewAllButton = true,
  viewAllLink = "/products",
  viewAllText = "VIEW ALL",
  gridCols = 4,
  showCategory = true,
  emptyStateMessage = "No products available yet.",
  products = [],
  site,
}: PerformanceProductGridSection & {
  products?: DisplayProduct[];
  site?: { subdomain: string };
}) {
  const params = useParams();
  const _subdomain = site?.subdomain || (params?.subdomain as string);

  const getGridCols = () => {
    switch (gridCols) {
      case 2:
        return "grid-cols-1 md:grid-cols-2";
      case 3:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
      case 4:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-4";
      default:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-4";
    }
  };

  // Only display the products array as-is
  const displayProducts = products || [];

  return (
    <section className="bg-white py-16 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        {(showTitle || showDescription) && (
          <div className="text-center mb-12">
            {showTitle && (
              <h2 className="text-4xl font-black uppercase tracking-tight text-black mb-4">
                {title}
              </h2>
            )}
            {showDescription && (
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                {description}
              </p>
            )}
          </div>
        )}

        {/* Products Grid */}
        {displayProducts.length > 0 ? (
          <div className={`grid ${getGridCols()} gap-6 mb-12`}>
            {displayProducts.map((product: DisplayProduct) => (
              <div key={getProductId(product)} className="group cursor-pointer">
                <a
                  href={`/products/${getProductSlug(product)}`}
                  className="block"
                >
                  {/* Product Image */}
                  <div className="relative aspect-square mb-4 overflow-hidden bg-gray-100 rounded-lg">
                    {product.images && product.images.length > 0 ? (
                      <OptimizedImage
                        src={product.images[0].src}
                        alt={product.images[0].alt || getProductTitle(product)}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <svg
                          className="w-16 h-16"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
                        </svg>
                      </div>
                    )}

                    {/* Quick add to cart overlay */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <Button className="bg-white text-black hover:bg-gray-200 font-bold uppercase tracking-wide">
                        Quick Add
                      </Button>
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="space-y-2">
                    {showCategory && product.category && (
                      <p className="text-xs uppercase tracking-wider text-gray-500 font-medium">
                        {product.category}
                      </p>
                    )}
                    <h3 className="font-bold text-black uppercase tracking-wide group-hover:text-gray-600 transition-colors">
                      {getProductTitle(product)}
                    </h3>
                    <p className="text-lg font-bold text-black">
                      ${(getProductPrice(product) / 100).toFixed(2)}
                    </p>
                  </div>
                </a>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg
                className="w-16 h-16 mx-auto"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M19 7h-3V6a4 4 0 0 0-8 0v1H5a1 1 0 0 0-1 1v11a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V8a1 1 0 0 0-1-1zM10 6a2 2 0 0 1 4 0v1h-4V6zm8 13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V9h2v1a1 1 0 0 0 2 0V9h4v1a1 1 0 0 0 2 0V9h2v10z" />
              </svg>
            </div>
            <p className="text-gray-600 text-lg uppercase tracking-wide">
              {emptyStateMessage}
            </p>
          </div>
        )}

        {/* View All Button */}
        {showViewAllButton && displayProducts.length > 0 && (
          <div className="text-center">
            <Button
              asChild
              variant="outline"
              className="border-black text-black hover:bg-black hover:text-white font-bold py-4 px-8 text-lg uppercase tracking-wide"
            >
              <a href={viewAllLink}>{viewAllText}</a>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
