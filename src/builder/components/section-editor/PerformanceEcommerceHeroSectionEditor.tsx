import { useState, useEffect } from "react";
import { PerformanceEcommerceHeroSection } from "@/types/builder";
import { ImageUpload } from "@/components/ui/image-upload";

interface PerformanceEcommerceHeroSectionEditorProps {
  section: PerformanceEcommerceHeroSection;
  onUpdate: (section: PerformanceEcommerceHeroSection) => void;
}

type PerformanceEcommerceHeroSectionEditorState =
  PerformanceEcommerceHeroSection & {
    showBadge?: boolean;
    showTitle?: boolean;
    showSubtitle?: boolean;
    showDescription?: boolean;
    showPrimaryButton?: boolean;
    showSecondaryButton?: boolean;
    showImage?: boolean;
    heroImageUpload?: string; // for upload field
  };

export default function PerformanceEcommerceHeroSectionEditor({
  section,
  onUpdate,
}: PerformanceEcommerceHeroSectionEditorProps) {
  const [localSection, setLocalSection] =
    useState<PerformanceEcommerceHeroSectionEditorState>(section);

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
          placeholder="UNLOCK YOUR POTENTIAL"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Subtitle
        </label>
        <input
          type="text"
          value={localSection.subtitle || ""}
          onChange={(e) => {
            const updatedSection = {
              ...localSection,
              subtitle: e.target.value,
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Performance Apparel"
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
          placeholder="Engineered for athletes. Designed for you."
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Badge Text
        </label>
        <input
          type="text"
          value={localSection.badge?.text || ""}
          onChange={(e) => {
            const updatedSection = {
              ...localSection,
              badge: {
                ...localSection.badge,
                text: e.target.value,
              },
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="NEW COLLECTION"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Primary Button Text
          </label>
          <input
            type="text"
            value={localSection.primaryButton?.text || ""}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                primaryButton: {
                  text: e.target.value,
                  href: localSection.primaryButton?.href || "",
                  variant: localSection.primaryButton?.variant,
                },
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="SHOP NOW"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Primary Button Link
          </label>
          <input
            type="text"
            value={localSection.primaryButton?.href || ""}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                primaryButton: {
                  text: localSection.primaryButton?.text || "",
                  href: e.target.value,
                  variant: localSection.primaryButton?.variant,
                },
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="/products"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Secondary Button Text
          </label>
          <input
            type="text"
            value={localSection.secondaryButton?.text || ""}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                secondaryButton: {
                  text: e.target.value,
                  href: localSection.secondaryButton?.href || "",
                  variant: localSection.secondaryButton?.variant,
                },
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="EXPLORE"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Secondary Button Link
          </label>
          <input
            type="text"
            value={localSection.secondaryButton?.href || ""}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                secondaryButton: {
                  text: localSection.secondaryButton?.text || "",
                  href: e.target.value,
                  variant: localSection.secondaryButton?.variant,
                },
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="/collections"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Layout
        </label>
        <select
          value={localSection.layout || "split"}
          onChange={(e) => {
            const value =
              e.target.value === "centered" || e.target.value === "split"
                ? e.target.value
                : "split";
            const updatedSection = {
              ...localSection,
              layout: value as "split" | "centered",
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          <option value="split">Split Layout</option>
          <option value="centered">Centered Layout</option>
        </select>
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-medium text-gray-700">
          Show/Hide Sections
        </h4>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="showBadge"
            checked={localSection.showBadge !== false}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                showBadge: e.target.checked,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="showBadge" className="ml-2 text-sm text-gray-700">
            Show Badge
          </label>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="showTitle"
            checked={localSection.showTitle !== false}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                showTitle: e.target.checked,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="showTitle" className="ml-2 text-sm text-gray-700">
            Show Title
          </label>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="showSubtitle"
            checked={localSection.showSubtitle !== false}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                showSubtitle: e.target.checked,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="showSubtitle" className="ml-2 text-sm text-gray-700">
            Show Subtitle
          </label>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="showDescription"
            checked={localSection.showDescription !== false}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                showDescription: e.target.checked,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label
            htmlFor="showDescription"
            className="ml-2 text-sm text-gray-700"
          >
            Show Description
          </label>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="showPrimaryButton"
            checked={localSection.showPrimaryButton !== false}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                showPrimaryButton: e.target.checked,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label
            htmlFor="showPrimaryButton"
            className="ml-2 text-sm text-gray-700"
          >
            Show Primary Button
          </label>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="showSecondaryButton"
            checked={localSection.showSecondaryButton !== false}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                showSecondaryButton: e.target.checked,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label
            htmlFor="showSecondaryButton"
            className="ml-2 text-sm text-gray-700"
          >
            Show Secondary Button
          </label>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="showImage"
            checked={localSection.showImage !== false}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                showImage: e.target.checked,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="showImage" className="ml-2 text-sm text-gray-700">
            Show Hero Image
          </label>
        </div>
      </div>

      <div>
        <ImageUpload
          value={localSection.heroImageUpload || ""}
          onChange={(url) => {
            const updatedSection = {
              ...localSection,
              heroImage: url
                ? { src: url, alt: localSection.heroImage?.alt || "Hero Image" }
                : undefined,
              heroImageUpload: url,
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
          label="Hero Image (optional)"
          className="h-32"
          heightClass="h-24"
          maxSizeMB={10}
        />
      </div>
    </div>
  );
}
