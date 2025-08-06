"use client";

import { EcommerceHeroSection } from "@/types/builder";
import EcommerceHero, { ECOMMERCE_HERO_EDITOR_CONFIG } from "./ecommerce-hero";

// Re-export the configuration for the unified editor
export { ECOMMERCE_HERO_EDITOR_CONFIG };

interface EcommerceHeroSectionProps extends EcommerceHeroSection {
  isPreview?: boolean;
  primaryColor?: string;
  secondaryColor?: string;
}

export function EcommerceHeroSectionComponent({
  // isPreview = false,
  // primaryColor,
  // secondaryColor,
  ...section
}: EcommerceHeroSectionProps) {
  return (
    <EcommerceHero
      badge={section.badge}
      title={section.title}
      subtitle={section.subtitle}
      description={section.description}
      primaryButton={section.primaryButton}
      secondaryButton={section.secondaryButton}
      heroImage={section.heroImage}
      backgroundColor={section.backgroundColor}
      titleColor={section.titleColor}
      subtitleColor={section.subtitleColor}
      descriptionColor={section.descriptionColor}
      layout={section.layout}
      showGlowEffects={section.showGlowEffects}
      fontFamily={section.fontFamily}
    />
  );
}
