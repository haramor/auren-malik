import { useState, useEffect } from "react";
import { FitnessEcommerceHeroSection } from "@/types/builder";

interface FitnessEcommerceHeroSectionEditorProps {
  section: FitnessEcommerceHeroSection;
  onUpdate: (section: FitnessEcommerceHeroSection) => void;
}

export default function FitnessEcommerceHeroSectionEditor({
  section,
  onUpdate,
}: FitnessEcommerceHeroSectionEditorProps) {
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
          placeholder="Unleash Your Potential"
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
          placeholder="Gear for Every Athlete"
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
          placeholder="Shop the latest in fitness apparel and equipment. Built for performance, designed for you."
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
          placeholder="NEW"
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
          placeholder="Shop Fitness Gear"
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
                href: localSection.secondaryButton?.href || "/programs",
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Explore Programs"
        />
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
                alt: localSection.heroImage?.alt || "Fitness Hero",
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="/fitness-hero.png"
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
