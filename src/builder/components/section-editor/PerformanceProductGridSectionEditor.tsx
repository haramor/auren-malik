import { useState, useEffect } from "react";
import { PerformanceProductGridSection } from "@/types/builder";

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
          placeholder="FEATURED PRODUCTS"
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
          Max Products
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
      <div className="grid grid-cols-2 gap-4">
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
            placeholder="VIEW ALL"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            View All Link
          </label>
          <input
            type="text"
            value={localSection.viewAllLink || ""}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                viewAllLink: e.target.value,
              })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="/products"
          />
        </div>
      </div>
      <div className="space-y-2">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showTitle !== false}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                showTitle: e.target.checked,
              })
            }
            className="mr-2"
          />
          Show Title
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showDescription !== false}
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
            checked={localSection.showViewAllButton !== false}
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
            checked={localSection.showCategory !== false}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                showCategory: e.target.checked,
              })
            }
            className="mr-2"
          />
          Show Category
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showFeaturedOnly === true}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                showFeaturedOnly: e.target.checked,
              })
            }
            className="mr-2"
          />
          Show Featured Products Only
        </label>
      </div>
    </div>
  );
}
