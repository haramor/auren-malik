"use client";

import { PerformanceEcommerceHeroSection } from "@/types/builder";
import { Button } from "@/components/ui/button";
import Image from "next/image";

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
  },
  layout = "split",
  backgroundColor = "#000000",
  textColor = "#FFFFFF",
  showBadge = true,
  showTitle = true,
  showSubtitle = true,
  showDescription = true,
  showPrimaryButton = true,
  showSecondaryButton = true,
  showImage = true,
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

      <div className="max-w-7xl mx-auto relative z-10">
        {layout === "split" ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Content */}
            <div className="space-y-8">
              {/* Badge */}
              {badge && showBadge && (
                <div className="inline-block">
                  <span className="px-4 py-2 text-xs font-bold tracking-wider uppercase border border-white/30 rounded-full">
                    {badge.text}
                  </span>
                </div>
              )}

              {/* Title */}
              {(showTitle || showSubtitle) && (
                <div className="space-y-4">
                  {showTitle && (
                    <h1 className="text-5xl lg:text-7xl font-black uppercase tracking-tight leading-none">
                      {title}
                    </h1>
                  )}
                  {showSubtitle && (
                    <h2 className="text-xl lg:text-2xl font-medium text-gray-300 uppercase tracking-wide">
                      {subtitle}
                    </h2>
                  )}
                </div>
              )}

              {/* Description */}
              {showDescription && (
                <p className="text-lg text-gray-300 max-w-md leading-relaxed">
                  {description}
                </p>
              )}

              {/* Buttons */}
              {(showPrimaryButton || showSecondaryButton) && (
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  {showPrimaryButton && (
                    <Button
                      asChild
                      className="bg-white text-black hover:bg-gray-200 font-bold py-6 px-8 text-lg uppercase tracking-wide"
                    >
                      <a href={primaryButton.href}>{primaryButton.text}</a>
                    </Button>
                  )}
                  {showSecondaryButton && (
                    <Button
                      asChild
                      variant="outline"
                      className="border-white text-white bg-transparent hover:bg-white hover:text-black font-bold py-6 px-8 text-lg uppercase tracking-wide"
                    >
                      <a href={secondaryButton.href}>{secondaryButton.text}</a>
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
                <span className="px-4 py-2 text-xs font-bold tracking-wider uppercase border border-white/30 rounded-full">
                  {badge.text}
                </span>
              </div>
            )}

            {/* Title */}
            {(showTitle || showSubtitle) && (
              <div className="space-y-4">
                {showTitle && (
                  <h1 className="text-5xl lg:text-7xl font-black uppercase tracking-tight leading-none">
                    {title}
                  </h1>
                )}
                {showSubtitle && (
                  <h2 className="text-xl lg:text-2xl font-medium text-gray-300 uppercase tracking-wide">
                    {subtitle}
                  </h2>
                )}
              </div>
            )}

            {/* Description */}
            {showDescription && (
              <p className="text-lg text-gray-300 max-w-2xl mx-auto leading-relaxed">
                {description}
              </p>
            )}

            {/* Buttons */}
            {(showPrimaryButton || showSecondaryButton) && (
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                {showPrimaryButton && (
                  <Button
                    asChild
                    className="bg-white text-black hover:bg-gray-200 font-bold py-6 px-8 text-lg uppercase tracking-wide"
                  >
                    <a href={primaryButton.href}>{primaryButton.text}</a>
                  </Button>
                )}
                {showSecondaryButton && (
                  <Button
                    asChild
                    variant="outline"
                    className="border-white text-white bg-transparent hover:bg-white hover:text-black font-bold py-6 px-8 text-lg uppercase tracking-wide"
                  >
                    <a href={secondaryButton.href}>{secondaryButton.text}</a>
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
