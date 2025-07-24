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
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">
            Description
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={localSection.showDescription !== false}
              onChange={(e) => {
                const updated = { ...localSection, showDescription: e.target.checked };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2 h-4 w-4"
            />
            <span className="text-xs text-gray-600">Show</span>
          </label>
        </div>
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
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">
            Badge Text
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={localSection.showBadge !== false}
              onChange={(e) => {
                const updated = { ...localSection, showBadge: e.target.checked };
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
            placeholder="SHOP NOW"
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
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">
            Secondary Button
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={localSection.showSecondaryButton !== false}
              onChange={(e) => {
                const updated = { ...localSection, showSecondaryButton: e.target.checked };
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
                ...localSection.heroImage,
                src: url,
                alt: localSection.heroImage?.alt || "Hero Image",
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
      <div>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showGlowEffects !== false}
            onChange={(e) => {
              const updated = { ...localSection, showGlowEffects: e.target.checked };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2 h-4 w-4"
          />
          <span className="text-sm text-gray-700">Show Glow Effects</span>
        </label>
      </div>
    </div>
  );
}