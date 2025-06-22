"use client";

import { ProductGridSection } from "@/types/builder";
import ProductGrid from "./product-grid";
import { useProducts } from "@/hooks/useProducts";

interface ProductGridSectionProps extends ProductGridSection {
  isPreview?: boolean;
  siteId?: string;
  primaryColor?: string;
  secondaryColor?: string;
}

export function ProductGridSectionComponent({
  isPreview = false,
  siteId,
  ...section
}: ProductGridSectionProps) {
  const { products } = useProducts(
    siteId,
    section.selectedProducts,
    isPreview
  );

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
    />
  );
} 