import { useState, useEffect } from "react";
import { ProductDetailsSection } from "@/types/builder";

interface ProductDetailsSectionEditorProps {
  section: ProductDetailsSection;
  onUpdate: (section: ProductDetailsSection) => void;
}

export default function ProductDetailsSectionEditor({
  section,
  onUpdate,
}: ProductDetailsSectionEditorProps) {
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
          Layout
        </label>
        <select
          value={localSection.layout || "side-by-side"}
          onChange={(e) =>
            setLocalSection({
              ...localSection,
              layout: e.target.value as
                | "side-by-side"
                | "stacked"
                | "full-width",
            })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          <option value="side-by-side">Side by Side</option>
          <option value="stacked">Stacked</option>
          <option value="full-width">Full Width</option>
        </select>
      </div>
      <div className="space-y-2">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showQuantitySelector !== false}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                showQuantitySelector: e.target.checked,
              })
            }
            className="mr-2"
          />
          Show Quantity Selector
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showAddToCartButton !== false}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                showAddToCartButton: e.target.checked,
              })
            }
            className="mr-2"
          />
          Show Add to Cart Button
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showVariantSelector !== false}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                showVariantSelector: e.target.checked,
              })
            }
            className="mr-2"
          />
          Show Variant Selector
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
            checked={localSection.showSpecifications !== false}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                showSpecifications: e.target.checked,
              })
            }
            className="mr-2"
          />
          Show Specifications
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showBreadcrumbs !== false}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                showBreadcrumbs: e.target.checked,
              })
            }
            className="mr-2"
          />
          Show Breadcrumbs
        </label>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Background Color
          </label>
          <input
            type="color"
            value={localSection.backgroundColor || "#ffffff"}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                backgroundColor: e.target.value,
              })
            }
            className="w-full h-10 px-1 py-1 border border-gray-300 rounded-md"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Text Color
          </label>
          <input
            type="color"
            value={localSection.textColor || "#000000"}
            onChange={(e) =>
              setLocalSection({ ...localSection, textColor: e.target.value })
            }
            className="w-full h-10 px-1 py-1 border border-gray-300 rounded-md"
          />
        </div>
      </div>
    </div>
  );
}
