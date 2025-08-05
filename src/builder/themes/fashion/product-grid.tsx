"use client";

import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/lib/api";
import { FashionProductGridSection } from "@/types/builder";
import { useProducts } from "@/hooks/useProducts";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const FASHION_PRODUCT_GRID_EDITOR_CONFIG: EditorField[] = [
  // Content
  { type: 'text', key: 'title', label: 'Title', placeholder: 'Featured Collection' },
  { type: 'text', key: 'description', label: 'Description', multiline: true, rows: 2, placeholder: 'Discover our latest fashion-forward pieces' },
  
  // Grid settings
  { type: 'select', key: 'gridCols', label: 'Grid Columns', options: [
    { value: 2, label: '2 Columns' },
    { value: 3, label: '3 Columns' },
    { value: 4, label: '4 Columns' }
  ], group: 'Layout' },
  { type: 'text', key: 'maxProducts', label: 'Max Products to Display', placeholder: '8', group: 'Layout' },
  
  // View All button
  { type: 'text', key: 'viewAllText', label: 'View All Button Text', placeholder: 'VIEW ALL', group: 'View All Button' },
  { type: 'linkPicker', key: 'viewAllLink', label: 'View All Button Link', group: 'View All Button' },
  
  // Visibility toggles
  { type: 'checkbox', key: 'showTitle', label: 'Show Title', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showDescription', label: 'Show Description', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showViewAllButton', label: 'Show View All Button', group: 'Visibility', defaultValue: true },
  
  // Note: This component doesn't use selectedProducts or color customization
];

type DisplayProduct = Product & {
  id?: string;
  name?: string;
  priceInCents?: number;
};

interface FashionProductGridSectionProps extends FashionProductGridSection {
  isPreview?: boolean;
  siteId?: string;
  primaryColor?: string;
  secondaryColor?: string;
  products?: DisplayProduct[];
  site?: { subdomain: string };
  currentProduct?: DisplayProduct;
}

// Wrapper component that handles data fetching
export function FashionProductGridSectionComponent({
  isPreview = false,
  siteId,
  products: passedProducts,
  site,
  currentProduct,
  ...section
}: FashionProductGridSectionProps) {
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
  // console.log("🔍 FashionProductGridSection Debug:", {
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
    //   "🔍 Filtered fashion products:",
    //   originalCount,
    //   "->",
    //   products.length
    // );
  }

  return (
    <FashionProductGrid
      {...section}
      products={products}
      isPreview={isPreview}
      site={site}
      siteId={siteId}
    />
  );
}

interface FashionProductGridProps
  extends Omit<FashionProductGridSection, "_type" | "_key"> {
  _type?: string;
  _key?: string;
  products?: DisplayProduct[];
  isPreview?: boolean;
  primaryColor?: string;
  secondaryColor?: string;
  siteId?: string;
  site?: { subdomain: string };
}

export default function FashionProductGrid({
  title = "Featured Collection",
  description = "Discover our latest fashion-forward pieces",
  showTitle = true,
  showDescription = true,
  showViewAllButton = true,
  viewAllLink = "/products",
  viewAllText = "VIEW ALL",
  gridCols = 4,
  // showCategory = true,
  // showWishlistButton = true,
  maxProducts = 8,
  products = [],
  isPreview = false,
  primaryColor,
  // secondaryColor,
  site,
}: FashionProductGridProps) {
  // Only filter by maxProducts, not selectedProducts
  const displayProducts: DisplayProduct[] = products.slice(0, maxProducts || 8);

  // Debug logging for image structure
  // console.log("🔍 FashionProductGrid Debug:", {
  //   productsCount: displayProducts.length,
  //   firstProduct: displayProducts[0],
  //   firstProductImages: displayProducts[0]?.images,
  //   firstProductImageStructure: displayProducts[0]?.images?.[0],
  // });

  return (
    <section className="bg-white py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          {showTitle && (
            <h2 className="text-4xl lg:text-5xl font-bold text-black mb-4 tracking-tight uppercase">
              {title}
            </h2>
          )}
          {showDescription && description && (
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              {description}
            </p>
          )}
        </div>

        {/* Products Grid */}
        {displayProducts.length > 0 ? (
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${gridCols} gap-8`}
          >
            {displayProducts.map((product, index) => (
              <div key={product.id || product.id || index} className="group">
                {/* Product Link */}
                <Link
                  href={
                    isPreview
                      ? "#"
                      : `https://${site?.subdomain}.auren.co/products/${
                          product.slug || product.slug
                        }`
                  }
                  className="block"
                >
                  {/* Product Image */}
                  <div className="relative aspect-[3/4] bg-gray-100 mb-4 overflow-hidden">
                    {(() => {
                      // console.log("🖼️ Fashion Image Debug:", {
                      //   productTitle: product.title || product.name,
                      //   hasImages: !!product.images,
                      //   imagesLength: product.images?.length,
                      //   firstImage: product.images?.[0],
                      //   imageUrl: product.images?.[0]?.src,
                      // });
                      return null;
                    })()}
                    {product.images && product.images[0] ? (
                      <Image
                        src={product.images[0].src}
                        alt={
                          product.images[0].alt ||
                          product.title ||
                          product.name ||
                          "Product"
                        }
                        width={400}
                        height={533}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        priority={index < 4}
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                        <span className="text-gray-400 text-sm">No Image</span>
                      </div>
                    )}

                    {/* Overlay on Hover */}
                    <div className="absolute inset-0 bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300" />

                    {/* Wishlist Button */}
                    {/* {showWishlistButton && (
                      <button className="absolute top-4 right-4 w-8 h-8 bg-white text-black hover:text-white transition-colors duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
                        ♡
                      </button>
                    )} */}
                  </div>

                  {/* Product Info */}
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-black uppercase tracking-wide group-hover:text-gray-600 transition-colors duration-200">
                      {product.title || product.name}
                    </h3>

                    {(product.shortDescription || product.description) && (
                      <p className="text-sm text-gray-600 line-clamp-2">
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

                      <button
                        className="bg-black text-white px-4 py-2 text-sm font-bold uppercase tracking-wide hover:bg-pink-500 transition-colors duration-200"
                        style={{ backgroundColor: primaryColor || "#000000" }}
                      >
                        ADD TO CART
                      </button>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">👗</div>
            <h3 className="text-2xl font-bold text-black mb-2 uppercase">
              No Products Available
            </h3>
            <p className="text-gray-600">
              New collections coming soon. Stay tuned for the latest fashion
              drops.
            </p>
          </div>
        )}

        {/* View All Button */}
        {showViewAllButton && displayProducts.length > 0 && (
          <div className="text-center mt-12">
            <Link
              href={isPreview ? "#" : viewAllLink}
              className="inline-block bg-black text-white px-8 py-4 text-lg font-bold uppercase tracking-wide hover:bg-pink-500 transition-colors duration-200"
              style={{ backgroundColor: primaryColor || "#000000" }}
            >
              {viewAllText}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
