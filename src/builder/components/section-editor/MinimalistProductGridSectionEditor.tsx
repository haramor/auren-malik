import { useState, useEffect } from "react";
import { MinimalistProductGridSection } from "@/types/builder";
import { ProductSelector } from "../product-selector";

// Type for grid columns
type GridCols = 1 | 2 | 3 | 4 | 5 | 6;

// Type guard to check if a number is a valid grid column value
function isValidGridCols(value: number): value is GridCols {
  return [1, 2, 3, 4, 5, 6].includes(value);
}

interface MinimalistProductGridSectionEditorProps {
  section: MinimalistProductGridSection;
  onUpdate: (section: MinimalistProductGridSection) => void;
  siteId?: string;
}

export default function MinimalistProductGridSectionEditor({
  section,
  onUpdate,
  siteId,
}: MinimalistProductGridSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Grid Columns
        </label>
        <select
          value={localSection.gridCols || 4}
          onChange={(e) => {
            const val = parseInt(e.target.value, 10);
            const updatedSection = {
              ...localSection,
              gridCols: isValidGridCols(val) ? val : 4,
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          <option value={2}>2 Columns</option>
          <option value={3}>3 Columns</option>
          <option value={4}>4 Columns</option>
          <option value={5}>5 Columns</option>
          <option value={6}>6 Columns</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Maximum Products
        </label>
        <input
          type="number"
          value={localSection.maxProducts ?? ""}
          onChange={(e) => {
            const updatedSection = {
              ...localSection,
              maxProducts: parseInt(e.target.value),
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          min="1"
          max="20"
          placeholder="8"
        />
      </div>
      <div className="space-y-2">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showCategory ?? false}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                showCategory: e.target.checked,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="mr-2"
          />
          Show Product Categories
        </label>
      </div>
      {siteId && (
        <div>
          <ProductSelector
            siteId={siteId}
            selectedProductIds={localSection.selectedProducts || []}
            onProductsChange={(productIds) => {
              const updatedSection = {
                ...localSection,
                selectedProducts: productIds,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
          />
        </div>
      )}
    </div>
  );
}
