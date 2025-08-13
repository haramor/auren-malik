"use client";
import React from "react";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

import { AueSobolEcommerceHeroProps } from "./types";

// Editor configuration
export const AUE_SOBOL_ECOMMERCE_HERO_EDITOR_CONFIG: EditorField[] = [
  { type: 'text', key: 'quote', label: 'Quote Text', placeholder: 'I believe food to be the most eclectic essential...' },
  { type: 'color', key: 'textColor', label: 'Text Color', group: 'Colors', defaultValue: '#000000' },
  { type: 'checkbox', key: 'showDivider', label: 'Show Bottom Divider', group: 'Features', defaultValue: true },
];

export default function AueSobolEcommerceHero({
  quote = "I believe food to be the most eclectic essential: it's an invitation, a sensory experience, a form of expression. So I capture its colors, shapes, and textures as an act of thanks.",
  textColor = "#000000",
  showDivider = true,
  isPreview: _isPreview = false,
  className = "",
}: AueSobolEcommerceHeroProps) {
  return (
    <>
      <section className={`w-full pt-16 lg:pt-24 px-4 lg:px-8 ${className}`}>
        <div className="max-w-full mx-auto text-center">
          <blockquote 
            className="text-xl lg:text-[30px] leading-[32px] font-bold tracking-tight"
            style={{ color: textColor }}
          >
            {quote}
          </blockquote>
        </div>
      </section>
      {showDivider && (
        <hr className="mt-8 border-t-2 border-black w-full" />
      )}
    </>
  );
}