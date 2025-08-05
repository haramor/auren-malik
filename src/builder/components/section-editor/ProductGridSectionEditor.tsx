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
          onChange={(e) => {
            const updated = { ...localSection, title: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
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
            const updated = { ...localSection, description: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Discover our curated selection of products."
        />
      </div>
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
          label="Select Products for Grid"
        />
      )}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Grid Columns
        </label>
        <select
          value={localSection.gridCols}
          onChange={(e) => {
            const updated = {
              ...localSection,
              gridCols: parseInt(e.target.value) as 1 | 2 | 3 | 4 | 5 | 6,
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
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
        <label className="block text-sm font-medium text-gray-700 mb-1">
          View All Link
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
      <div className="space-y-2">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showTitle ?? false}
            onChange={(e) => {
              const updated = { ...localSection, showTitle: e.target.checked };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2"
          />
          Show Title
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showViewAllButton ?? false}
            onChange={(e) => {
              const updated = {
                ...localSection,
                showViewAllButton: e.target.checked,
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2"
          />
          Show View All Button
        </label>
      </div>
      {/* Removed Update Section button for instant apply */}
    </div>
  );
}
