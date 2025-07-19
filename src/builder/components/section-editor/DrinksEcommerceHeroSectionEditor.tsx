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
          placeholder="REFRESHING ENERGY"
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
          placeholder="Premium Vodka Soda"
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
          placeholder="Experience the perfect blend of premium vodka and sparkling water with natural flavors. Zero sugar, maximum taste."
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
            const updated = {
              ...localSection,
              badge: {
                ...localSection.badge,
                text: e.target.value,
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="NEW FLAVOR"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Primary Button Text
        </label>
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
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Secondary Button Text
        </label>
        <input
          type="text"
          value={localSection.secondaryButton?.text || ""}
          onChange={(e) => {
            const updated = {
              ...localSection,
              secondaryButton: {
                text: e.target.value,
                href: localSection.secondaryButton?.href || "/about",
                variant: localSection.secondaryButton?.variant || "outline",
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="LEARN MORE"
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
            const updated = {
              ...localSection,
              secondaryButton: {
                text: localSection.secondaryButton?.text || "LEARN MORE",
                href: e.target.value || "/about",
                variant: localSection.secondaryButton?.variant || "outline",
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="/about"
        />
      </div>
      <ImageUpload
        value={localSection.heroImage?.src || ""}
        onChange={(url) => {
          const updated = {
            ...localSection,
            heroImage: {
              ...localSection.heroImage,
              src: url,
              alt: localSection.heroImage?.alt || "Hero Image",
            },
          };
          setLocalSection(updated);
          onUpdate(updated);
        }}
        label="Hero Image"
        className="h-32"
        heightClass="h-24"
        maxSizeMB={5}
      />
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Layout
        </label>
        <select
          value={localSection.layout || "split"}
          onChange={(e) => {
            const layout = e.target.value as "split" | "centered";
            const updated = { ...localSection, layout };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          <option value="split">Split (Image + Text)</option>
          <option value="centered">Centered</option>
        </select>
      </div>
      <div className="space-y-2">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Display Options</h4>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showGlowEffects ?? true}
            onChange={(e) => {
              const updated = { ...localSection, showGlowEffects: e.target.checked };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2"
          />
          Show Glow Effects
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showBadge ?? true}
            onChange={(e) => {
              const updated = { ...localSection, showBadge: e.target.checked };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2"
          />
          Show Badge
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showSubtitle ?? true}
            onChange={(e) => {
              const updated = { ...localSection, showSubtitle: e.target.checked };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2"
          />
          Show Subtitle
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showDescription ?? true}
            onChange={(e) => {
              const updated = { ...localSection, showDescription: e.target.checked };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2"
          />
          Show Description
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showPrimaryButton ?? true}
            onChange={(e) => {
              const updated = { ...localSection, showPrimaryButton: e.target.checked };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2"
          />
          Show Primary Button
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showSecondaryButton ?? true}
            onChange={(e) => {
              const updated = { ...localSection, showSecondaryButton: e.target.checked };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2"
          />
          Show Secondary Button
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showHeroImage ?? true}
            onChange={(e) => {
              const updated = { ...localSection, showHeroImage: e.target.checked };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2"
          />
          Show Hero Image
        </label>
      </div>
    </div>
  );
}