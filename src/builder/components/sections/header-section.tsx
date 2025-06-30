"use client";

import Header from "../header";
import { HeaderSection } from "@/types/builder";

interface HeaderSectionProps {
  section: HeaderSection;
  isPreview?: boolean;
  primaryColor?: string;
  secondaryColor?: string;
}

export default function HeaderSectionComponent({
  section,
  isPreview = false,
  primaryColor,
  secondaryColor,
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
      primaryColor={primaryColor}
      secondaryColor={secondaryColor}
    />
  );
}
