"use client";
import React from "react";
import { ChevronRight } from "lucide-react";
import Image from "next/image";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";
import { DynamicGalleryEditor } from "@/builder/components/unified-editors/DynamicGalleryEditor";

import { AueSobolGalleryProps } from "./types";

// Editor configuration
export const AUE_SOBOL_GALLERY_EDITOR_CONFIG: EditorField[] = [
  { type: 'text', key: 'title', label: 'Section Title', placeholder: 'GALLERY' },
  { type: 'color', key: 'titleColor', label: 'Title Color', group: 'Colors', defaultValue: '#000000' },
  { type: 'select', key: 'gridCols', label: 'Grid Columns', options: [
    { value: '1', label: '1 Column' },
    { value: '2', label: '2 Columns' },
    { value: '3', label: '3 Columns' },
    { value: '4', label: '4 Columns' }
  ], group: 'Layout', defaultValue: '3' },
  { 
    type: 'custom', 
    key: 'images', 
    label: 'Gallery Images', 
    customComponent: DynamicGalleryEditor as unknown as React.ComponentType<Record<string, unknown>>,
    addButtonText: '+ Add Image'
  },
];

export default function AueSobolGallery({
  images = [],
  title = "GALLERY",
  titleColor = "#000000",
  gridCols = 3,
  isPreview: _isPreview = false,
  className = "",
}: AueSobolGalleryProps) {

  // Filter out images that don't have a source URL
  const validImages = (images || []).filter(image => image.src && image.src.trim());

  const gridColsClass = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
  }[gridCols] || 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <section className={`w-full py-16 lg:py-24 px-4 lg:px-8 border-t border-border ${className}`}>
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex items-center mb-16">
          <h2 
            className="text-3xl underline lg:text-4xl leading-[38px] font-black tracking-tight"
            style={{ color: titleColor }}
          >
            {title}
          </h2>
          <ChevronRight
            className="w-14 h-14 items-center text-3xl font-black"
            style={{ color: titleColor }}
            strokeWidth={2}
          />
        </div>

        {/* Gallery Grid */}
        {validImages && validImages.length > 0 ? (
          <div className={`grid ${gridColsClass} gap-8 lg:gap-12`}>
            {validImages.map((item) => (
              <div key={item.id} className="group cursor-pointer">
                <div className="aspect-square overflow-hidden bg-muted rounded-lg">
                  <Image
                    src={item.src}
                    alt={item.alt || 'Gallery image'}
                    width={400}
                    height={400}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <h3 className="mt-4 text-center font-medium text-sm tracking-wide">
                  {item.alt || 'Gallery image'}
                </h3>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              No images in gallery yet. Upload some using the editor.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}