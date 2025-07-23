import { useState, useEffect } from "react";
import { FitnessEcommerceHeroSection } from "@/types/builder";
import { ImageUpload } from "@/components/ui/image-upload";

interface FitnessEcommerceHeroSectionEditorProps {
  section: FitnessEcommerceHeroSection;
  onUpdate: (section: FitnessEcommerceHeroSection) => void;
}

type FitnessEcommerceHeroSectionEditorState = FitnessEcommerceHeroSection & {
  showBadge?: boolean;
  showTitle?: boolean;
  showSubtitle?: boolean;
  showDescription?: boolean;
  showPrimaryButton?: boolean;
  showSecondaryButton?: boolean;
  showImage?: boolean;
  heroImageUpload?: string;
};

export default function FitnessEcommerceHeroSectionEditor({
  section,
  onUpdate,
}: FitnessEcommerceHeroSectionEditorProps) {
  const [localSection, setLocalSection] =
    useState<FitnessEcommerceHeroSectionEditorState>(section);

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
                const updated = {
                  ...localSection,
                  showTitle: e.target.checked,
                };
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
          placeholder="Unleash Your Potential"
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
                const updated = {
                  ...localSection,
                  showSubtitle: e.target.checked,
                };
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
          placeholder="Gear for Every Athlete"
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
                const updated = {
                  ...localSection,
                  showDescription: e.target.checked,
                };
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
          placeholder="Shop the latest in fitness apparel and equipment. Built for performance, designed for you."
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
                const updated = {
                  ...localSection,
                  showBadge: e.target.checked,
                };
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
          placeholder="NEW"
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
                const updated = {
                  ...localSection,
                  showPrimaryButton: e.target.checked,
                };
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
                  ...localSection.primaryButton,
                  text: e.target.value,
                  href: localSection.primaryButton?.href || "/products",
                },
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="Shop Fitness Gear"
          />
          <input
            type="text"
            value={localSection.primaryButton?.href || ""}
            onChange={(e) => {
              const updated = {
                ...localSection,
                primaryButton: {
                  ...localSection.primaryButton,
                  href: e.target.value,
                  text: localSection.primaryButton?.text || "Shop Fitness Gear",
                },
              };
              setLocalSection(updated);
              onUpdate(updated);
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
                const updated = {
                  ...localSection,
                  showSecondaryButton: e.target.checked,
                };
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
                  ...localSection.secondaryButton,
                  text: e.target.value,
                  href: localSection.secondaryButton?.href || "/programs",
                },
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="Explore Programs"
          />
          <input
            type="text"
            value={localSection.secondaryButton?.href || ""}
            onChange={(e) => {
              const updated = {
                ...localSection,
                secondaryButton: {
                  ...localSection.secondaryButton,
                  href: e.target.value,
                  text: localSection.secondaryButton?.text || "Explore Programs",
                },
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="/programs"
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
                const updated = {
                  ...localSection,
                  showImage: e.target.checked,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2 h-4 w-4"
            />
            <span className="text-xs text-gray-600">Show</span>
          </label>
        </div>
        <ImageUpload
          value={localSection.heroImageUpload || ""}
          onChange={(url) => {
            const updated = {
              ...localSection,
              heroImage: url
                ? { src: url, alt: localSection.heroImage?.alt || "Hero Image" }
                : undefined,
              heroImageUpload: url,
            };
            setLocalSection(updated);
            onUpdate(updated);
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
          <option value="split">Split Layout</option>
          <option value="centered">Centered Layout</option>
        </select>
      </div>
      <div>
        <label className="flex items-center">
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
            className="mr-2 h-4 w-4"
          />
          <span className="text-sm text-gray-700">Show Glow Effects</span>
        </label>
      </div>
    </div>
  );
}
