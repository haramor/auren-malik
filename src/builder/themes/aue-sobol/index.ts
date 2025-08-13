// Main theme components
export { default as AueSobolHeader } from "./header";
export { default as AueSobolFooter } from "./footer";
export { default as AueSobolEcommerceHero } from "./ecommerce-hero";
export { default as AueSobolProductGrid } from "./product-grid";
export { default as AueSobolGallery } from "./gallery";

// Re-export types (these will be available when importing from the theme)
export type {
  AueSobolHeaderProps,
  AueSobolFooterProps,
  AueSobolEcommerceHeroProps,
  AueSobolProductGridProps,
  AueSobolGalleryProps,
  DisplayProduct,
  NavigationItem,
  Logo,
} from "./types";