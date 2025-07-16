import { useState, useEffect } from "react";
import { MinimalistProductGridSection } from "@/types/builder";
import { ProductSelector } from "../product-selector";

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

  useEffect(() => {
    onUpdate(localSection);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localSection]);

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
            const allowed: Array<1 | 2 | 3 | 4 | 5 | 6> = [1, 2, 3, 4, 5, 6];
            setLocalSection({
              ...localSection,
              gridCols: allowed.includes(val as any)
                ? (val as 1 | 2 | 3 | 4 | 5 | 6)
                : 4,
            });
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
          value={localSection.maxProducts || 8}
          onChange={(e) =>
            setLocalSection({
              ...localSection,
              maxProducts: parseInt(e.target.value),
            })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          min="1"
          max="20"
        />
      </div>
      <div className="space-y-2">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showCategory ?? false}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                showCategory: e.target.checked,
              })
            }
            className="mr-2"
          />
          Show Product Categories
        </label>
      </div>
      {siteId && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Products
          </label>
          <ProductSelector
            siteId={siteId}
            selectedProductIds={localSection.selectedProducts || []}
            onProductsChange={(productIds) =>
              setLocalSection({
                ...localSection,
                selectedProducts: productIds,
              })
            }
          />
        </div>
      )}
    </div>
  );
}
