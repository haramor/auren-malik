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
          placeholder="UNLOCK YOUR POTENTIAL"
        />
      </div>
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">
            Subtitle
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={localSection.showSubtitle !== false}
              onChange={(e) => {
                const updatedSection = {
                  ...localSection,
                  showSubtitle: e.target.checked,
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
          rows={3}
          placeholder="Engineered for athletes. Designed for you."
        />
      </div>
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">
            Badge Text
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={localSection.showBadge !== false}
              onChange={(e) => {
                const updatedSection = {
                  ...localSection,
                  showBadge: e.target.checked,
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
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">
            Primary Button
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={localSection.showPrimaryButton !== false}
              onChange={(e) => {
                const updatedSection = {
                  ...localSection,
                  showPrimaryButton: e.target.checked,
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
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">
            Secondary Button
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={localSection.showSecondaryButton !== false}
              onChange={(e) => {
                const updatedSection = {
                  ...localSection,
                  showSecondaryButton: e.target.checked,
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
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">
            Hero Image
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={localSection.showImage !== false}
              onChange={(e) => {
                const updatedSection = {
                  ...localSection,
                  showImage: e.target.checked,
                };
                setLocalSection(updatedSection);
                onUpdate(updatedSection);
              }}
              className="mr-2 h-4 w-4"
            />
            <span className="text-xs text-gray-600">Show</span>
          </label>
        </div>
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
          label=""
          className="h-32"
          heightClass="h-24"
          maxSizeMB={10}
        />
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
    </div>
  );
}
