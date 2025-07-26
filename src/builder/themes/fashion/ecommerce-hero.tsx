"use client";

import { FashionEcommerceHeroSection } from "@/types/builder";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface FashionEcommerceHeroProps extends FashionEcommerceHeroSection {
  showBadge?: boolean;
  showTitle?: boolean;
  showSubtitle?: boolean;
  showDescription?: boolean;
  showPrimaryButton?: boolean;
  showSecondaryButton?: boolean;
  showImage?: boolean;
  heroImageUpload?: string;
  className?: string;
}

export default function FashionEcommerceHero({
  badge = { text: "New Collection" },
  title = "Luxury Fashion Collection",
  subtitle,
  description = "Discover our exclusive collection of premium fashion pieces.",
  primaryButton = { text: "Shop Now", href: "/products" },
  secondaryButton = { text: "View Lookbook", href: "/lookbook" },
  heroImage,
  backgroundColor = "#000000",
  textColor = "#FFFFFF",
  titleColor,
  subtitleColor,
  descriptionColor,
  layout = "split",
  showGlowEffects = true,
  showBadge = true,
  showTitle = true,
  showSubtitle = true,
  showDescription = true,
  showPrimaryButton = true,
  showSecondaryButton = true,
  showImage = true,
  heroImageUpload,
  className = "",
}: FashionEcommerceHeroProps) {
  // Use specific colors if provided, otherwise fall back to textColor
  const finalTitleColor = titleColor || textColor;
  const finalSubtitleColor = subtitleColor || textColor;
  const finalDescriptionColor = descriptionColor || textColor;
  const finalBadgeColor = badge.color || "#EC4899";
  const finalBadgeTextColor = badge.textColor || "#FFFFFF";
  const finalPrimaryButtonBg = primaryButton.backgroundColor || "#EC4899";
  const finalPrimaryButtonText = primaryButton.textColor || "#FFFFFF";
  const finalSecondaryButtonBg =
    secondaryButton.backgroundColor || "transparent";
  const finalSecondaryButtonText = secondaryButton.textColor || "#EC4899";
  const finalSecondaryButtonBorder = secondaryButton.borderColor || "#EC4899";

  return (
    <section
      className={`relative py-20 px-6 ${className}`}
      style={{ backgroundColor, color: textColor }}
    >
      {/* Glow Effects */}
      {showGlowEffects && (
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
      )}

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`py-20 lg:py-32 ${
            layout === "split"
              ? "grid lg:grid-cols-2 gap-12 items-center"
              : "text-center"
          }`}
        >
          {/* Content */}
          <div className={layout === "centered" ? "max-w-3xl mx-auto" : ""}>
            {badge?.text && showBadge && (
              <div
                className="inline-flex items-center px-4 py-2 border rounded-full text-sm font-medium mb-6 backdrop-blur-sm"
                style={{
                  backgroundColor: finalBadgeColor,
                  color: finalBadgeTextColor,
                  borderColor: finalBadgeColor,
                }}
              >
                {badge.text}
              </div>
            )}

            {subtitle && showSubtitle && (
              <p
                className="text-sm font-medium tracking-wider uppercase mb-4"
                style={{ color: finalSubtitleColor }}
              >
                {subtitle}
              </p>
            )}

            {showTitle && (
              <h1
                className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 tracking-tight"
                style={{ color: finalTitleColor }}
              >
                {title}
              </h1>
            )}

            {description && showDescription && (
              <p
                className="text-lg mb-8 max-w-2xl mx-auto text-center"
                style={{ color: finalDescriptionColor }}
              >
                {description}
              </p>
            )}

            {(showPrimaryButton || showSecondaryButton) && (
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {showPrimaryButton && (
                  <Link href={primaryButton?.href || "/products"}>
                    <Button
                      className="border-0 px-8 py-6 text-lg font-medium group"
                      style={{
                        backgroundColor: finalPrimaryButtonBg,
                        color: finalPrimaryButtonText,
                      }}
                    >
                      {primaryButton?.text || "Shop Now"}
                      <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                )}

                {showSecondaryButton && (
                  <Link href={secondaryButton?.href || "/lookbook"}>
                    <Button
                      variant="outline"
                      className="px-8 py-6 text-lg font-medium"
                      style={{
                        backgroundColor: finalSecondaryButtonBg,
                        color: finalSecondaryButtonText,
                        borderColor: finalSecondaryButtonBorder,
                      }}
                    >
                      {secondaryButton?.text || "View Lookbook"}
                    </Button>
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Hero Image */}
          {layout === "split" && showImage && (
            <div className="relative">
              <div className="relative z-10">
                {heroImageUpload || heroImage?.src ? (
                  <Image
                    src={heroImageUpload || heroImage?.src || ""}
                    alt={heroImage?.alt || title}
                    width={heroImage?.width || 600}
                    height={heroImage?.height || 600}
                    className="w-full h-auto object-cover rounded-2xl shadow-2xl"
                  />
                ) : null}
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/20 to-purple-500/20 rounded-2xl blur-xl"></div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
