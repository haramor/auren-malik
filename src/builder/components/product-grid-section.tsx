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
}

export function ProductGridSectionComponent({
  isPreview = false,
  siteId,
  products: passedProducts,
  site,
  ...section
}: ProductGridSectionProps) {
  const { products: fetchedProducts } = useProducts(
    siteId,
    section.selectedProducts,
    isPreview
  );

  // Use passed products if available (for published sites), otherwise use fetched products (for preview/builder)
  const products = passedProducts || fetchedProducts;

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
      showWishlistButton={section.showWishlistButton}
      emptyStateMessage={section.emptyStateMessage}
      maxProducts={section.maxProducts}
      siteSubdomain={site?.subdomain}
    />
  );
} 