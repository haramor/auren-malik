"use client";

import React, { useState, useEffect } from "react";
import { DollarSign, AlertTriangle, Info } from "lucide-react";
import PriceInput from "./PriceInput";

interface Variant {
  id: number;
  title: string;
  price: number;
  is_enabled: boolean;
  manufacturingCost?: number;
}

interface PricingStepProps {
  variants: Variant[];
  onVariantPriceUpdate: (variantId: number, price: number) => void;
  loading?: boolean;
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

export default function PricingStep({
  variants,
  onVariantPriceUpdate,
}: // loading = false,
PricingStepProps) {
  const [hasManufacturingCosts, setHasManufacturingCosts] = useState(false);
  // const [pricingValid, setPricingValid] = useState(false);

  // Check if we have manufacturing costs
  useEffect(() => {
    const costsAvailable = variants.some(
      (v) => v.manufacturingCost !== undefined
    );
    setHasManufacturingCosts(costsAvailable);
    // setPricingValid(true); // Always valid since we're not enforcing minimums
  }, [variants]);

  const enabledVariants = variants.filter((v) => v.is_enabled);
  const groupedVariants = groupVariantsByColor(enabledVariants);

  const calculateProfitMargin = (price: number, cost?: number) => {
    if (!cost) return null;
    return ((price - cost) / cost) * 100;
  };

  const getProfitMarginColor = (margin: number | null) => {
    if (margin === null) return "text-gray-500";
    if (margin < 10) return "text-red-600";
    if (margin < 20) return "text-yellow-600";
    return "text-green-600";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg border p-6">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <DollarSign className="w-8 h-8 text-blue-500" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Set Product Pricing
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Review manufacturing costs and set your selling prices. All prices
              must be at least 10% above the manufacturing cost.
            </p>

            {!hasManufacturingCosts && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-medium text-yellow-800">
                      Manufacturing costs not available
                    </h4>
                    <p className="text-sm text-yellow-700 mt-1">
                      The manufacturing costs will be fetched from Printify
                      after product creation. You can set prices now and adjust
                      them later.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {hasManufacturingCosts && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-medium text-blue-800">
                      Manufacturing costs available
                    </h4>
                    <p className="text-sm text-blue-700 mt-1">
                      Set your selling prices below. You can enter any price you
                      want.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pricing Summary */}
      <div className="bg-white rounded-lg border p-6">
        <h4 className="font-medium text-gray-900 mb-4">Pricing Summary</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-gray-500">Total Variants</div>
            <div className="text-2xl font-semibold text-gray-900">
              {enabledVariants.length}
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-gray-500">Average Price</div>
            <div className="text-2xl font-semibold text-gray-900">
              $
              {(
                enabledVariants.reduce((sum, v) => sum + v.price, 0) /
                enabledVariants.length /
                100
              ).toFixed(2)}
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-gray-500">Average Profit Margin</div>
            <div className="text-2xl font-semibold text-gray-900">
              {(() => {
                const margins = enabledVariants
                  .map((v) =>
                    calculateProfitMargin(v.price, v.manufacturingCost)
                  )
                  .filter((m) => m !== null) as number[];
                return margins.length > 0
                  ? `${(
                      margins.reduce((sum, m) => sum + m, 0) / margins.length
                    ).toFixed(1)}%`
                  : "N/A";
              })()}
            </div>
          </div>
        </div>
      </div>

      {/* Variant Pricing */}
      <div className="bg-white rounded-lg border p-6">
        <h4 className="font-medium text-gray-900 mb-4">Variant Pricing</h4>

        {Object.entries(groupedVariants).map(([color, colorVariants]) => (
          <div key={color} className="mb-6 last:mb-0">
            <h5 className="font-medium text-gray-700 mb-3 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gray-300"></div>
              {color}
            </h5>

            <div className="space-y-3">
              {colorVariants.map((variant) => {
                const profitMargin = calculateProfitMargin(
                  variant.price,
                  variant.manufacturingCost
                );

                return (
                  <div
                    key={variant.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">
                        {extractSizeFromVariant(variant.title) || variant.title}
                      </div>
                      <div className="text-sm text-gray-500">
                        Variant ID: {variant.id}
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      {/* Manufacturing Cost */}
                      <div className="text-right">
                        <div className="text-sm text-gray-500">
                          Manufacturing Cost
                        </div>
                        <div className="font-mono text-sm">
                          $
                          {variant.manufacturingCost
                            ? (variant.manufacturingCost / 100).toFixed(2)
                            : "N/A"}
                        </div>
                      </div>

                      {/* Selling Price Input */}
                      <div className="text-right">
                        <div className="text-sm text-gray-500 mb-1">
                          Selling Price
                          {variant.manufacturingCost && (
                            <span className="text-xs text-gray-400 ml-1">
                              (min: $
                              {(variant.manufacturingCost / 100).toFixed(2)})
                            </span>
                          )}
                        </div>

                        {/* 👇 Replace the old input with this new component 👇 */}
                        <PriceInput
                          variantId={variant.id}
                          initialPriceInCents={variant.price}
                          manufacturingCostInCents={variant.manufacturingCost}
                          onPriceUpdate={onVariantPriceUpdate}
                        />
                      </div>

                      {/* Profit Margin */}
                      <div className="text-right">
                        <div className="text-sm text-gray-500">
                          Profit Margin
                        </div>
                        <div
                          className={`font-mono text-sm ${getProfitMarginColor(
                            profitMargin
                          )}`}
                        >
                          {profitMargin !== null
                            ? `${profitMargin.toFixed(1)}%`
                            : "N/A"}
                        </div>
                      </div>

                      {/* Profit Amount */}
                      <div className="text-right">
                        <div className="text-sm text-gray-500">Profit</div>
                        <div
                          className={`font-mono text-sm ${getProfitMarginColor(
                            profitMargin
                          )}`}
                        >
                          $
                          {variant.manufacturingCost
                            ? (
                                (variant.price - variant.manufacturingCost) /
                                100
                              ).toFixed(2)
                            : "N/A"}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Info className="w-4 h-4" />
        <span>
          {enabledVariants.length} variant
          {enabledVariants.length !== 1 ? "s" : ""} selected
        </span>
      </div>
    </div>
  );
}
