import { useState, useEffect } from "react";
import { SkincareProductGridSection, Page } from "@/types/builder";
import { ProductSelector } from "../product-selector";
import LinkPicker from "../link-picker";

interface SkincareProductGridSectionEditorProps {
  section: SkincareProductGridSection;
  onUpdate: (section: SkincareProductGridSection) => void;
  pages?: Page[];
  siteId?: string;
}

export default function SkincareProductGridSectionEditor({
  section,
  onUpdate,
  pages = [],
  siteId,
}: SkincareProductGridSectionEditorProps) {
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
          placeholder="Featured Skincare Products"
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
          placeholder="Curated selection from our skincare collection"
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
          label="Select Products for Skincare Grid"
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
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          View All Button Text
        </label>
        <input
          type="text"
          value={localSection.viewAllText || ""}
          onChange={(e) => {
            const updated = { ...localSection, viewAllText: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="View all"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Empty State Message
        </label>
        <input
          type="text"
          value={localSection.emptyStateMessage || ""}
          onChange={(e) => {
            const updated = {
              ...localSection,
              emptyStateMessage: e.target.value,
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="No products available yet."
        />
      </div>
      <div className="space-y-2">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showFeaturedOnly ?? false}
            onChange={(e) => {
              const updated = {
                ...localSection,
                showFeaturedOnly: e.target.checked,
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2"
          />
          Show Featured Only
        </label>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Primary Color
        </label>
        <input
          type="text"
          value={localSection.primaryColor || ""}
          onChange={(e) => {
            const updated = { ...localSection, primaryColor: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="#22c55e or green-600"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Secondary Color
        </label>
        <input
          type="text"
          value={localSection.secondaryColor || ""}
          onChange={(e) => {
            const updated = { ...localSection, secondaryColor: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="#a7f3d0 or green-200"
        />
      </div>
      <div className="space-y-2">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showTitle ?? true}
            onChange={(e) => {
              const updated = { ...localSection, showTitle: e.target.checked };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2"
          />
          Show Section Title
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
            className="mr-2"
          />
          Show Description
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
            className="mr-2"
          />
          Show View All Button
        </label>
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
