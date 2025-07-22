import { useState, useEffect } from "react";
import { SkincareEcommerceHeroSection, Page } from "@/types/builder";
import LinkPicker from "../link-picker";

interface SkincareEcommerceHeroSectionEditorProps {
  section: SkincareEcommerceHeroSection;
  onUpdate: (section: SkincareEcommerceHeroSection) => void;
  pages?: Page[];
}

export default function SkincareEcommerceHeroSectionEditor({
  section,
  onUpdate,
  pages = [],
}: SkincareEcommerceHeroSectionEditorProps) {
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
          placeholder="Radiant Skincare Collection"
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
          placeholder="Spring/Summer 2024"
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
          placeholder="Discover our exclusive collection of premium skincare essentials."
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
                text: e.target.value,
                variant: localSection.badge?.variant || "default",
                color: localSection.badge?.color || "",
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="New Arrival"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Badge Variant
        </label>
        <select
          value={localSection.badge?.variant || "default"}
          onChange={(e) => {
            const updated = {
              ...localSection,
              badge: {
                text: localSection.badge?.text || "New Arrival",
                variant: e.target.value as
                  | "default"
                  | "secondary"
                  | "destructive"
                  | "outline",
                color: localSection.badge?.color || "",
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          <option value="default">Default</option>
          <option value="secondary">Secondary</option>
          <option value="destructive">Destructive</option>
          <option value="outline">Outline</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Badge Color
        </label>
        <input
          type="text"
          value={localSection.badge?.color || ""}
          onChange={(e) => {
            const updated = {
              ...localSection,
              badge: {
                text: localSection.badge?.text || "New Arrival",
                variant: localSection.badge?.variant || "default",
                color: e.target.value,
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="#22c55e or green-600"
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
          Primary Button Variant
        </label>
        <select
          value={localSection.primaryButton?.variant || "default"}
          onChange={(e) => {
            const updated = {
              ...localSection,
              primaryButton: {
                ...localSection.primaryButton,
                variant: e.target.value as
                  | "default"
                  | "destructive"
                  | "outline"
                  | "secondary"
                  | "ghost"
                  | "link",
                text: localSection.primaryButton?.text || "Shop Now",
                href: localSection.primaryButton?.href || "/products",
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          <option value="default">Default</option>
          <option value="destructive">Destructive</option>
          <option value="outline">Outline</option>
          <option value="secondary">Secondary</option>
          <option value="ghost">Ghost</option>
          <option value="link">Link</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Primary Button Link
        </label>
        <LinkPicker
          pages={pages}
          value={localSection.primaryButton?.href || ""}
          onChange={(val) => {
            const updated = {
              ...localSection,
              primaryButton: {
                ...localSection.primaryButton,
                text: localSection.primaryButton?.text || "Shop Now",
                href: val,
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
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
                ...localSection.secondaryButton,
                text: e.target.value,
                href: localSection.secondaryButton?.href || "/about",
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Learn More"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Secondary Button Variant
        </label>
        <select
          value={localSection.secondaryButton?.variant || "outline"}
          onChange={(e) => {
            const updated = {
              ...localSection,
              secondaryButton: {
                ...localSection.secondaryButton,
                variant: e.target.value as
                  | "default"
                  | "destructive"
                  | "outline"
                  | "secondary"
                  | "ghost"
                  | "link",
                text: localSection.secondaryButton?.text || "Learn More",
                href: localSection.secondaryButton?.href || "/about",
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          <option value="default">Default</option>
          <option value="destructive">Destructive</option>
          <option value="outline">Outline</option>
          <option value="secondary">Secondary</option>
          <option value="ghost">Ghost</option>
          <option value="link">Link</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Hero Image URL
        </label>
        <input
          type="text"
          value={localSection.heroImage?.src || ""}
          onChange={(e) => {
            const updated = {
              ...localSection,
              heroImage: {
                ...localSection.heroImage,
                src: e.target.value,
                alt: localSection.heroImage?.alt || "Skincare hero image",
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="/skincare-hero.jpg"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Hero Image Alt Text
        </label>
        <input
          type="text"
          value={localSection.heroImage?.alt || ""}
          onChange={(e) => {
            const updated = {
              ...localSection,
              heroImage: {
                ...localSection.heroImage,
                alt: e.target.value,
                src: localSection.heroImage?.src || "",
                width: localSection.heroImage?.width,
                height: localSection.heroImage?.height,
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Skincare hero image"
        />
      </div>
      <div className="flex gap-2">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Hero Image Width
          </label>
          <input
            type="number"
            value={localSection.heroImage?.width || 600}
            onChange={(e) => {
              const updated = {
                ...localSection,
                heroImage: {
                  ...localSection.heroImage,
                  width: parseInt(e.target.value) || 600,
                  src: localSection.heroImage?.src || "",
                  alt: localSection.heroImage?.alt || "Skincare hero image",
                  height: localSection.heroImage?.height,
                },
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="600"
          />
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Hero Image Height
          </label>
          <input
            type="number"
            value={localSection.heroImage?.height || 600}
            onChange={(e) => {
              const updated = {
                ...localSection,
                heroImage: {
                  ...localSection.heroImage,
                  height: parseInt(e.target.value) || 600,
                  src: localSection.heroImage?.src || "",
                  alt: localSection.heroImage?.alt || "Skincare hero image",
                  width: localSection.heroImage?.width,
                },
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="600"
          />
        </div>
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
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Background Color
        </label>
        <input
          type="text"
          value={localSection.backgroundColor || ""}
          onChange={(e) => {
            const updated = {
              ...localSection,
              backgroundColor: e.target.value,
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="bg-green-50 or #f0fdf4"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Text Color
        </label>
        <input
          type="text"
          value={localSection.textColor || ""}
          onChange={(e) => {
            const updated = { ...localSection, textColor: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="text-gray-800 or #222"
        />
      </div>
      <div className="space-y-2">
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
            className="mr-2"
          />
          Show Glow Effects
        </label>
      </div>
    </div>
  );
}
