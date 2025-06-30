"use client";

import { SkincareEcommerceHeroSection } from "@/types/builder";
import { Button } from "@/components/ui/button";
import { ArrowRight, Leaf } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface SkincareEcommerceHeroProps extends SkincareEcommerceHeroSection {
  isPreview?: boolean;
  primaryColor?: string;
  secondaryColor?: string;
  className?: string;
}

export default function SkincareEcommerceHero({
  badge,
  title,
  subtitle,
  description,
  primaryButton,
  secondaryButton,
  heroImage,
  backgroundColor = "bg-green-50",
  textColor = "text-gray-800",
  layout = "split",
  // showGlowEffects = false,
  // isPreview = false,
  // primaryColor,
  // secondaryColor,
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
            {badge && (
              <div className="inline-flex items-center px-4 py-2 bg-green-100 border border-green-200 rounded-full text-green-700 text-sm font-medium mb-6">
                <Leaf className="w-4 h-4 mr-2" />
                {badge.text}
              </div>
            )}

            {subtitle && (
              <p className="text-green-600 text-sm font-semibold tracking-wider uppercase mb-4">
                {subtitle}
              </p>
            )}

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 tracking-tight text-gray-900">
              {title}
            </h1>

            {description && (
              <p className="text-gray-600 text-lg mb-8 max-w-2xl leading-relaxed">
                {description}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-4">
              {primaryButton && (
                <Link href={primaryButton.href}>
                  <Button
                    variant={primaryButton.variant || "default"}
                    className="bg-green-600 hover:bg-green-700 text-white border-0 px-8 py-6 text-lg font-medium rounded-2xl group"
                  >
                    {primaryButton.text}
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              )}

              {secondaryButton && (
                <Link href={secondaryButton.href}>
                  <Button
                    variant="outline"
                    className="border-green-600 text-green-600 hover:bg-green-50 px-8 py-6 text-lg font-medium rounded-2xl"
                  >
                    {secondaryButton.text}
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Hero Image */}
          {heroImage && layout === "split" && (
            <div className="relative">
              <div className="relative z-10">
                <Image
                  src={heroImage.src}
                  alt={heroImage.alt}
                  width={heroImage.width || 600}
                  height={heroImage.height || 600}
                  className="w-full h-auto object-cover rounded-3xl shadow-xl"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-green-200/30 to-green-300/20 rounded-3xl blur-xl"></div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
