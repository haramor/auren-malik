import { useState, useEffect } from "react";
import { DrinksEcommerceHeroSection } from "@/types/builder";
import { ImageUpload } from "@/components/ui/image-upload";

interface DrinksEcommerceHeroSectionEditorProps {
  section: DrinksEcommerceHeroSection;
  onUpdate: (section: DrinksEcommerceHeroSection) => void;
}

export default function DrinksEcommerceHeroSectionEditor({
  section,
  onUpdate,
}: DrinksEcommerceHeroSectionEditorProps) {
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
                const updated = { ...localSection, showTitle: e.target.checked };
                setLocalSection(updated);
                onUpdate(updated);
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
            const updated = { ...localSection, title: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="REFRESHING ENERGY"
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
                const updated = { ...localSection, showSubtitle: e.target.checked };
                setLocalSection(updated);
                onUpdate(updated);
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
            const updated = { ...localSection, subtitle: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Premium Vodka Soda"
        />
      </div>
      <div>
      </div>
      <div>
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
                const updated = { ...localSection, showPrimaryButton: e.target.checked };
                setLocalSection(updated);
                onUpdate(updated);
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
              const updated = {
                ...localSection,
                primaryButton: {
                  text: e.target.value,
                  href: localSection.primaryButton?.href || "/shop",
                  variant: localSection.primaryButton?.variant || "default",
                },
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="Shop now"
          />
          <input
            type="text"
            value={localSection.primaryButton?.href || ""}
            onChange={(e) => {
              const updated = {
                ...localSection,
                primaryButton: {
                  text: localSection.primaryButton?.text || "SHOP NOW",
                  href: e.target.value || "/shop",
                  variant: localSection.primaryButton?.variant || "default",
                },
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="/shop"
          />
        </div>
      </div>
      <div>
      </div>
      <div>
      </div>
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">
            Hero Image
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={localSection.showHeroImage !== false}
              onChange={(e) => {
                const updated = { ...localSection, showHeroImage: e.target.checked };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2 h-4 w-4"
            />
            <span className="text-xs text-gray-600">Show</span>
          </label>
        </div>
        <ImageUpload
          value={localSection.heroImage?.src || ""}
          onChange={(url) => {
            const updated = {
              ...localSection,
              heroImage: {
                src: url || "/api/placeholder/600/800",
                alt: "Hero Image",
                width: 600,
                height: 800
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          label=""
          className="h-32"
          heightClass="h-24"
          maxSizeMB={5}
        />
      </div>
      <div>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.useImageAsBackground || false}
            onChange={(e) => {
              const updated = { ...localSection, useImageAsBackground: e.target.checked };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2 h-4 w-4"
          />
          <span className="text-sm text-gray-700">Use Image as Full Background</span>
        </label>
      </div>
    </div>
  );
}