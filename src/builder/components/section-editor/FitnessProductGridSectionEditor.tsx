import { useState, useEffect } from "react";
import { FitnessProductGridSection, Page } from "@/types/builder";
import { ProductSelector } from "../product-selector";
import LinkPicker from "../link-picker";

// Type for grid columns
type GridCols = 1 | 2 | 3 | 4 | 5 | 6;

// Type guard to check if a number is a valid grid column value
function isValidGridCols(value: number): value is GridCols {
  return [1, 2, 3, 4, 5, 6].includes(value);
}

interface FitnessProductGridSectionEditorProps {
  section: FitnessProductGridSection;
  onUpdate: (section: FitnessProductGridSection) => void;
  pages?: Page[];
  siteId?: string;
}

export default function FitnessProductGridSectionEditor({
  section,
  onUpdate,
  pages = [],
  siteId,
}: FitnessProductGridSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">Title</label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={localSection.showTitle ?? true}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  showTitle: e.target.checked,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2 h-4 w-4"
            />
            <span className="text-xs text-gray-600">Show</span>
          </label>
        </div>
        <input
          type="text"
          value={localSection.title || ""}
          onChange={(e) => {
            const updated = { ...localSection, title: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Featured Fitness Gear"
        />
      </div>
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">
            Description
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={localSection.showDescription ?? true}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  showDescription: e.target.checked,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2 h-4 w-4"
            />
            <span className="text-xs text-gray-600">Show</span>
          </label>
        </div>
        <textarea
          value={localSection.description || ""}
          onChange={(e) => {
            const updated = { ...localSection, description: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Top picks for your workout journey."
        />
      </div>
      {/* Manual Product Selection */}
      {siteId && (
        <ProductSelector
          siteId={siteId}
          selectedProductIds={localSection.selectedProducts || []}
          onProductsChange={(productIds) => {
            const updated = { ...localSection, selectedProducts: productIds };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          maxProducts={localSection.maxProducts}
          label="Select Products for Fitness Grid"
        />
      )}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Grid Columns
        </label>
        <select
          value={localSection.gridCols}
          onChange={(e) => {
            const val = parseInt(e.target.value, 10);
            const updated = {
              ...localSection,
              gridCols: isValidGridCols(val) ? val : 4,
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          <option value={2}>2 Columns</option>
          <option value={3}>3 Columns</option>
          <option value={4}>4 Columns (Recommended)</option>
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
          onChange={(e) => {
            const updated = {
              ...localSection,
              maxProducts: parseInt(e.target.value) || undefined,
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          min="0"
        />
      </div>
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">
            View All Button
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={localSection.showViewAllButton ?? true}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  showViewAllButton: e.target.checked,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2 h-4 w-4"
            />
            <span className="text-xs text-gray-600">Show</span>
          </label>
        </div>
        <div className="space-y-2">
          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Button Text
            </label>
            <input
              type="text"
              value={localSection.viewAllText || ""}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  viewAllText: e.target.value,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="View all"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Button Link
            </label>
            <LinkPicker
              pages={pages}
              value={localSection.viewAllLink || ""}
              onChange={(val) => {
                const updated = { ...localSection, viewAllLink: val };
                setLocalSection(updated);
                onUpdate(updated);
              }}
            />
          </div>
        </div>
      </div>
      <div className="space-y-2">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showCategory ?? true}
            onChange={(e) => {
              const updated = {
                ...localSection,
                showCategory: e.target.checked,
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2"
          />
          Show Product Categories
        </label>
      </div>
    </div>
  );
}
