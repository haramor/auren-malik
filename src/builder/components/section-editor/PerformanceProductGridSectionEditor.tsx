import { useState, useEffect } from "react";
import { PerformanceProductGridSection } from "@/types/builder";

// Type for grid columns
type GridCols = 1 | 2 | 3 | 4 | 5 | 6;

// Type guard to check if a number is a valid grid column value
function isValidGridCols(value: number): value is GridCols {
  return [1, 2, 3, 4, 5, 6].includes(value);
}

interface PerformanceProductGridSectionEditorProps {
  section: PerformanceProductGridSection;
  onUpdate: (section: PerformanceProductGridSection) => void;
}

export default function PerformanceProductGridSectionEditor({
  section,
  onUpdate,
}: PerformanceProductGridSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">
            Title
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
          placeholder="FEATURED PRODUCTS"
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
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          rows={2}
          placeholder="Discover our latest high-performance athletic wear"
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
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Max Products
        </label>
        <input
          type="number"
          value={localSection.maxProducts || 8}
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
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Button Text
            </label>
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
              placeholder="VIEW ALL"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Button Link
            </label>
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
              placeholder="/products"
            />
          </div>
        </div>
      </div>
      <div className="space-y-2">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showCategory !== false}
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
          Show Category
        </label>
      </div>
    </div>
  );
}
