import React from "react";
import { DrinksEcommerceHeroSection } from "@/types/builder";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";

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
