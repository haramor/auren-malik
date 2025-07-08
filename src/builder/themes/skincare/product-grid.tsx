"use client";

import { Button } from "@/components/ui/button";
import { Star, ShoppingCart } from "lucide-react";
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
      section.selectedProducts!.includes((product._id ?? product.id) as string)
    );

    // Maintain the order specified in selectedProducts
    const orderedProducts = section.selectedProducts
      .map((id) =>
        filteredProducts.find((p: Product) => (p._id ?? p.id) === id)
      )
      .filter(Boolean) as Product[];

    products = orderedProducts as Product[];
  }

  // Debug logging
  console.log("🔍 SkincareProductGridSection Debug:", {
    passedProductsCount: passedProducts?.length,
    fetchedProductsCount: fetchedProducts?.length,
    selectedProductsCount: section.selectedProducts?.length,
    filteredProductsCount: products?.length,
    currentProduct: currentProduct?._id,
    isPreview,
    siteId,
    selectedProducts: section.selectedProducts,
  });

  // If we're on a product page, filter out the current product from related products
  if (currentProduct && products) {
    const originalCount = products.length;
    products = products.filter((product: Product) => {
      const currentId = currentProduct._id ?? currentProduct.id;
      const prodId = product._id ?? product.id;
      return prodId !== currentId;
    });
    console.log(
      "🔍 Filtered skincare products:",
      originalCount,
      "->",
      products.length
    );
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
  _id?: string;
  id?: string; // Converted format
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
  showCategory = true,
  // showWishlistButton = true,
  emptyStateMessage = "No products available yet.",
  maxProducts = 6,
  selectedProducts = [],
  showFeaturedOnly = false,
  site,
  className = "",
}: // isPreview = false,
// siteId,
// primaryColor,
// secondaryColor,
SkincareProductGridProps) {
  // Filter and limit products
  let filteredProducts: Product[] = products ?? [];

  if (showFeaturedOnly) {
    filteredProducts = filteredProducts.filter(
      (product: Product) => product.featured
    );
  }

  if (selectedProducts.length > 0) {
    filteredProducts = filteredProducts.filter((product: Product) =>
      selectedProducts.includes((product._id ?? product.id) as string)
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
              key={product._id || product.id || "unknown"}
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

                {showCategory && product.category && (
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-green-700 text-sm font-medium rounded-full border border-green-200/50">
                      {product.category}
                    </span>
                  </div>
                )}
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

                    <div className="flex items-center space-x-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < 4
                              ? "text-yellow-400 fill-current"
                              : "text-gray-300"
                          }`}
                        />
                      ))}
                      <span className="text-sm text-gray-500 ml-2">(4.8)</span>
                    </div>
                  </div>
                </div>

                <Link
                  href={
                    site
                      ? `https://${site.subdomain}.tryelevyn.com/products/${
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
