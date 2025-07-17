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

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Layout
        </label>
        <select
          value={localSection.layout || "side-by-side"}
          onChange={(e) => {
            const updatedSection = {
              ...localSection,
              layout: e.target.value as
                | "side-by-side"
                | "stacked"
                | "full-width",
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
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
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                showQuantitySelector: e.target.checked,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="mr-2"
          />
          Show Quantity Selector
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showAddToCartButton !== false}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                showAddToCartButton: e.target.checked,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="mr-2"
          />
          Show Add to Cart Button
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showVariantSelector !== false}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                showVariantSelector: e.target.checked,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="mr-2"
          />
          Show Variant Selector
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
            checked={localSection.showSpecifications !== false}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                showSpecifications: e.target.checked,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="mr-2"
          />
          Show Specifications
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showBreadcrumbs !== false}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                showBreadcrumbs: e.target.checked,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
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
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                backgroundColor: e.target.value,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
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
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                textColor: e.target.value,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="w-full h-10 px-1 py-1 border border-gray-300 rounded-md"
          />
        </div>
      </div>
    </div>
  );
}
