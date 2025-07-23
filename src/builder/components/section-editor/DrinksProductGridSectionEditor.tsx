import { useState, useEffect } from "react";
import { DrinksProductGridSection } from "@/types/builder";
import { ProductSelector } from "../product-selector";

interface DrinksProductGridSectionEditorProps {
  section: DrinksProductGridSection;
  onUpdate: (section: DrinksProductGridSection) => void;
  siteId?: string;
}

export default function DrinksProductGridSectionEditor({
  section,
  onUpdate,
  siteId,
}: DrinksProductGridSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">
            Section Title
          </label>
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
              className="mr-2 h-4 w-4"
            />
            <span className="text-xs text-gray-600">Show</span>
          </label>
        </div>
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
          placeholder="OUR FLAVORS"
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
              checked={localSection.showDescription !== false}
              onChange={(e) => {
                const updatedSection = {
                  ...localSection,
                  showDescription: e.target.checked,
                };
                setLocalSection(updatedSection);
                onUpdate(updatedSection);
              }}
              className="mr-2 h-4 w-4"
            />
            <span className="text-xs text-gray-600">Show</span>
          </label>
        </div>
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
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Discover our premium collection of refreshing beverages"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Grid Columns
          </label>
          <select
            value={localSection.gridCols || 3}
            onChange={(e) => {
              const val = parseInt(e.target.value, 10);
              const allowed: Array<1 | 2 | 3 | 4 | 5 | 6> = [1, 2, 3, 4, 5, 6];
              const updatedSection = {
                ...localSection,
                gridCols: allowed.includes(val as 1 | 2 | 3 | 4 | 5 | 6)
                  ? (val as 1 | 2 | 3 | 4 | 5 | 6)
                  : 3,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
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
            Maximum Products
          </label>
          <input
            type="number"
            min="1"
            max="50"
            value={localSection.maxProducts || 6}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                maxProducts: parseInt(e.target.value) || 6,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">
            View All Button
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
              className="mr-2 h-4 w-4"
            />
            <span className="text-xs text-gray-600">Show</span>
          </label>
        </div>
        <div className="space-y-2">
          <input
            type="text"
            value={localSection.viewAllText || ""}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                viewAllText: e.target.value,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="VIEW ALL FLAVORS"
          />
          <input
            type="text"
            value={localSection.viewAllLink || ""}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                viewAllLink: e.target.value,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="/shop"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Empty State Message
        </label>
        <input
          type="text"
          value={localSection.emptyStateMessage || ""}
          onChange={(e) => {
            const updatedSection = {
              ...localSection,
              emptyStateMessage: e.target.value,
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="No flavors available"
        />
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