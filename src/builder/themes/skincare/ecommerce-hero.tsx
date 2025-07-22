"use client";

import { SkincareEcommerceHeroSection } from "@/types/builder";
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
}

export default function SkincareEcommerceHero({
  badge = { text: "New Arrival" },
  title = "Radiant Skincare Collection",
  subtitle,
  description = "Discover our exclusive collection of premium skincare essentials.",
  primaryButton = { text: "Shop Now", href: "/products" },
  secondaryButton = { text: "Learn More", href: "/about" },
  heroImage,
  backgroundColor = "bg-green-50",
  textColor = "text-gray-800",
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
}: SkincareEcommerceHeroProps) {
  return (
    <section
      className={`${backgroundColor} ${textColor} relative overflow-hidden ${className}`}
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
              <div className="inline-flex items-center px-4 py-2 bg-green-100 border border-green-200 rounded-full text-green-700 text-sm font-medium mb-6">
                <Leaf className="w-4 h-4 mr-2" />
                {badge.text}
              </div>
            )}

            {subtitle && showSubtitle && (
              <p className="text-green-600 text-sm font-semibold tracking-wider uppercase mb-4">
                {subtitle}
              </p>
            )}

            {showTitle && (
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 tracking-tight text-gray-900">
                {title}
              </h1>
            )}

            {description && showDescription && (
              <p className="text-gray-600 text-lg mb-8 max-w-2xl leading-relaxed">
                {description}
              </p>
            )}

            {(showPrimaryButton || showSecondaryButton) && (
              <div className="flex flex-col sm:flex-row gap-4">
                {showPrimaryButton && (
                  <Link href={primaryButton?.href || "/products"}>
                    <Button className="bg-green-600 hover:bg-green-700 text-white border-0 px-8 py-6 text-lg font-medium rounded-2xl group">
                      {primaryButton?.text || "Shop Now"}
                      <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                )}

                {showSecondaryButton && (
                  <Link href={secondaryButton?.href || "/about"}>
                    <Button
                      variant="outline"
                      className="border-green-600 text-green-600 hover:bg-green-50 px-8 py-6 text-lg font-medium rounded-2xl"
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
                {heroImageUpload || (heroImage?.src) ? (
                  <Image
                    src={heroImageUpload || heroImage?.src || ""}
                    alt={heroImage?.alt || title}
                    width={heroImage?.width || 600}
                    height={heroImage?.height || 600}
                    className="w-full h-auto object-cover rounded-3xl shadow-xl"
                  />
                ) : (
                  <div className="w-full aspect-square bg-gradient-to-br from-green-100 via-green-50 to-white rounded-3xl shadow-xl flex items-center justify-center">
                    <div className="text-center text-green-600">
                      <div className="text-6xl mb-4">🧴</div>
                      <p className="text-lg font-semibold">Skincare Hero Image</p>
                      <p className="text-sm opacity-75">Upload an image to customize</p>
                    </div>
                  </div>
                )}
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-green-200/30 to-green-300/20 rounded-3xl blur-xl"></div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
