"use client";

import { TaviEcommerceHeroSection } from "@/types/builder";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const TAVI_ECOMMERCE_HERO_EDITOR_CONFIG: EditorField[] = [
  // Content
  { type: 'text', key: 'title', label: 'Title', placeholder: 'Summer Staples' },
  { type: 'text', key: 'subtitle', label: 'Subtitle', placeholder: 'Effortless elegance for every occasion' },
  { type: 'text', key: 'description', label: 'Description', multiline: true, rows: 2, placeholder: 'Discover our curated collection of feminine pieces that blend comfort with sophisticated style.' },
  
  // Badge
  { type: 'checkbox', key: 'showBadge', label: 'Show Badge', group: 'Badge', defaultValue: false },
  { type: 'text', key: 'badge.text', label: 'Badge Text', placeholder: 'New Collection', group: 'Badge' },
  
  // Primary Button
  { type: 'text', key: 'primaryButton.text', label: 'Primary Button Text', placeholder: 'Shop Now', group: 'Primary Button' },
  { type: 'linkPicker', key: 'primaryButton.href', label: 'Primary Button Link', group: 'Primary Button' },
  
  // Secondary Button
  { type: 'text', key: 'secondaryButton.text', label: 'Secondary Button Text', placeholder: 'View Lookbook', group: 'Secondary Button' },
  { type: 'linkPicker', key: 'secondaryButton.href', label: 'Secondary Button Link', group: 'Secondary Button' },
  
  // Layout
  { type: 'select', key: 'layout', label: 'Layout', options: [
    { label: 'Centered', value: 'centered' },
    { label: 'Split (Text + Image)', value: 'split' }
  ], group: 'Layout', defaultValue: 'centered' },
  
  // Colors - these actually work as the component uses backgroundColor and textColor props
  { type: 'color', key: 'backgroundColor', label: 'Background Color', group: 'Colors' },
  { type: 'color', key: 'textColor', label: 'Text Color', group: 'Colors' },
];

export default function TaviEcommerceHero({
  title = "Summer Staples",
  subtitle = "Effortless elegance for every occasion",
  description = "Discover our curated collection of feminine pieces that blend comfort with sophisticated style.",
  showBadge = false,
  badge = {
    text: "New Collection",
    color: "#F1F5F9",
  },
  primaryButton = {
    text: "Shop Now",
    href: "/products",
  },
  secondaryButton = {
    text: "View Lookbook",
    href: "/lookbook",
  },
  layout = "centered",
  backgroundColor = "#FFFFFF",
  textColor = "#111827",
}: TaviEcommerceHeroSection) {
  return (
    <section
      className={`relative py-20 px-6`}
      style={{ backgroundColor, color: textColor }}
    >
      <div className="max-w-7xl mx-auto">
        <div
          className={`${
            layout === "split"
              ? "grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
              : "text-center"
          }`}
        >
          {/* Content */}
          <div className={`${layout === "split" ? "" : "max-w-3xl mx-auto"}`}>
            {showBadge && badge && (
              <Badge
                variant="outline"
                className="mb-6 bg-slate-50 border-slate-300 text-slate-700 font-light tracking-wider uppercase text-xs"
              >
                {badge.text}
              </Badge>
            )}

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-light tracking-wide mb-6 leading-tight">
              {title}
            </h1>

            {subtitle && (
              <p className="text-xl md:text-2xl font-light text-gray-600 mb-6 italic">
                {subtitle}
              </p>
            )}

            {description && (
              <p className="text-lg font-light text-gray-700 mb-8 leading-relaxed">
                {description}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {primaryButton && (
                <Button
                  size="lg"
                  className="bg-slate-800 hover:bg-slate-900 text-white font-light tracking-wide uppercase text-sm px-8 py-3 rounded-none border-none shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  {primaryButton.text}
                </Button>
              )}

              {secondaryButton && (
                <Button
                  size="lg"
                  variant="outline"
                  className="border-slate-300 text-slate-700 hover:bg-slate-50 font-light tracking-wide uppercase text-sm px-8 py-3 rounded-none shadow-md hover:shadow-lg transition-all duration-300"
                >
                  {secondaryButton.text}
                </Button>
              )}
            </div>
          </div>

          {/* Image/Visual Element */}
          {layout === "split" && (
            <div className="relative">
              <div className="aspect-square bg-gradient-to-br from-slate-100 to-gray-100 rounded-2xl shadow-2xl overflow-hidden">
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-24 h-24 bg-white/50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg
                        className="w-12 h-12 text-slate-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                        />
                      </svg>
                    </div>
                    <p className="text-slate-700 font-light tracking-wider uppercase text-sm">
                      Hero Image
                    </p>
                  </div>
                </div>
              </div>

              {/* Decorative elements */}
              <div className="absolute -top-4 -right-4 w-20 h-20 bg-slate-300/30 rounded-full blur-xl"></div>
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-gray-300/20 rounded-full blur-xl"></div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
