"use client";

import Header from "../header";
import { HeaderSection } from "@/types/builder";
import { ECOMMERCE_HEADER_EDITOR_CONFIG } from "../header";

// Re-export the configuration for the unified editor
export { ECOMMERCE_HEADER_EDITOR_CONFIG };

interface HeaderSectionProps {
  section: HeaderSection;
  isPreview?: boolean;
  primaryColor?: string;
  secondaryColor?: string;
  siteId?: string;
  site?: { subdomain: string };
}

export default function HeaderSectionComponent({
  section,
  isPreview = false,
  primaryColor,
  secondaryColor,
  siteId,
  site,
}: HeaderSectionProps) {
  return (
    <Header
      logo={section.logo}
      categories={section.categories}
      showSearch={section.showSearch}
      // showWishlist={section.showWishlist}
      showCart={section.showCart}
      externalLinks={section.externalLinks}
      isSticky={section.isSticky}
      isPreview={isPreview}
      siteId={siteId}
      siteSubdomain={site?.subdomain}
      primaryColor={primaryColor}
      secondaryColor={secondaryColor}
    />
  );
}
