import { useState, useEffect } from "react";
import { TaviProductGridSection, Page } from "@/types/builder";
import { ProductSelector } from "../product-selector";

// Type for grid columns
type GridCols = 1 | 2 | 3 | 4 | 5 | 6;

// Type guard to check if a number is a valid grid column value
function isValidGridCols(value: number): value is GridCols {
  return [1, 2, 3, 4, 5, 6].includes(value);
}

interface TaviProductGridSectionEditorProps {
  section: TaviProductGridSection;
  onUpdate: (section: TaviProductGridSection) => void;
  pages?: Page[];
  siteId?: string;
}

export default function TaviProductGridSectionEditor({
  section,
  onUpdate,
  siteId,
}: TaviProductGridSectionEditorProps) {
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
          onChange={(e) => {
            const updatedSection = {
              ...localSection,
              title: e.target.value,
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Featured Products"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          value={localSection.description || ""}
          onChange={(e) => {
            const updatedSection = {
              ...localSection,
              description: e.target.value,
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          rows={3}
          placeholder="Discover our curated selection of elegant pieces"
        />
      </div>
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
      {/* Manual Product Selection */}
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
      <div className="space-y-2">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showTitle !== false}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                showTitle: e.target.checked,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="mr-2"
          />
          Show Title
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showDescription !== false}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                showDescription: e.target.checked,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="mr-2"
          />
          Show Description
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showViewAllButton !== false}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                showViewAllButton: e.target.checked,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="mr-2"
          />
          Show View All Button
        </label>
      </div>
    </div>
  );
}
