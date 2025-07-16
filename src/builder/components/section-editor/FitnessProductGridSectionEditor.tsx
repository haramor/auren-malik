import { useState, useEffect } from "react";
import { FitnessProductGridSection, Page } from "@/types/builder";
import { ProductSelector } from "../product-selector";
import LinkPicker from "../link-picker";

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

  useEffect(() => {
    onUpdate(localSection);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localSection]);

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
            setLocalSection({
              ...localSection,
              title: e.target.value,
            })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Featured Fitness Gear"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          value={localSection.description || ""}
          onChange={(e) =>
            setLocalSection({
              ...localSection,
              description: e.target.value,
            })
          }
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
          onProductsChange={(productIds) =>
            setLocalSection({
              ...localSection,
              selectedProducts: productIds,
            })
          }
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
            setLocalSection({
              ...localSection,
              viewAllLink: val,
            })
          }
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          View All Button Text
        </label>
        <input
          type="text"
          value={localSection.viewAllText || ""}
          onChange={(e) =>
            setLocalSection({
              ...localSection,
              viewAllText: e.target.value,
            })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="View all"
        />
      </div>
      <div className="space-y-2">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showTitle ?? true}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                showTitle: e.target.checked,
              })
            }
            className="mr-2"
          />
          Show Section Title
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showDescription ?? true}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                showDescription: e.target.checked,
              })
            }
            className="mr-2"
          />
          Show Description
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showViewAllButton ?? true}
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
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showCategory ?? true}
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
    </div>
  );
}
