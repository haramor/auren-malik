import { useState, useEffect } from "react";
import { ProductGridSection, Page } from "@/types/builder";
import LinkPicker from "../link-picker";
import { ProductSelector } from "../product-selector";

interface ProductGridSectionEditorProps {
  section: ProductGridSection;
  onUpdate: (section: ProductGridSection) => void;
  pages?: Page[];
  siteId?: string;
}

export default function ProductGridSectionEditor({
  section,
  onUpdate,
  pages = [],
  siteId,
}: ProductGridSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Title
        </label>
        <input
          type="text"
          value={localSection.title || ""}
          onChange={(e) =>
            setLocalSection({ ...localSection, title: e.target.value })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          value={localSection.description || ""}
          onChange={(e) =>
            setLocalSection({ ...localSection, description: e.target.value })
          }
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        />
      </div>
      {siteId && (
        <ProductSelector
          siteId={siteId}
          selectedProductIds={localSection.selectedProducts || []}
          onProductsChange={(productIds) =>
            setLocalSection({ ...localSection, selectedProducts: productIds })
          }
          maxProducts={localSection.maxProducts}
          label="Select Products for Grid"
        />
      )}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Grid Columns
        </label>
        <select
          value={localSection.gridCols}
          onChange={(e) =>
            setLocalSection({
              ...localSection,
              gridCols: parseInt(e.target.value) as 1 | 2 | 3 | 4 | 5 | 6,
            })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          <option value={1}>1 Column</option>
          <option value={2}>2 Columns</option>
          <option value={3}>3 Columns</option>
          <option value={4}>4 Columns</option>
          <option value={5}>5 Columns</option>
          <option value={6}>6 Columns</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Max Products (0 for all)
        </label>
        <input
          type="number"
          value={localSection.maxProducts || 0}
          onChange={(e) =>
            setLocalSection({
              ...localSection,
              maxProducts: parseInt(e.target.value) || undefined,
            })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          min="0"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          View All Link
        </label>
        <LinkPicker
          pages={pages}
          value={localSection.viewAllLink || ""}
          onChange={(val) =>
            setLocalSection({ ...localSection, viewAllLink: val })
          }
        />
      </div>
      <div className="space-y-2">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showTitle ?? false}
            onChange={(e) =>
              setLocalSection({ ...localSection, showTitle: e.target.checked })
            }
            className="mr-2"
          />
          Show Title
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showViewAllButton ?? false}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                showViewAllButton: e.target.checked,
              })
            }
            className="mr-2"
          />
          Show View All Button
        </label>
      </div>
      <div className="pt-4 border-t border-gray-200">
        <button
          className="w-full bg-blue-600 text-white py-2 rounded-md"
          onClick={() => onUpdate(localSection)}
        >
          Update Section
        </button>
      </div>
    </div>
  );
}
