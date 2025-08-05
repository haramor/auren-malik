"use client";

import Link from "next/link";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const MINIMALIST_ECOMMERCE_HERO_EDITOR_CONFIG: EditorField[] = [
  // Navigation
  { type: 'navigation', key: 'navigation', label: 'Category Navigation', addButtonText: '+ Add Category' },
  
  // Background color (this actually works)
  { type: 'color', key: 'backgroundColor', label: 'Background Color', group: 'Colors', placeholder: '#FFFFFF' },
  
  // Note: Text colors are hardcoded gray shades, no other color customization available
];

interface MinimalistEcommerceHeroProps {
  navigation?: Array<{
    name: string;
    href: string;
  }>;
  backgroundColor?: string;
  isPreview?: boolean;
  className?: string;
}

export default function MinimalistEcommerceHero({
  navigation = [
    { name: "All", href: "/products" },
    { name: "Tops", href: "/products/tops" },
    { name: "Bottoms", href: "/products/bottoms" },
    { name: "Sale", href: "/products/sale" },
  ],
  backgroundColor = "#FFFFFF",
  isPreview = false,
  className = "",
}: MinimalistEcommerceHeroProps) {
  return (
    <section
      className={`relative py-20 px-6 ${className}`}
      style={{ backgroundColor }}
    >
      <div className="max-w-7xl mx-auto px-4 lg:px-6 pt-32 lg:pt-40 pb-16 lg:pb-20">
        <div className="flex flex-col sm:flex-row items-center justify-center">
          {navigation.map((item, index) => (
            <div key={item.name} className="flex items-center">
              {isPreview ? (
                <Link
                  href={item.href}
                  className={`inline-flex items-center justify-center px-4 py-3 text-sm tracking-wider text-gray-900 hover:text-gray-600 transition-colors duration-200 ${
                    item.name.toLowerCase() === "all"
                      ? "font-bold"
                      : "font-medium"
                  }`}
                >
                  {item.name}
                </Link>
              ) : (
                <span
                  className={`inline-flex items-center justify-center px-4 py-3 text-sm tracking-wider text-gray-900 cursor-default ${
                    item.name.toLowerCase() === "all"
                      ? "font-bold"
                      : "font-medium"
                  }`}
                >
                  {item.name}
                </span>
              )}
              {/* Vertical divider - don't show after last item */}
              {index < navigation.length - 1 && (
                <div className="h-4 w-px bg-gray-300 mx-2" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom border line aligned with header content */}
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <div className="h-px bg-gray-300" />
      </div>
    </section>
  );
}
