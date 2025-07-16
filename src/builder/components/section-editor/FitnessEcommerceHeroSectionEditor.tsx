import { useState, useEffect } from "react";

interface FitnessEcommerceHeroSectionEditorProps {
  section: any;
  onUpdate: (section: any) => void;
}

export default function FitnessEcommerceHeroSectionEditor({
  section,
  onUpdate,
}: FitnessEcommerceHeroSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  useEffect(() => {
    onUpdate(localSection);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localSection]);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Title
        </label>
        <input
          type="text"
          value={localSection.title || ""}
          onChange={(e) =>
            setLocalSection({ ...localSection, title: e.target.value })
          }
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
          onChange={(e) =>
            setLocalSection({ ...localSection, subtitle: e.target.value })
          }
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
          onChange={(e) =>
            setLocalSection({ ...localSection, description: e.target.value })
          }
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
          onChange={(e) =>
            setLocalSection({
              ...localSection,
              badge: {
                ...localSection.badge,
                text: e.target.value,
              },
            })
          }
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
          onChange={(e) =>
            setLocalSection({
              ...localSection,
              primaryButton: {
                ...localSection.primaryButton,
                text: e.target.value,
                href: localSection.primaryButton?.href || "/products",
              },
            })
          }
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
          onChange={(e) =>
            setLocalSection({
              ...localSection,
              primaryButton: {
                ...localSection.primaryButton,
                href: e.target.value,
                text: localSection.primaryButton?.text || "Shop Fitness Gear",
              },
            })
          }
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
          onChange={(e) =>
            setLocalSection({
              ...localSection,
              secondaryButton: {
                ...localSection.secondaryButton,
                text: e.target.value,
                href: localSection.secondaryButton?.href || "/programs",
              },
            })
          }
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
          onChange={(e) =>
            setLocalSection({
              ...localSection,
              heroImage: {
                ...localSection.heroImage,
                src: e.target.value,
                alt: localSection.heroImage?.alt || "Fitness Hero",
              },
            })
          }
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
          onChange={(e) =>
            setLocalSection({
              ...localSection,
              layout: e.target.value as "centered" | "split",
            })
          }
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
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                showGlowEffects: e.target.checked,
              })
            }
            className="mr-2"
          />
          Show Glow Effects
        </label>
      </div>
    </div>
  );
}
