"use client";

import React, { useState } from "react";
import { Settings, ChevronDown, ChevronRight, DollarSign } from "lucide-react";

interface Variant {
  id: number;
  title: string;
  price: number;
  is_enabled: boolean;
}

interface VariantCustomizerProps {
  variants: Variant[];
  onVariantToggle: (variantId: number) => void;
  onVariantPriceUpdate: (variantId: number, price: number) => void;
  onColorToggle: (color: string, enabled: boolean) => void;
  onSizeToggle: (size: string, enabled: boolean) => void;
}

// Extract color from variant title
const extractColorFromVariant = (variantTitle: string): string => {
  const parts = variantTitle.split(" / ");
  if (parts.length >= 2) {
    return parts[0].trim();
  }
  return variantTitle.trim();
};

// Extract size from variant title
const extractSizeFromVariant = (variantTitle: string): string => {
  const parts = variantTitle.split(" / ");
  if (parts.length >= 2) {
    return parts[1].trim();
  }
  return "";
};

// Group variants by color
const groupVariantsByColor = (variants: Variant[]) => {
  const grouped: Record<string, Variant[]> = {};

  variants.forEach((variant) => {
    const color = extractColorFromVariant(variant.title);
    if (!grouped[color]) {
      grouped[color] = [];
    }
    grouped[color].push(variant);
  });

  return grouped;
};

// Get all unique sizes across all variants
const getAllSizes = (variants: Variant[]) => {
  const allSizes = new Set<string>();
  variants.forEach((variant) => {
    const size = extractSizeFromVariant(variant.title);
    if (size) {
      allSizes.add(size);
    }
  });
  return Array.from(allSizes).sort();
};

// Get size status for global size filter
const getSizeStatus = (variants: Variant[], size: string) => {
  const sizeVariants = variants.filter(
    (v) => extractSizeFromVariant(v.title) === size
  );
  const enabledSizeCount = sizeVariants.filter((v) => v.is_enabled).length;
  const isAllEnabled = enabledSizeCount === sizeVariants.length;
  const isAllDisabled = enabledSizeCount === 0;

  return {
    total: sizeVariants.length,
    enabled: enabledSizeCount,
    isAllEnabled,
    isAllDisabled,
  };
};

export default function VariantCustomizer({
  variants,
  onVariantToggle,
  onVariantPriceUpdate,
  onColorToggle,
  onSizeToggle,
}: VariantCustomizerProps) {
  const [collapsedColors, setCollapsedColors] = useState<Set<string>>(
    new Set()
  );

  // Toggle color group collapse state
  const toggleColorCollapse = (color: string) => {
    setCollapsedColors((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(color)) {
        newSet.delete(color);
      } else {
        newSet.add(color);
      }
      return newSet;
    });
  };

  if (variants.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Settings className="w-12 h-12 mx-auto mb-4 text-gray-300" />
        <p>Loading variants...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Global Size Filter */}
      <div className="p-4 bg-gray-50 rounded-lg border">
        <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
          <Settings className="w-4 h-4" />
          Global Size Filter
        </h4>
        <div className="flex items-center gap-2 flex-wrap">
          {getAllSizes(variants).map((size) => {
            const status = getSizeStatus(variants, size);

            return (
              <button
                key={size}
                onClick={() => onSizeToggle(size, !status.isAllEnabled)}
                className={`text-sm px-3 py-2 rounded border font-medium ${
                  status.isAllEnabled
                    ? "bg-green-500 text-white border-green-500"
                    : status.isAllDisabled
                    ? "bg-gray-300 text-gray-600 border-gray-300"
                    : "bg-yellow-500 text-white border-yellow-500"
                } hover:opacity-80 transition-opacity`}
              >
                {size} ({status.enabled}/{status.total})
              </button>
            );
          })}
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Click any size to toggle all variants of that size across all colors
        </p>
      </div>

      {/* Color Groups */}
      <div className="space-y-6">
        {Object.entries(groupVariantsByColor(variants)).map(
          ([color, colorVariants]) => {
            const enabledCount = colorVariants.filter(
              (v) => v.is_enabled
            ).length;
            const isCollapsed = collapsedColors.has(color);

            return (
              <div key={color} className="border rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-4 py-3 border-b">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleColorCollapse(color)}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        {isCollapsed ? (
                          <ChevronRight className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                      <div className="w-4 h-4 rounded-full bg-gray-300"></div>
                      <h4 className="font-semibold text-gray-900">
                        {color}
                        <span className="text-sm font-normal text-gray-500 ml-2">
                          ({enabledCount}/{colorVariants.length} variants)
                        </span>
                      </h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onColorToggle(color, true)}
                        className="text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
                      >
                        Select All
                      </button>
                      <button
                        onClick={() => onColorToggle(color, false)}
                        className="text-xs bg-gray-500 text-white px-2 py-1 rounded hover:bg-gray-600"
                      >
                        Deselect All
                      </button>
                    </div>
                  </div>
                </div>

                {!isCollapsed && (
                  <div className="divide-y">
                    {colorVariants.map((variant) => (
                      <div
                        key={variant.id}
                        className="flex items-center justify-between p-4 hover:bg-gray-50"
                      >
                        <div className="flex items-center gap-4">
                          <input
                            type="checkbox"
                            checked={variant.is_enabled}
                            onChange={() => onVariantToggle(variant.id)}
                            className="w-4 h-4 text-blue-600"
                          />
                          <div>
                            <h5 className="font-medium text-gray-900">
                              {variant.title}
                            </h5>
                            <p className="text-sm text-gray-500">
                              Variant ID: {variant.id}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-gray-400" />
                          <input
                            type="number"
                            value={variant.price / 100}
                            onChange={(e) =>
                              onVariantPriceUpdate(
                                variant.id,
                                Math.round(parseFloat(e.target.value) * 100)
                              )
                            }
                            className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                            min="0"
                            step="0.01"
                            disabled={!variant.is_enabled}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          }
        )}
      </div>
    </div>
  );
}
