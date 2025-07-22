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
  backgroundColor = "bg-black",
  textColor = "text-white",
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
  return (
    <section
      className={`${backgroundColor} ${textColor} relative overflow-hidden ${className}`}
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
              <div className="inline-flex items-center px-4 py-2 bg-pink-500/20 border border-pink-500/30 rounded-full text-pink-300 text-sm font-medium mb-6 backdrop-blur-sm">
                {badge.text}
              </div>
            )}

            {subtitle && showSubtitle && (
              <p className="text-pink-400 text-sm font-medium tracking-wider uppercase mb-4">
                {subtitle}
              </p>
            )}

            {showTitle && (
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 tracking-tight">
                {title}
              </h1>
            )}

            {description && showDescription && (
              <p className="text-gray-300 text-lg mb-8 max-w-2xl">
                {description}
              </p>
            )}

            {(showPrimaryButton || showSecondaryButton) && (
              <div className="flex flex-col sm:flex-row gap-4">
                {showPrimaryButton && (
                  <Link href={primaryButton?.href || "/products"}>
                    <Button className="bg-pink-500 hover:bg-pink-600 text-white border-0 px-8 py-6 text-lg font-medium group">
                      {primaryButton?.text || "Shop Now"}
                      <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                )}

                {showSecondaryButton && (
                  <Link href={secondaryButton?.href || "/lookbook"}>
                    <Button
                      variant="outline"
                      className="border-pink-500 text-pink-400 hover:bg-pink-500/10 px-8 py-6 text-lg font-medium"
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
                {heroImageUpload || (heroImage?.src) ? (
                  <Image
                    src={heroImageUpload || heroImage?.src || ""}
                    alt={heroImage?.alt || title}
                    width={heroImage?.width || 600}
                    height={heroImage?.height || 600}
                    className="w-full h-auto object-cover rounded-2xl shadow-2xl"
                  />
                ) : (
                  <div className="w-full aspect-[3/4] bg-gradient-to-br from-pink-900/20 via-purple-900/20 to-black rounded-2xl shadow-2xl flex items-center justify-center border border-pink-500/20">
                    <div className="text-center text-pink-400">
                      <div className="text-6xl mb-4">👗</div>
                      <p className="text-lg font-semibold">Fashion Hero Image</p>
                      <p className="text-sm opacity-75">Upload an image to customize</p>
                    </div>
                  </div>
                )}
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/20 to-purple-500/20 rounded-2xl blur-xl"></div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
