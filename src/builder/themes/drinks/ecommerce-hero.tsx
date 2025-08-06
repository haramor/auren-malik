import React from "react";
import { DrinksEcommerceHeroSection } from "@/types/builder";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - includes all the customizable properties this component supports
export const DRINKS_ECOMMERCE_HERO_EDITOR_CONFIG: EditorField[] = [
  // Content
  { type: 'text', key: 'badge.text', label: 'Badge Text', placeholder: 'NEW FLAVOR' },
  { type: 'text', key: 'title', label: 'Title', placeholder: 'Refreshing Energy' },
  { type: 'text', key: 'subtitle', label: 'Subtitle', placeholder: 'Premium Crafted Beverages' },
  { type: 'text', key: 'description', label: 'Description', multiline: true, rows: 3, placeholder: 'Discover the perfect blend of premium ingredients and sparkling refreshment.' },
  
  // Buttons
  { type: 'text', key: 'primaryButton.text', label: 'Primary Button Text', placeholder: 'SHOP NOW' },
  { type: 'linkPicker', key: 'primaryButton.href', label: 'Primary Button Link' },
  { type: 'text', key: 'secondaryButton.text', label: 'Secondary Button Text', placeholder: 'LEARN MORE' },
  { type: 'linkPicker', key: 'secondaryButton.href', label: 'Secondary Button Link' },
  
  // Image
  { type: 'image', key: 'heroImage', label: 'Hero Product Image', showAltText: true },
  
  // Layout
  { type: 'select', key: 'layout', label: 'Layout Style', options: [
    { value: 'split', label: 'Split (Image on side)' },
    { value: 'centered', label: 'Centered' }
  ]},
  
  // Visibility toggles
  { type: 'checkbox', key: 'showBadge', label: 'Show Badge', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showTitle', label: 'Show Title', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showSubtitle', label: 'Show Subtitle', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showDescription', label: 'Show Description', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showPrimaryButton', label: 'Show Primary Button', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showSecondaryButton', label: 'Show Secondary Button', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showHeroImage', label: 'Show Hero Image', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showGlowEffects', label: 'Show Glow Effects', group: 'Visual Effects', defaultValue: true },
  
  // Color customization (this component supports extensive color customization)
  { type: 'color', key: 'backgroundColor', label: 'Background Color', group: 'Colors', placeholder: '#1E3A8A' },
  { type: 'color', key: 'textColor', label: 'Default Text Color', group: 'Colors', placeholder: '#FFFFFF' },
  { type: 'color', key: 'titleColor', label: 'Title Color', group: 'Colors' },
  { type: 'color', key: 'subtitleColor', label: 'Subtitle Color', group: 'Colors', placeholder: '#FCD34D' },
  { type: 'color', key: 'descriptionColor', label: 'Description Color', group: 'Colors', placeholder: '#DBEAFE' },
  { type: 'color', key: 'badgeBackgroundColor', label: 'Badge Background', group: 'Badge Colors', placeholder: '#F6FF54' },
  { type: 'color', key: 'badgeTextColor', label: 'Badge Text', group: 'Badge Colors', placeholder: '#1E3A8A' },
  { type: 'color', key: 'primaryButtonColor', label: 'Primary Button Background', group: 'Button Colors', placeholder: '#FCD34D' },
  { type: 'color', key: 'primaryButtonTextColor', label: 'Primary Button Text', group: 'Button Colors', placeholder: '#1E3A8A' },
  { type: 'color', key: 'secondaryButtonColor', label: 'Secondary Button Border', group: 'Button Colors', placeholder: '#FFFFFF' },
  { type: 'color', key: 'secondaryButtonTextColor', label: 'Secondary Button Text', group: 'Button Colors', placeholder: '#FFFFFF' },
  { type: 'color', key: 'glowEffectColor1', label: 'Glow Effect Color 1', group: 'Glow Effects', placeholder: 'rgba(250, 204, 21, 0.2)' },
  { type: 'color', key: 'glowEffectColor2', label: 'Glow Effect Color 2', group: 'Glow Effects', placeholder: 'rgba(236, 72, 153, 0.2)' },
  { type: 'color', key: 'glowEffectColor3', label: 'Glow Effect Color 3', group: 'Glow Effects', placeholder: 'rgba(147, 197, 253, 0.1)' },
];

export default function DrinksEcommerceHero({
  badge = { text: "NEW FLAVOR", color: "#F6FF54" },
  title = "Refreshing Energy",
  subtitle = "Premium Crafted Beverages",
  description = "Discover the perfect blend of premium ingredients and sparkling refreshment. Naturally flavored, zero sugar, maximum enjoyment for every moment.",
  primaryButton = { text: "SHOP NOW", href: "/shop", variant: "default" },
  secondaryButton = { text: "LEARN MORE", href: "/about", variant: "outline" },
  heroImage = {
    src: "/api/placeholder/600/800",
    alt: "Upload your product image",
    width: 600,
    height: 800,
  },
  backgroundColor = "#1E3A8A",
  textColor = "#FFFFFF",
  layout = "split",
  showGlowEffects = true,
  showTitle = true,
  showBadge = true,
  showSubtitle = true,
  showDescription = true,
  showPrimaryButton = true,
  showSecondaryButton = true,
  showHeroImage = true,
  className = "",
  // Additional color customization props
  titleColor,
  subtitleColor,
  descriptionColor,
  badgeBackgroundColor,
  badgeTextColor,
  primaryButtonColor,
  primaryButtonTextColor,
  secondaryButtonColor,
  secondaryButtonTextColor,
  glowEffectColor1,
  glowEffectColor2,
  glowEffectColor3,
}: DrinksEcommerceHeroSection & { className?: string }) {
  return (
    <section
      className={`relative py-20 px-6 ${className}`}
      style={{ backgroundColor, color: textColor }}
    >
      {/* Background Effects */}
      {showGlowEffects && (
        <>
          <div
            className="absolute top-20 left-20 w-72 h-72 rounded-full blur-3xl"
            style={{
              backgroundColor: glowEffectColor1 || "rgba(250, 204, 21, 0.2)",
            }}
          ></div>
          <div
            className="absolute bottom-20 right-20 w-96 h-96 rounded-full blur-3xl"
            style={{
              backgroundColor: glowEffectColor2 || "rgba(236, 72, 153, 0.2)",
            }}
          ></div>
          <div
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full blur-3xl"
            style={{
              backgroundColor: glowEffectColor3 || "rgba(147, 197, 253, 0.1)",
            }}
          ></div>
        </>
      )}

      <div className="container mx-auto px-6 pt-8 pb-16 relative z-10">
        {layout === "split" ? (
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Content */}
            <div className="space-y-8">
              {showBadge && badge && (
                <Badge
                  variant="secondary"
                  className="font-bold uppercase tracking-wider px-4 py-2"
                  style={{
                    backgroundColor:
                      badgeBackgroundColor || badge.color || "#F6FF54",
                    color: badgeTextColor || "#1E3A8A",
                  }}
                >
                  {badge.text}
                </Badge>
              )}

              <div className="space-y-6">
                {showTitle && (
                  <h1
                    className="text-5xl lg:text-7xl font-bold tracking-normal leading-relaxed"
                    style={{ color: titleColor || textColor }}
                  >
                    {title}
                  </h1>
                )}

                {showSubtitle && subtitle && (
                  <h2
                    className="text-2xl lg:text-3xl font-medium"
                    style={{ color: subtitleColor || "#FCD34D" }}
                  >
                    {subtitle}
                  </h2>
                )}

                {showDescription && description && (
                  <p
                    className="text-lg lg:text-xl max-w-lg leading-relaxed font-normal"
                    style={{ color: descriptionColor || "#DBEAFE" }}
                  >
                    {description}
                  </p>
                )}
              </div>

              {(showPrimaryButton || showSecondaryButton) && (
                <div className="flex flex-col sm:flex-row gap-4">
                  {showPrimaryButton && primaryButton && (
                    <Button
                      asChild
                      size="lg"
                      className="font-semibold px-8 py-4 text-lg tracking-wide rounded-full"
                      style={{
                        backgroundColor:
                          primaryButtonColor ||
                          primaryButton.backgroundColor ||
                          "#FCD34D",
                        color:
                          primaryButtonTextColor ||
                          primaryButton.textColor ||
                          "#1E3A8A",
                        borderColor: primaryButton.borderColor || "transparent",
                      }}
                    >
                      <a href={primaryButton.href}>{primaryButton.text}</a>
                    </Button>
                  )}

                  {showSecondaryButton && secondaryButton && (
                    <Button
                      asChild
                      variant="outline"
                      size="lg"
                      className="font-semibold px-8 py-4 text-lg tracking-wide bg-transparent rounded-full"
                      style={{
                        borderColor:
                          secondaryButtonColor ||
                          secondaryButton.borderColor ||
                          "#FFFFFF",
                        color:
                          secondaryButtonTextColor ||
                          secondaryButton.textColor ||
                          "#FFFFFF",
                        backgroundColor:
                          secondaryButton.backgroundColor || "transparent",
                      }}
                    >
                      <a href={secondaryButton.href}>{secondaryButton.text}</a>
                    </Button>
                  )}
                </div>
              )}
            </div>

            {/* Hero Image */}
            {showHeroImage && heroImage && (
              <div className="flex justify-center lg:justify-end">
                <div className="relative">
                  {showGlowEffects && (
                    <div
                      className="absolute inset-0 rounded-3xl blur-2xl transform scale-110"
                      style={{
                        background: `linear-gradient(to top, ${
                          glowEffectColor1 || "rgba(250, 204, 21, 0.3)"
                        } 0%, ${
                          glowEffectColor2 || "rgba(236, 72, 153, 0.3)"
                        } 100%)`,
                      }}
                    ></div>
                  )}
                  <Image
                    src={heroImage.src}
                    alt={heroImage.alt}
                    width={heroImage.width || 600}
                    height={heroImage.height || 800}
                    className="relative z-10 max-w-sm lg:max-w-md xl:max-w-lg h-auto object-contain transform hover:scale-105 transition-transform duration-500"
                    unoptimized={heroImage.src.includes("api/placeholder")}
                  />
                </div>
              </div>
            )}
          </div>
        ) : (
          // Centered layout
          <div className="text-center max-w-4xl mx-auto space-y-8">
            {showBadge && badge && (
              <Badge
                variant="secondary"
                className="font-bold uppercase tracking-wider px-4 py-2"
                style={{
                  backgroundColor:
                    badgeBackgroundColor || badge.color || "#F6FF54",
                  color: badgeTextColor || "#1E3A8A",
                }}
              >
                {badge.text}
              </Badge>
            )}

            <div className="space-y-6">
              {showTitle && (
                <h1
                  className="text-5xl lg:text-8xl font-bold tracking-normal leading-relaxed"
                  style={{ color: titleColor || textColor }}
                >
                  {title}
                </h1>
              )}

              {showSubtitle && subtitle && (
                <h2
                  className="text-2xl lg:text-4xl font-medium"
                  style={{ color: subtitleColor || "#FCD34D" }}
                >
                  {subtitle}
                </h2>
              )}

              {showDescription && description && (
                <p
                  className="text-lg lg:text-2xl max-w-3xl mx-auto leading-relaxed font-normal"
                  style={{ color: descriptionColor || "#DBEAFE" }}
                >
                  {description}
                </p>
              )}
            </div>

            {(showPrimaryButton || showSecondaryButton) && (
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {showPrimaryButton && primaryButton && (
                  <Button
                    asChild
                    size="lg"
                    className="font-semibold px-8 py-4 text-lg tracking-wide rounded-full"
                    style={{
                      backgroundColor:
                        primaryButtonColor ||
                        primaryButton.backgroundColor ||
                        "#FCD34D",
                      color:
                        primaryButtonTextColor ||
                        primaryButton.textColor ||
                        "#1E3A8A",
                      borderColor: primaryButton.borderColor || "transparent",
                    }}
                  >
                    <a href={primaryButton.href}>{primaryButton.text}</a>
                  </Button>
                )}

                {showSecondaryButton && secondaryButton && (
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="font-semibold px-8 py-4 text-lg tracking-wide bg-transparent rounded-full"
                    style={{
                      borderColor:
                        secondaryButtonColor ||
                        secondaryButton.borderColor ||
                        "#FFFFFF",
                      color:
                        secondaryButtonTextColor ||
                        secondaryButton.textColor ||
                        "#FFFFFF",
                      backgroundColor:
                        secondaryButton.backgroundColor || "transparent",
                    }}
                  >
                    <a href={secondaryButton.href}>{secondaryButton.text}</a>
                  </Button>
                )}
              </div>
            )}

            {showHeroImage && heroImage && (
              <div className="flex justify-center mt-12">
                <div className="relative">
                  {showGlowEffects && (
                    <div
                      className="absolute inset-0 rounded-3xl blur-2xl transform scale-110"
                      style={{
                        background: `linear-gradient(to top, ${
                          glowEffectColor1 || "rgba(250, 204, 21, 0.3)"
                        } 0%, ${
                          glowEffectColor2 || "rgba(236, 72, 153, 0.3)"
                        } 100%)`,
                      }}
                    ></div>
                  )}
                  <Image
                    src={heroImage.src}
                    alt={heroImage.alt}
                    width={heroImage.width || 600}
                    height={heroImage.height || 800}
                    className="relative z-10 max-w-sm lg:max-w-lg h-auto object-contain transform hover:scale-105 transition-transform duration-500"
                    unoptimized={heroImage.src.includes("api/placeholder")}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
