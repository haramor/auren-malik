"use client";

import { SkincareEcommerceHeroSection } from "@/types/builder";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const SKINCARE_ECOMMERCE_HERO_EDITOR_CONFIG: EditorField[] = [
  // Content
  { type: 'text', key: 'badge.text', label: 'Badge Text', placeholder: 'New Arrival' },
  { type: 'text', key: 'title', label: 'Title', placeholder: 'Radiant Skincare Collection' },
  { type: 'text', key: 'subtitle', label: 'Subtitle' },
  { type: 'text', key: 'description', label: 'Description', multiline: true, rows: 2, placeholder: 'Discover our exclusive collection of premium skincare essentials.' },
  { type: 'image', key: 'heroImage.src', label: 'Hero Image' },
  
  // Primary Button
  { type: 'text', key: 'primaryButton.text', label: 'Primary Button Text', placeholder: 'Shop Now', group: 'Primary Button' },
  { type: 'linkPicker', key: 'primaryButton.href', label: 'Primary Button Link', group: 'Primary Button' },
  
  // Secondary Button
  { type: 'text', key: 'secondaryButton.text', label: 'Secondary Button Text', placeholder: 'Learn More', group: 'Secondary Button' },
  { type: 'linkPicker', key: 'secondaryButton.href', label: 'Secondary Button Link', group: 'Secondary Button' },
  
  // Layout
  { type: 'select', key: 'layout', label: 'Layout', options: [
    { value: 'centered', label: 'Centered' },
    { value: 'split', label: 'Split' }
  ], group: 'Layout' },
  
  // Colors (this component supports color customization)
  { type: 'color', key: 'backgroundColor', label: 'Background Color', group: 'Colors' },
  { type: 'color', key: 'textColor', label: 'Text Color', group: 'Colors' },
  { type: 'color', key: 'primaryButtonColor', label: 'Primary Button Color', group: 'Colors' },
  { type: 'color', key: 'secondaryButtonColor', label: 'Secondary Button Color', group: 'Colors' },
  { type: 'color', key: 'badgeBackgroundColor', label: 'Badge Background Color', group: 'Colors' },
  { type: 'color', key: 'badgeTextColor', label: 'Badge Text Color', group: 'Colors' },
  
  // Visibility toggles
  { type: 'checkbox', key: 'showBadge', label: 'Show Badge', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showTitle', label: 'Show Title', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showSubtitle', label: 'Show Subtitle', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showDescription', label: 'Show Description', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showPrimaryButton', label: 'Show Primary Button', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showSecondaryButton', label: 'Show Secondary Button', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showImage', label: 'Show Hero Image', group: 'Visibility', defaultValue: true },
];
import { Button } from "@/components/ui/button";
import { ArrowRight, Leaf } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface SkincareEcommerceHeroProps extends SkincareEcommerceHeroSection {
  showBadge?: boolean;
  showTitle?: boolean;
  showSubtitle?: boolean;
  showDescription?: boolean;
  showPrimaryButton?: boolean;
  showSecondaryButton?: boolean;
  showImage?: boolean;
  heroImageUpload?: string;
  className?: string;
  // Additional color props for better customization
  primaryButtonColor?: string;
  secondaryButtonColor?: string;
  badgeBackgroundColor?: string;
  badgeTextColor?: string;
}

export default function SkincareEcommerceHero({
  badge = { text: "New Arrival" },
  title = "Radiant Skincare Collection",
  subtitle,
  description = "Discover our exclusive collection of premium skincare essentials.",
  primaryButton = { text: "Shop Now", href: "/products" },
  secondaryButton = { text: "Learn More", href: "/about" },
  heroImage,
  backgroundColor = "#F0FDF4",
  textColor = "#1F2937",
  layout = "split",
  showBadge = true,
  showTitle = true,
  showSubtitle = true,
  showDescription = true,
  showPrimaryButton = true,
  showSecondaryButton = true,
  showImage = true,
  heroImageUpload,
  className = "",
  primaryButtonColor,
  secondaryButtonColor,
  badgeBackgroundColor,
  badgeTextColor,
}: SkincareEcommerceHeroProps) {
  return (
    <section
      className={`relative py-20 px-6 ${className}`}
      style={{ backgroundColor, color: textColor }}
    >
      {/* Subtle background elements */}
      <div className="absolute inset-0">
        <div className="absolute top-0 right-0 w-96 h-96 bg-green-100/50 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-green-200/30 rounded-full blur-3xl"></div>
      </div>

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
                className="inline-flex items-center px-4 py-2 border rounded-full text-sm font-medium mb-6"
                style={{
                  backgroundColor:
                    badgeBackgroundColor || badge?.color || "#DCFCE7",
                  color: badgeTextColor || "#166534",
                  borderColor:
                    badgeBackgroundColor || badge?.color || "#BBF7D0",
                }}
              >
                <Leaf className="w-4 h-4 mr-2" />
                {badge.text}
              </div>
            )}

            {subtitle && showSubtitle && (
              <p
                className="text-sm font-semibold tracking-wider uppercase mb-4"
                style={{ color: textColor }}
              >
                {subtitle}
              </p>
            )}

            {showTitle && (
              <h1
                className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 tracking-tight"
                style={{ color: textColor }}
              >
                {title}
              </h1>
            )}

            {description && showDescription && (
              <p
                className="text-lg mb-8 max-w-2xl leading-relaxed"
                style={{ color: textColor }}
              >
                {description}
              </p>
            )}

            {(showPrimaryButton || showSecondaryButton) && (
              <div className="flex flex-col sm:flex-row gap-4">
                {showPrimaryButton && (
                  <Link href={primaryButton?.href || "/products"}>
                    <Button
                      className="border-0 px-8 py-6 text-lg font-medium rounded-2xl group"
                      style={{
                        backgroundColor: primaryButtonColor || "#059669",
                        color: "#FFFFFF",
                      }}
                    >
                      {primaryButton?.text || "Shop Now"}
                      <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                )}

                {showSecondaryButton && (
                  <Link href={secondaryButton?.href || "/about"}>
                    <Button
                      variant="outline"
                      className="px-8 py-6 text-lg font-medium rounded-2xl"
                      style={{
                        borderColor: secondaryButtonColor || "#059669",
                        color: secondaryButtonColor || "#059669",
                        backgroundColor: "transparent",
                      }}
                    >
                      {secondaryButton?.text || "Learn More"}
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
                    className="w-full h-auto object-cover rounded-3xl shadow-xl"
                  />
                ) : null}
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-green-200/30 to-green-300/20 rounded-3xl blur-xl"></div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
