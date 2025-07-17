import { useState, useEffect } from "react";
import { CategoryGridSection, Page } from "@/types/builder";
import { ProductSelector } from "../product-selector";

interface CategoryGridSectionEditorProps {
  section: CategoryGridSection;
  onUpdate: (section: CategoryGridSection) => void;
  pages?: Page[];
  siteId?: string;
}

export default function CategoryGridSectionEditor({
  section,
  onUpdate,
  siteId,
}: CategoryGridSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Category Name
        </label>
        <input
          type="text"
          value={localSection.categoryName || ""}
          onChange={(e) => {
            const updated = { ...localSection, categoryName: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Category Slug
        </label>
        <input
          type="text"
          value={localSection.categorySlug || ""}
          onChange={(e) => {
            const updated = { ...localSection, categorySlug: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="e.g., apparel, accessories"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Category Description
        </label>
        <textarea
          value={localSection.categoryDescription || ""}
          onChange={(e) => {
            const updated = {
              ...localSection,
              categoryDescription: e.target.value,
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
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
          label="Select Products for Category"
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
      <div className="space-y-2">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showBreadcrumb ?? false}
            onChange={(e) => {
              const updated = {
                ...localSection,
                showBreadcrumb: e.target.checked,
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2"
          />
          Show Breadcrumb
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showCategoryNavigation ?? false}
            onChange={(e) => {
              const updated = {
                ...localSection,
                showCategoryNavigation: e.target.checked,
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2"
          />
          Show Category Navigation
        </label>
      </div>
      {/* Removed Update Section button for instant apply */}
    </div>
  );
}
