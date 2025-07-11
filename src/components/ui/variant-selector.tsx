"use client";

import { useState, useEffect } from "react";
import { Button } from "./button";
import { Badge } from "./badge";

interface VariantDimension {
  name: string;
  options: string[];
}

interface Variant {
  name: string;
  dimensions: Record<string, string>;
  price?: number;
  available?: boolean;
  images?: Array<{ src: string; alt?: string }>;
}

interface VariantSelectorProps {
  dimensions: VariantDimension[];
  variants: Variant[];
  basePrice: number;
  onVariantSelect: (variant: Variant | null) => void;
  className?: string;
}

export function VariantSelector({
  dimensions,
  variants,
  basePrice,
  onVariantSelect,
  className = "",
}: VariantSelectorProps) {
  const [selectedDimensions, setSelectedDimensions] = useState<
    Record<string, string>
  >({});
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);

  // Initialize selected dimensions with first option of each dimension
  useEffect(() => {
    const initialDimensions: Record<string, string> = {};
    dimensions.forEach((dimension) => {
      if (dimension.options.length > 0) {
        initialDimensions[dimension.name] = dimension.options[0];
      }
    });
    setSelectedDimensions(initialDimensions);
  }, [dimensions]);

  // Find the variant that matches the selected dimensions
  useEffect(() => {
    const variant = variants.find((v) => {
      return Object.keys(selectedDimensions).every(
        (key) => v.dimensions[key] === selectedDimensions[key]
      );
    });

    setSelectedVariant(variant || null);
    onVariantSelect(variant || null);
  }, [selectedDimensions, variants, onVariantSelect]);

  const handleDimensionChange = (dimensionName: string, option: string) => {
    setSelectedDimensions((prev) => ({
      ...prev,
      [dimensionName]: option,
    }));
  };

  // const getVariantPrice = (variant: Variant | null) => {
  //   if (!variant) return basePrice;
  //   return variant.price || basePrice;
  // };

  const isOptionAvailable = (dimensionName: string, option: string) => {
    // Check if this option is available in any variant
    return variants.some((variant) => {
      // Check if this variant has the selected option for this dimension
      if (variant.dimensions[dimensionName] !== option) return false;

      // Check if all other selected dimensions match
      return Object.keys(selectedDimensions).every((key) => {
        if (key === dimensionName) return true; // Skip the dimension we're checking
        return variant.dimensions[key] === selectedDimensions[key];
      });
    });
  };

  if (dimensions.length === 0) return null;

  return (
    <div className={`space-y-4 ${className}`}>
      {dimensions.map((dimension) => (
        <div key={dimension.name} className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            {dimension.name}
          </label>
          <div className="flex flex-wrap gap-2">
            {dimension.options.map((option) => {
              const isSelected = selectedDimensions[dimension.name] === option;
              const isAvailable = isOptionAvailable(dimension.name, option);

              return (
                <Button
                  key={option}
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  disabled={!isAvailable}
                  onClick={() => handleDimensionChange(dimension.name, option)}
                  className={`min-w-[60px] ${
                    !isAvailable ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                >
                  {option}
                </Button>
              );
            })}
          </div>
        </div>
      ))}

      {selectedVariant && (
        <div className="pt-4 border-t">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Selected:</span>
            <Badge variant="secondary">
              {Object.values(selectedVariant.dimensions).join(" - ")}
            </Badge>
          </div>
          {selectedVariant.price !== undefined &&
            selectedVariant.price !== basePrice && (
              <div className="mt-2 text-sm text-gray-600">
                Price: ${(selectedVariant.price / 100).toFixed(2)}
              </div>
            )}
          {selectedVariant.available === false && (
            <div className="mt-2 text-sm text-red-600">
              This variant is currently unavailable
            </div>
          )}
        </div>
      )}
    </div>
  );
}
