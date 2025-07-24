import { useState, useEffect } from "react";
import { FashionEcommerceHeroSection, Page } from "@/types/builder";
import { ImageUpload } from "@/components/ui/image-upload";

interface FashionEcommerceHeroSectionEditorProps {
  section: FashionEcommerceHeroSection;
  onUpdate: (section: FashionEcommerceHeroSection) => void;
  pages?: Page[];
}

type FashionEcommerceHeroSectionEditorState = FashionEcommerceHeroSection & {
  showBadge?: boolean;
  showTitle?: boolean;
  showSubtitle?: boolean;
  showDescription?: boolean;
  showPrimaryButton?: boolean;
  showSecondaryButton?: boolean;
  showImage?: boolean;
  heroImageUpload?: string;
};

export default function FashionEcommerceHeroSectionEditor({
  section,
  onUpdate,
}: // pages = [],
FashionEcommerceHeroSectionEditorProps) {
  const [localSection, setLocalSection] =
    useState<FashionEcommerceHeroSectionEditorState>(section);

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
          placeholder="Luxury Fashion Collection"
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
            const updated = { ...localSection, subtitle: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Autumn/Winter 2024"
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
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Discover our exclusive collection of premium fashion pieces."
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Badge Text
        </label>
        <input
          type="text"
          value={localSection.badge?.text || "New Collection"}
          onChange={(e) => {
            const updated = {
              ...localSection,
              badge: {
                text: e.target.value,
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="New Collection"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Primary Button Text
        </label>
        <input
          type="text"
          value={localSection.primaryButton?.text || "Shop Now"}
          onChange={(e) => {
            const updated = {
              ...localSection,
              primaryButton: {
                ...localSection.primaryButton,
                text: e.target.value,
                href: localSection.primaryButton?.href || "/products",
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Shop Now"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Primary Button Link
        </label>
        <input
          type="text"
          value={localSection.primaryButton?.href || "/products"}
          onChange={(e) => {
            const updated = {
              ...localSection,
              primaryButton: {
                ...localSection.primaryButton,
                text: localSection.primaryButton?.text || "Shop Now",
                href: e.target.value,
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="/products"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Secondary Button Text
        </label>
        <input
          type="text"
          value={localSection.secondaryButton?.text || "View Lookbook"}
          onChange={(e) => {
            const updated = {
              ...localSection,
              secondaryButton: {
                ...localSection.secondaryButton,
                text: e.target.value,
                href: localSection.secondaryButton?.href || "/lookbook",
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="View Lookbook"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Secondary Button Link
        </label>
        <input
          type="text"
          value={localSection.secondaryButton?.href || "/lookbook"}
          onChange={(e) => {
            const updated = {
              ...localSection,
              secondaryButton: {
                ...localSection.secondaryButton,
                text: localSection.secondaryButton?.text || "View Lookbook",
                href: e.target.value,
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="/lookbook"
        />
      </div>
      <div>
        <ImageUpload
          value={localSection.heroImageUpload || ""}
          onChange={(url) => {
            const updated = {
              ...localSection,
              heroImageUpload: url,
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          label="Hero Image (Upload)"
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
          value={localSection.layout}
          onChange={(e) => {
            const updated = {
              ...localSection,
              layout: e.target.value as "centered" | "split",
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          <option value="split">Split</option>
          <option value="centered">Centered</option>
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
              const updated = {
                ...localSection,
                showBadge: e.target.checked,
              };
              setLocalSection(updated);
              onUpdate(updated);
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
              const updated = {
                ...localSection,
                showTitle: e.target.checked,
              };
              setLocalSection(updated);
              onUpdate(updated);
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
              const updated = {
                ...localSection,
                showSubtitle: e.target.checked,
              };
              setLocalSection(updated);
              onUpdate(updated);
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
              const updated = {
                ...localSection,
                showDescription: e.target.checked,
              };
              setLocalSection(updated);
              onUpdate(updated);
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
              const updated = {
                ...localSection,
                showPrimaryButton: e.target.checked,
              };
              setLocalSection(updated);
              onUpdate(updated);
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
              const updated = {
                ...localSection,
                showSecondaryButton: e.target.checked,
              };
              setLocalSection(updated);
              onUpdate(updated);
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
              const updated = {
                ...localSection,
                showImage: e.target.checked,
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="showImage" className="ml-2 text-sm text-gray-700">
            Show Hero Image
          </label>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showGlowEffects ?? true}
            onChange={(e) => {
              const updated = {
                ...localSection,
                showGlowEffects: e.target.checked,
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label className="ml-2 text-sm text-gray-700">
            Show Glow Effects
          </label>
        </div>
      </div>
    </div>
  );
}
