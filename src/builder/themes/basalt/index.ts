// Main theme components
export { default as BasaltHeader } from "./header";
export { default as BasaltFooter } from "./footer";
export { default as BasaltProducts } from "./products";
export { default as BasaltEcommerceHero } from "./ecommerce-hero";
export { default as BasaltBestSellers } from "./best-sellers";

// Component sub-components
export { default as BasaltSidebar } from "./components/sidebar";
export { default as BasaltProductGrid } from "./components/product-grid";
export { default as BasaltProductCard } from "./components/product-card";

// Re-export types (these will be available when importing from the theme)
export type {
  BasaltHeaderProps,
  BasaltFooterProps,
  BasaltProductsProps,
  BasaltEcommerceHeroProps,
  BasaltBestSellersProps,
  BasaltSidebarProps,
  BasaltProductGridProps,
  BasaltProductCardProps,
} from "./types"; 