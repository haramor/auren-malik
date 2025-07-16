import { useState, useEffect } from "react";
import { FashionEcommerceHeroSection, Page } from "@/types/builder";
import LinkPicker from "../link-picker";

interface FashionEcommerceHeroSectionEditorProps {
  section: FashionEcommerceHeroSection;
  onUpdate: (section: FashionEcommerceHeroSection) => void;
  pages?: Page[];
}

export default function FashionEcommerceHeroSectionEditor({
  section,
  onUpdate,
  pages = [],
}: FashionEcommerceHeroSectionEditorProps) {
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
          onChange={(e) =>
            setLocalSection({ ...localSection, subtitle: e.target.value })
          }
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
          onChange={(e) =>
            setLocalSection({ ...localSection, description: e.target.value })
          }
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
          placeholder="New Collection"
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
          placeholder="Shop Now"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Primary Button Link
        </label>
        <LinkPicker
          pages={pages}
          value={localSection.primaryButton?.href || ""}
          onChange={(val) =>
            setLocalSection({
              ...localSection,
              primaryButton: {
                ...localSection.primaryButton,
                text: localSection.primaryButton?.text || "Shop Now",
                href: val,
              },
            })
          }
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
                href: localSection.secondaryButton?.href || "/lookbook",
              },
            })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="View Lookbook"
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
                alt: localSection.heroImage?.alt || "Fashion hero image",
              },
            })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="/fashion-hero.jpg"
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
          <option value="split">Split</option>
          <option value="centered">Centered</option>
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
