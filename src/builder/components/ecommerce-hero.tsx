"use client";

import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";

export interface EcommerceHeroProps {
  badge?: {
    text: string;
    variant?: "default" | "secondary" | "destructive" | "outline";
    color?: string;
    textColor?: string;
  };
  title: string;
  subtitle?: string;
  description?: string;
  primaryButton?: {
    text: string;
    href: string;
    variant?:
      | "default"
      | "destructive"
      | "outline"
      | "secondary"
      | "ghost"
      | "link";
  };
  secondaryButton?: {
    text: string;
    href: string;
    variant?:
      | "default"
      | "destructive"
      | "outline"
      | "secondary"
      | "ghost"
      | "link";
  };
  heroImage?: {
    src: string;
    alt: string;
    width?: number;
    height?: number;
  };
  backgroundColor?: string;
  titleColor?: string;
  subtitleColor?: string;
  descriptionColor?: string;
  layout?: "centered" | "split";
  showGlowEffects?: boolean;
  className?: string;
  fontFamily?: string;
  showHeroImage?: boolean;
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
  titleColor,
  subtitleColor,
  descriptionColor,
  layout = "split",
  showGlowEffects = true,
  className = "",
  fontFamily,
  showHeroImage = true,
}: EcommerceHeroProps) {
  const glowElements = showGlowEffects && (
    <>
      <div className="absolute -bottom-32 -right-32 w-[500px] h-96 bg-blue-400/10 rounded-full blur-2xl"></div>
      <div className="absolute -top-48 -left-48 size-[500px] bg-blue-300/10 rounded-full blur-2xl"></div>
    </>
  );

  // Determine background color style/class
  const isHexBg = backgroundColor && backgroundColor.startsWith("#");
  const sectionStyle = isHexBg ? { backgroundColor } : undefined;
  const sectionClass = `relative py-20 ${
    !isHexBg ? backgroundColor : ""
  } overflow-hidden ${className}`;

  // Determine badge color style/class
  const badgeColor = badge?.color;
  const isHexBadge = badgeColor && badgeColor.startsWith("#");
  const badgeStyle: React.CSSProperties = {};
  if (isHexBadge) badgeStyle.backgroundColor = badgeColor;
  if (badge?.textColor) badgeStyle.color = badge.textColor;
  const badgeClass = `inline-block px-3 py-1 text-sm rounded-full text-white w-fit mx-auto ${
    !isHexBadge && badgeColor ? `bg-[${badgeColor}]` : ""
  }`;

  // Inline styles for text colors
  const titleStyle = titleColor ? { color: titleColor } : undefined;
  const subtitleStyle = subtitleColor ? { color: subtitleColor } : undefined;
  const descriptionStyle = descriptionColor
    ? { color: descriptionColor }
    : undefined;

  // Google Fonts dynamic loader
  useEffect(() => {
    if (fontFamily && fontFamily.startsWith("google:")) {
      const fontName = fontFamily.replace("google:", "").replace(/ /g, "+");
      const linkId = `google-font-${fontName}`;
      if (!document.getElementById(linkId)) {
        const link = document.createElement("link");
        link.id = linkId;
        link.rel = "stylesheet";
        link.href = `https://fonts.googleapis.com/css?family=${fontName}:400,700&display=swap`;
        document.head.appendChild(link);
      }
    }
  }, [fontFamily]);

  // Font family style
  let fontFamilyStyle: React.CSSProperties | undefined = undefined;
  if (fontFamily) {
    if (fontFamily.startsWith("google:")) {
      fontFamilyStyle = { fontFamily: fontFamily.replace("google:", "") };
    } else {
      fontFamilyStyle = { fontFamily };
    }
  }

  if (layout === "centered") {
    return (
      <section className={sectionClass} style={sectionStyle}>
        {glowElements}
        <div className="w-full max-w-[1500px] mx-auto px-8 md:px-16 lg:px-24 xl:px-32 relative z-10">
          <div className="text-center space-y-6 max-w-4xl mx-auto">
            {badge && badge.text && (
              <span className={badgeClass} style={badgeStyle}>
                {badge.text}
              </span>
            )}
            <h1
              className="text-4xl md:text-6xl font-bold tracking-tight"
              style={{ ...titleStyle, ...fontFamilyStyle }}
            >
              {title}
            </h1>
            {subtitle && (
              <h2
                className="text-2xl md:text-3xl font-semibold"
                style={{ ...subtitleStyle, ...fontFamilyStyle }}
              >
                {subtitle}
              </h2>
            )}
            {description && (
              <p
                className="text-xl leading-relaxed max-w-2xl mx-auto"
                style={{ ...descriptionStyle, ...fontFamilyStyle }}
              >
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
                  <Link href={primaryButton.href || "/products"}>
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
            {showHeroImage && heroImage?.src && heroImage.src.trim() && (
              <div className="!mt-16 relative max-w-[600px] mx-auto">
                <Image
                  src={heroImage.src}
                  alt={heroImage.alt}
                  width={heroImage.width || 600}
                  height={heroImage.height || 600}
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
    <section className={sectionClass} style={sectionStyle}>
      {glowElements}
      <div className="w-full max-w-[1500px] mx-auto px-8 md:px-16 lg:px-24 xl:px-32 relative z-10">
        <div className="flex justify-between lg:items-center gap-16 flex-col lg:flex-row">
          <div className="space-y-6 max-w-[500px]">
            {badge && badge.text && (
              <span className={badgeClass} style={badgeStyle}>
                {badge.text}
              </span>
            )}
            <h1
              className="text-4xl md:text-6xl font-bold tracking-tight"
              style={{ ...titleStyle, ...fontFamilyStyle }}
            >
              {title}
            </h1>
            {subtitle && (
              <h2
                className="text-2xl md:text-3xl font-semibold"
                style={{ ...subtitleStyle, ...fontFamilyStyle }}
              >
                {subtitle}
              </h2>
            )}
            {description && (
              <p
                className="text-xl leading-relaxed"
                style={{ ...descriptionStyle, ...fontFamilyStyle }}
              >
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
                  <Link href={primaryButton.href || "/products"}>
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
          {showHeroImage && heroImage?.src && heroImage.src.trim() && (
            <div className="hidden lg:block relative">
              <div className="w-full max-w-[600px] lg:w-[600px] rounded-2xl flex items-center justify-center">
                <Image
                  src={heroImage.src}
                  alt={heroImage.alt}
                  width={heroImage.width || 600}
                  height={heroImage.height || 600}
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
