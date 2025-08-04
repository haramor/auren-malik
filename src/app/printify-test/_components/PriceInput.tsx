// PriceInput.tsx
"use client";

import React, { useState, useEffect } from "react";
import { DollarSign } from "lucide-react";

interface PriceInputProps {
  variantId: number;
  initialPriceInCents: number;
  manufacturingCostInCents?: number;
  onPriceUpdate: (variantId: number, price: number) => void;
}

export default function PriceInput({
  variantId,
  initialPriceInCents,
  manufacturingCostInCents,
  onPriceUpdate,
}: PriceInputProps) {
  const [displayValue, setDisplayValue] = useState(
    (initialPriceInCents / 100).toFixed(2)
  );

  // This effect ensures the input updates if the parent's data changes
  useEffect(() => {
    setDisplayValue((initialPriceInCents / 100).toFixed(2));
  }, [initialPriceInCents]);

  const handleBlur = () => {
    const numValue = parseFloat(displayValue);
    let finalPriceInCents = initialPriceInCents; // Default to original price

    if (!isNaN(numValue) && numValue >= 0) {
      const newPriceInCents = Math.round(numValue * 100);
      const floorPrice = manufacturingCostInCents || 0;
      finalPriceInCents = Math.max(newPriceInCents, floorPrice);
    }

    // Update the parent's state and re-format the local display
    onPriceUpdate(variantId, finalPriceInCents);
    setDisplayValue((finalPriceInCents / 100).toFixed(2));
  };

  return (
    <div className="flex items-center gap-2">
      <DollarSign className="w-4 h-4 text-gray-400" />
      <input
        type="text"
        value={displayValue}
        onChange={(e) => setDisplayValue(e.target.value)}
        onBlur={handleBlur}
        className="w-24 px-3 py-2 border border-gray-300 rounded text-sm font-mono"
        placeholder="0.00"
      />
    </div>
  );
}
