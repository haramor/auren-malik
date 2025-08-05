"use client";

import { PerformanceEcommerceHeroSection } from "@/types/builder";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const PERFORMANCE_ECOMMERCE_HERO_EDITOR_CONFIG: EditorField[] = [
  // Content
  { type: 'text', key: 'badge.text', label: 'Badge Text', placeholder: 'NEW COLLECTION' },
  { type: 'text', key: 'title', label: 'Title', placeholder: 'UNLOCK YOUR POTENTIAL' },
  { type: 'text', key: 'subtitle', label: 'Subtitle', placeholder: 'Performance Apparel' },
  { type: 'text', key: 'description', label: 'Description', multiline: true, rows: 2, placeholder: 'Elevate your training with premium athletic wear designed for peak performance.' },
  { type: 'image', key: 'heroImage.src', label: 'Hero Image' },
  
  // Primary Button
  { type: 'text', key: 'primaryButton.text', label: 'Primary Button Text', placeholder: 'SHOP NOW', group: 'Primary Button' },
  { type: 'linkPicker', key: 'primaryButton.href', label: 'Primary Button Link', group: 'Primary Button' },
  
  // Secondary Button
  { type: 'text', key: 'secondaryButton.text', label: 'Secondary Button Text', placeholder: 'EXPLORE', group: 'Secondary Button' },
  { type: 'linkPicker', key: 'secondaryButton.href', label: 'Secondary Button Link', group: 'Secondary Button' },
  { type: 'color', key: 'secondaryButton.backgroundColor', label: 'Secondary Button Background', group: 'Secondary Button' },
  { type: 'color', key: 'secondaryButton.textColor', label: 'Secondary Button Text Color', group: 'Secondary Button' },
  { type: 'color', key: 'secondaryButton.borderColor', label: 'Secondary Button Border Color', group: 'Secondary Button' },
  
  // Layout
  { type: 'select', key: 'layout', label: 'Layout', options: [
    { value: 'centered', label: 'Centered' },
    { value: 'split', label: 'Split' }
  ], group: 'Layout' },
  
  // Colors
  { type: 'color', key: 'backgroundColor', label: 'Background Color', group: 'Colors' },
  { type: 'color', key: 'textColor', label: 'Text Color', group: 'Colors' },
  { type: 'color', key: 'titleColor', label: 'Title Color', group: 'Colors' },
  { type: 'color', key: 'subtitleColor', label: 'Subtitle Color', group: 'Colors' },
  { type: 'color', key: 'descriptionColor', label: 'Description Color', group: 'Colors' },
  { type: 'color', key: 'badge.color', label: 'Badge Color', group: 'Colors' },
  
  // Visibility toggles
  { type: 'checkbox', key: 'showBadge', label: 'Show Badge', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showTitle', label: 'Show Title', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showSubtitle', label: 'Show Subtitle', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showDescription', label: 'Show Description', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showPrimaryButton', label: 'Show Primary Button', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showSecondaryButton', label: 'Show Secondary Button', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showImage', label: 'Show Hero Image', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showGlowEffects', label: 'Show Glow Effects', group: 'Effects', defaultValue: false },
];

export default function PerformanceEcommerceHero({
  title = "UNLOCK YOUR POTENTIAL",
  subtitle = "Performance Apparel",
  description = "Elevate your training with premium athletic wear designed for peak performance.",
  badge = {
    text: "NEW COLLECTION",
    color: "#FFFFFF",
  },
  primaryButton = {
    text: "SHOP NOW",
    href: "/products",
  },
  secondaryButton = {
    text: "EXPLORE",
    href: "/collections",
    variant: "outline",
    backgroundColor: "transparent",
    textColor: "#FFFFFF",
    borderColor: "#FFFFFF",
  },
  layout = "split",
  backgroundColor = "#000000",
  textColor = "#FFFFFF",
  titleColor = "#FFFFFF",
  subtitleColor = "#D1D5DB",
  descriptionColor = "#D1D5DB",
  showBadge = true,
  showTitle = true,
  showSubtitle = true,
  showDescription = true,
  showPrimaryButton = true,
  showSecondaryButton = true,
  showImage = true,
  showGlowEffects = false,
  heroImage,
  className = "",
}: PerformanceEcommerceHeroSection & {
  showBadge?: boolean;
  showTitle?: boolean;
  showSubtitle?: boolean;
  showDescription?: boolean;
  showPrimaryButton?: boolean;
  showSecondaryButton?: boolean;
  showImage?: boolean;
  showGlowEffects?: boolean;
  titleColor?: string;
  subtitleColor?: string;
  descriptionColor?: string;
  className?: string;
}) {
  return (
    <section
      className={`relative py-20 px-6 ${className}`}
      style={{ backgroundColor, color: textColor }}
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        ></div>
      </div>

      {/* Glow Effects */}
      {showGlowEffects && (
        <>
          {/* Main glow orb */}
          <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-blue-500/20 via-purple-500/10 to-transparent rounded-full blur-3xl animate-pulse"></div>
          {/* Secondary glow */}
          <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-gradient-to-br from-pink-500/15 via-orange-500/10 to-transparent rounded-full blur-2xl animate-pulse"></div>
          {/* Accent glow */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-gradient-to-t from-cyan-400/20 to-transparent rounded-full blur-xl animate-bounce"></div>
        </>
      )}

      <div className="max-w-7xl mx-auto relative z-10">
        {layout === "split" ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Content */}
            <div className="space-y-8">
              {/* Badge */}
              {badge && showBadge && (
                <div className="inline-block">
                  <span 
                    className="px-4 py-2 text-xs font-bold tracking-wider uppercase border rounded-full"
                    style={{
                      backgroundColor: badge.color || "#FFFFFF",
                      color: badge.textColor || "#000000",
                      borderColor: badge.textColor || "#000000"
                    }}
                  >
                    {badge.text}
                  </span>
                </div>
              )}

              {/* Title */}
              {(showTitle || showSubtitle) && (
                <div className="space-y-4">
                  {showTitle && (
                    <h1 
                      className="text-5xl lg:text-7xl font-black uppercase tracking-tight leading-none"
                      style={{ color: titleColor || "#FFFFFF" }}
                    >
                      {title}
                    </h1>
                  )}
                  {showSubtitle && (
                    <h2 
                      className="text-xl lg:text-2xl font-medium uppercase tracking-wide"
                      style={{ color: subtitleColor || "#D1D5DB" }}
                    >
                      {subtitle}
                    </h2>
                  )}
                </div>
              )}

              {/* Description */}
              {showDescription && (
                <p 
                  className="text-lg max-w-md leading-relaxed"
                  style={{ color: descriptionColor || "#D1D5DB" }}
                >
                  {description}
                </p>
              )}

              {/* Buttons */}
              {(showPrimaryButton || showSecondaryButton) && (
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  {showPrimaryButton && (
                    <Button
                      asChild
                      variant={primaryButton.variant || "default"}
                      className="font-bold py-6 px-8 text-lg uppercase tracking-wide"
                      style={{
                        backgroundColor: primaryButton.backgroundColor,
                        color: primaryButton.textColor,
                        borderColor: primaryButton.borderColor
                      }}
                    >
                      <Link href={primaryButton.href || "#"}>{primaryButton.text}</Link>
                    </Button>
                  )}
                  {showSecondaryButton && (
                    <Button
                      asChild
                      variant={secondaryButton.variant || "outline"}
                      className="font-bold py-6 px-8 text-lg uppercase tracking-wide"
                      style={{
                        backgroundColor: secondaryButton.backgroundColor || "transparent",
                        color: secondaryButton.textColor || "#FFFFFF",
                        borderColor: secondaryButton.borderColor || "#FFFFFF",
                        // Force override component styles
                        '--button-color': secondaryButton.textColor || "#FFFFFF"
                      } as React.CSSProperties}
                    >
                      <Link 
                        href={secondaryButton.href || "#"}
                        style={{ 
                          color: secondaryButton.textColor || "#FFFFFF",
                          textDecoration: 'none'
                        }}
                      >
                        {secondaryButton.text}
                      </Link>
                    </Button>
                  )}
                </div>
              )}
            </div>

            {/* Image/Visual */}
            {showImage && (
              <div className="relative">
                <div className="aspect-square bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg flex items-center justify-center overflow-hidden">
                  {heroImage ? (
                    <Image
                      src={
                        typeof heroImage === "string"
                          ? heroImage
                          : heroImage.src
                      }
                      alt="Hero"
                      width={500}
                      height={500}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center text-gray-400">
                      <svg
                        className="w-24 h-24 mx-auto mb-4"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                      </svg>
                      <p className="text-sm uppercase tracking-wide">
                        Hero Image
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center space-y-8">
            {/* Badge */}
            {badge && showBadge && (
              <div className="inline-block">
                <span 
                  className="px-4 py-2 text-xs font-bold tracking-wider uppercase border rounded-full"
                  style={{
                    backgroundColor: badge.color || "#FFFFFF",
                    color: badge.textColor || "#000000",
                    borderColor: badge.textColor || "#000000"
                  }}
                >
                  {badge.text}
                </span>
              </div>
            )}

            {/* Title */}
            {(showTitle || showSubtitle) && (
              <div className="space-y-4">
                {showTitle && (
                  <h1 
                    className="text-5xl lg:text-7xl font-black uppercase tracking-tight leading-none"
                    style={{ color: titleColor || "#FFFFFF" }}
                  >
                    {title}
                  </h1>
                )}
                {showSubtitle && (
                  <h2 
                    className="text-xl lg:text-2xl font-medium uppercase tracking-wide"
                    style={{ color: subtitleColor || "#D1D5DB" }}
                  >
                    {subtitle}
                  </h2>
                )}
              </div>
            )}

            {/* Description */}
            {showDescription && (
              <p 
                className="text-lg max-w-2xl mx-auto leading-relaxed"
                style={{ color: descriptionColor || "#D1D5DB" }}
              >
                {description}
              </p>
            )}

            {/* Buttons */}
            {(showPrimaryButton || showSecondaryButton) && (
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                {showPrimaryButton && (
                  <Button
                    asChild
                    variant={primaryButton.variant || "default"}
                    className="font-bold py-6 px-8 text-lg uppercase tracking-wide"
                    style={{
                      backgroundColor: primaryButton.backgroundColor,
                      color: primaryButton.textColor,
                      borderColor: primaryButton.borderColor
                    }}
                  >
                    <Link href={primaryButton.href || "#"}>{primaryButton.text}</Link>
                  </Button>
                )}
                {showSecondaryButton && (
                  <Button
                    asChild
                    variant={secondaryButton.variant || "outline"}
                    className="font-bold py-6 px-8 text-lg uppercase tracking-wide"
                    style={{
                      backgroundColor: secondaryButton.backgroundColor || "transparent",
                      color: secondaryButton.textColor || "#FFFFFF",
                      borderColor: secondaryButton.borderColor || "#FFFFFF",
                      // Force override component styles
                      '--button-color': secondaryButton.textColor || "#FFFFFF"
                    } as React.CSSProperties}
                  >
                    <Link 
                      href={secondaryButton.href || "#"}
                      style={{ 
                        color: secondaryButton.textColor || "#FFFFFF",
                        textDecoration: 'none'
                      }}
                    >
                      {secondaryButton.text}
                    </Link>
                  </Button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
