"use client";

import { FitnessEcommerceHeroSection } from "@/types/builder";
import Image from "next/image";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const FITNESS_ECOMMERCE_HERO_EDITOR_CONFIG: EditorField[] = [
  // Content
  { type: 'text', key: 'badge.text', label: 'Badge Text', placeholder: 'NEW' },
  { type: 'text', key: 'title', label: 'Title', placeholder: 'Unleash Your Potential' },
  { type: 'text', key: 'subtitle', label: 'Subtitle', placeholder: 'Gear for Every Athlete' },
  { type: 'text', key: 'description', label: 'Description', multiline: true, rows: 2, placeholder: 'Shop the latest in fitness apparel and equipment. Built for performance, designed for you.' },
  { type: 'image', key: 'heroImage.src', label: 'Hero Image' },
  
  // Primary Button
  { type: 'text', key: 'primaryButton.text', label: 'Primary Button Text', placeholder: 'Shop Fitness Gear', group: 'Primary Button' },
  { type: 'linkPicker', key: 'primaryButton.href', label: 'Primary Button Link', group: 'Primary Button' },
  
  // Secondary Button
  { type: 'text', key: 'secondaryButton.text', label: 'Secondary Button Text', placeholder: 'Explore Programs', group: 'Secondary Button' },
  { type: 'linkPicker', key: 'secondaryButton.href', label: 'Secondary Button Link', group: 'Secondary Button' },
  
  // Colors - these actually work as the component uses backgroundColor and textColor props
  { type: 'color', key: 'backgroundColor', label: 'Background Color', group: 'Colors' },
  { type: 'color', key: 'textColor', label: 'Text Color', group: 'Colors' },
  
  // Effects
  { type: 'checkbox', key: 'showGlowEffects', label: 'Show Glow Effects', group: 'Effects', defaultValue: true },
  
  // Visibility toggles
  { type: 'checkbox', key: 'showBadge', label: 'Show Badge', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showTitle', label: 'Show Title', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showSubtitle', label: 'Show Subtitle', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showDescription', label: 'Show Description', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showPrimaryButton', label: 'Show Primary Button', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showSecondaryButton', label: 'Show Secondary Button', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showImage', label: 'Show Hero Image', group: 'Visibility', defaultValue: true },
];

export default function FitnessEcommerceHero({
  title = "Unleash Your Potential",
  subtitle = "Gear for Every Athlete",
  description = "Shop the latest in fitness apparel and equipment. Built for performance, designed for you.",
  badge = { text: "NEW" },
  primaryButton = { text: "Shop Fitness Gear", href: "/products" },
  secondaryButton = { text: "Explore Programs", href: "/programs" },
  heroImage = { src: "/fitness-hero.png", alt: "Fitness Hero" },
  backgroundColor = "#4ADE80",
  textColor = "#FFFFFF",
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
}: FitnessEcommerceHeroSection & {
  showBadge?: boolean;
  showTitle?: boolean;
  showSubtitle?: boolean;
  showDescription?: boolean;
  showPrimaryButton?: boolean;
  showSecondaryButton?: boolean;
  showImage?: boolean;
  heroImageUpload?: string;
}) {
  return (
    <section
      className={`relative py-20 px-6 ${className}`}
      style={{ backgroundColor, color: textColor }}
    >
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1 space-y-6">
          {badge?.text && showBadge && (
            <span className="inline-block bg-orange-400 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-2">
              {badge.text}
            </span>
          )}
          {showTitle && (
            <h1 className="text-5xl md:text-6xl font-extrabold uppercase tracking-tight mb-4 drop-shadow-lg">
              {title}
            </h1>
          )}
          {showSubtitle && (
            <h2 className="text-2xl md:text-3xl font-semibold mb-4 opacity-90">
              {subtitle}
            </h2>
          )}
          {showDescription && (
            <p className="text-lg mb-6 opacity-80 max-w-xl">{description}</p>
          )}
          {(showPrimaryButton || showSecondaryButton) && (
            <div className="flex gap-4">
              {showPrimaryButton && (
                <a
                  href={primaryButton?.href || "#"}
                  className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-full font-bold text-lg shadow-lg transition"
                >
                  {primaryButton?.text || "Shop Now"}
                </a>
              )}
              {showSecondaryButton && (
                <a
                  href={secondaryButton?.href || "#"}
                  className="bg-white text-green-600 hover:bg-orange-400 hover:text-white px-8 py-3 rounded-full font-bold text-lg shadow-lg border border-green-500 transition"
                >
                  {secondaryButton?.text || "Learn More"}
                </a>
              )}
            </div>
          )}
        </div>
        {showImage && (
          <div className="flex-1 flex justify-center items-center">
            {heroImageUpload ||
            (heroImage?.src && heroImage.src !== "/fitness-hero.png") ? (
              <Image
                src={heroImageUpload || heroImage?.src || ""}
                alt={heroImage?.alt || title}
                width={512}
                height={768}
                className="w-full max-w-md rounded-3xl shadow-2xl border-4 border-white/20"
                priority
              />
            ) : (
              <div className="w-full max-w-md aspect-[2/3] bg-gradient-to-br from-green-100 via-blue-100 to-orange-100 rounded-3xl shadow-2xl border-4 border-white/20 flex items-center justify-center">
                <div className="text-center text-green-600">
                  <div className="text-6xl mb-4">🏋️‍♂️</div>
                  <p className="text-lg font-semibold">Fitness Hero Image</p>
                  <p className="text-sm opacity-75">
                    Upload an image to customize
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      {showGlowEffects && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 -left-20 w-96 h-96 bg-green-400 opacity-30 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-orange-400 opacity-30 rounded-full blur-3xl" />
        </div>
      )}
    </section>
  );
}
