"use client";

import { ProductGridSection } from "@/types/builder";
import ProductGrid, { ECOMMERCE_PRODUCT_GRID_EDITOR_CONFIG } from "./product-grid";
import { useProducts } from "@/hooks/useProducts";
import type { Product } from "@/lib/api";

// Re-export the configuration for the unified editor
export { ECOMMERCE_PRODUCT_GRID_EDITOR_CONFIG };

type DisplayProduct = Product & {
  id?: string;
  _id?: string; // Add legacy _id field
  name?: string;
  priceInCents?: number;
};

interface ProductGridSectionProps extends ProductGridSection {
  isPreview?: boolean;
  siteId?: string;
  primaryColor?: string;
  secondaryColor?: string;
  products?: DisplayProduct[]; // Products passed from parent
  site?: { subdomain: string };
  currentProduct?: DisplayProduct;
}

export function ProductGridSectionComponent({
  isPreview = false,
  siteId,
  products: passedProducts,
  site,
  currentProduct,
  ...section
}: ProductGridSectionProps) {
  const { products: rawFetched } = useProducts(
    siteId,
    section.selectedProducts,
    isPreview
  );

  const fetchedProducts = rawFetched as unknown as DisplayProduct[];

  // Use passed products if available (for published sites), otherwise use fetched products (for preview/builder)
  let products: DisplayProduct[] = passedProducts ?? fetchedProducts;

  // Filter products by selectedProducts if we have selectedProducts and passedProducts
  if (passedProducts && section.selectedProducts?.length) {
    const filteredProducts = passedProducts.filter((product: DisplayProduct) =>
      section.selectedProducts!.includes(product._id || product.id)
    );

    // Maintain the order specified in selectedProducts
    const orderedProducts = section.selectedProducts
      .map((id) =>
        filteredProducts.find((p: DisplayProduct) => (p._id || p.id) === id)
      )
      .filter(Boolean) as DisplayProduct[];

    products = orderedProducts as DisplayProduct[];
  }

  // Debug logging
  // console.log("🔍 ProductGridSection Debug:", {
  //   passedProductsCount: passedProducts?.length,
  //   fetchedProductsCount: fetchedProducts?.length,
  //   selectedProductsCount: section.selectedProducts?.length,
  //   filteredProductsCount: products?.length,
  //   currentProduct: currentProduct?._id || currentProduct?.id,
  //   isPreview,
  //   siteId,
  // });

  // If we're on a product page, filter out the current product from related products
  if (currentProduct && products) {
    // const originalCount = products.length;
    // products = products.filter((product: DisplayProduct) => {
    //   const currentId = currentProduct._id || currentProduct.id;
    //   const prodId = product._id || product.id;
    //   return prodId !== currentId;
    // });
    // console.log("🔍 Filtered products:", originalCount, "->", products.length);
  }

  return (
    <ProductGrid
      title={section.title}
      description={section.description}
      products={products}
      showTitle={section.showTitle}
      showDescription={section.showDescription}
      showViewAllButton={section.showViewAllButton}
      viewAllLink={section.viewAllLink}
      viewAllText={section.viewAllText}
      gridCols={section.gridCols}
      showCategory={section.showCategory}
      emptyStateMessage={section.emptyStateMessage}
      maxProducts={section.maxProducts}
      siteSubdomain={site?.subdomain}
    />
  );
}
