"use client";

import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export interface EcommerceHeroProps {
  badge?: {
    text: string;
    variant?: "default" | "secondary" | "destructive" | "outline";
    color?: string;
  };
  title: string;
  subtitle?: string;
  description?: string;
  primaryButton?: {
    text: string;
    href: string;
    variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  };
  secondaryButton?: {
    text: string;
    href: string;
    variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  };
  heroImage?: {
    src: string;
    alt: string;
    width?: number;
    height?: number;
  };
  backgroundColor?: string;
  textColor?: string;
  layout?: "centered" | "split";
  showGlowEffects?: boolean;
  className?: string;
}

export default function EcommerceHero({
  badge,
  title,
  subtitle,
  description,
  primaryButton,
  secondaryButton,
  heroImage,
  backgroundColor = "bg-gray-950",
  textColor = "text-gray-50",
  layout = "split",
  showGlowEffects = true,
  className = "",
}: EcommerceHeroProps) {
  const glowElements = showGlowEffects && (
    <>
      <div className="absolute -bottom-32 -right-32 w-[500px] h-96 bg-blue-400/10 rounded-full blur-2xl"></div>
      <div className="absolute -top-48 -left-48 size-[500px] bg-blue-300/10 rounded-full blur-2xl"></div>
    </>
  );

  if (layout === "centered") {
    return (
      <section className={`relative ${backgroundColor} py-20 ${textColor} overflow-hidden ${className}`}>
        {glowElements}
        <div className="w-full max-w-[1500px] mx-auto px-8 md:px-16 lg:px-24 xl:px-32 relative z-10">
          <div className="text-center space-y-6 max-w-4xl mx-auto">
            {badge && (
              <span className={`inline-block px-3 py-1 text-sm rounded-full bg-blue-500 text-white w-fit mx-auto ${badge.color ? `bg-${badge.color}` : ''}`}>
                {badge.text}
              </span>
            )}
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              {title}
            </h1>
            {subtitle && (
              <h2 className="text-2xl md:text-3xl font-semibold text-gray-300">
                {subtitle}
              </h2>
            )}
            {description && (
              <p className="text-xl text-gray-400 leading-relaxed max-w-2xl mx-auto">
                {description}
              </p>
            )}
            <div className="!mt-12 flex flex-col sm:flex-row gap-4 justify-center">
              {primaryButton && (
                <Button
                  size="lg"
                  variant={primaryButton.variant || "default"}
                  className="bg-gray-50 text-gray-900 hover:bg-gray-200"
                  asChild
                >
                  <Link href={primaryButton.href}>
                    {primaryButton.text} <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              )}
              {secondaryButton && (
                <Button
                  size="lg"
                  variant={secondaryButton.variant || "outline"}
                  asChild
                >
                  <Link href={secondaryButton.href}>
                    {secondaryButton.text}
                  </Link>
                </Button>
              )}
            </div>
            {heroImage?.src && heroImage.src.trim() && (
              <div className="!mt-16 relative max-w-[400px] mx-auto">
                <Image
                  src={heroImage.src}
                  alt={heroImage.alt}
                  width={heroImage.width || 400}
                  height={heroImage.height || 400}
                  className="w-full h-auto"
                />
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={`relative ${backgroundColor} py-20 ${textColor} overflow-hidden ${className}`}>
      {glowElements}
      <div className="w-full max-w-[1500px] mx-auto px-8 md:px-16 lg:px-24 xl:px-32 relative z-10">
        <div className="flex justify-between lg:items-center gap-16 flex-col lg:flex-row">
          <div className="space-y-6 max-w-[500px]">
            {badge && (
              <span className={`inline-block px-3 py-1 text-sm rounded-full bg-blue-500 text-white w-fit ${badge.color ? `bg-${badge.color}` : ''}`}>
                {badge.text}
              </span>
            )}
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              {title}
            </h1>
            {subtitle && (
              <h2 className="text-2xl md:text-3xl font-semibold text-gray-300">
                {subtitle}
              </h2>
            )}
            {description && (
              <p className="text-xl text-gray-400 leading-relaxed">
                {description}
              </p>
            )}
            <div className="!mt-12 flex flex-col sm:flex-row gap-4">
              {primaryButton && (
                <Button
                  size="lg"
                  variant={primaryButton.variant || "default"}
                  className="bg-gray-50 text-gray-900 hover:bg-gray-200"
                  asChild
                >
                  <Link href={primaryButton.href}>
                    {primaryButton.text} <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              )}
              {secondaryButton && (
                <Button
                  size="lg"
                  variant={secondaryButton.variant || "outline"}
                  asChild
                >
                  <Link href={secondaryButton.href}>
                    {secondaryButton.text}
                  </Link>
                </Button>
              )}
            </div>
          </div>
          {heroImage?.src && heroImage.src.trim() && (
            <div className="hidden lg:block relative">
              <div className="w-full max-w-[400px] lg:w-[400px] rounded-2xl flex items-center justify-center">
                <Image
                  src={heroImage.src}
                  alt={heroImage.alt}
                  width={heroImage.width || 400}
                  height={heroImage.height || 400}
                  className="w-full h-auto"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
} 