"use client";

import { ProductGridSection } from "@/types/builder";
import ProductGrid from "./product-grid";
import { useProducts } from "@/hooks/useProducts";

interface ProductGridSectionProps extends ProductGridSection {
  isPreview?: boolean;
  siteId?: string;
  primaryColor?: string;
  secondaryColor?: string;
  products?: any[]; // Products passed from parent
  site?: { subdomain: string }; // Site data with subdomain
  currentProduct?: any; // Current product to exclude from grid (for related products)
}

export function ProductGridSectionComponent({
  isPreview = false,
  siteId,
  products: passedProducts,
  site,
  currentProduct,
  ...section
}: ProductGridSectionProps) {
  const { products: fetchedProducts } = useProducts(
    siteId,
    section.selectedProducts,
    isPreview
  );

  // Use passed products if available (for published sites), otherwise use fetched products (for preview/builder)
  let products = passedProducts || fetchedProducts;

  // Filter products by selectedProducts if we have selectedProducts and passedProducts
  if (passedProducts && section.selectedProducts?.length) {
    const filteredProducts = passedProducts.filter((product: any) =>
      section.selectedProducts!.includes(product._id || product.id)
    );

    // Maintain the order specified in selectedProducts
    const orderedProducts = section.selectedProducts
      .map((id) => filteredProducts.find((p: any) => (p._id || p.id) === id))
      .filter(Boolean);

    products = orderedProducts;
  }

  // Debug logging
  console.log("🔍 ProductGridSection Debug:", {
    passedProductsCount: passedProducts?.length,
    fetchedProductsCount: fetchedProducts?.length,
    selectedProductsCount: section.selectedProducts?.length,
    filteredProductsCount: products?.length,
    currentProduct: currentProduct?._id,
    isPreview,
    siteId,
  });

  // If we're on a product page, filter out the current product from related products
  if (currentProduct && products) {
    const originalCount = products.length;
    products = products.filter(
      (product: any) =>
        product._id !== currentProduct._id && product.id !== currentProduct._id
    );
    console.log("🔍 Filtered products:", originalCount, "->", products.length);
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
