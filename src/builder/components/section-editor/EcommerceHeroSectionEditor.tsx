import { useState, useEffect } from "react";
import { EcommerceHeroSection, Page } from "@/types/builder";
import LinkPicker from "../link-picker";

interface EcommerceHeroSectionEditorProps {
  section: EcommerceHeroSection;
  onUpdate: (section: EcommerceHeroSection) => void;
  pages?: Page[];
}

export default function EcommerceHeroSectionEditor({
  section,
  onUpdate,
  pages = [],
}: EcommerceHeroSectionEditorProps) {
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
          onChange={(e) =>
            setLocalSection({ ...localSection, title: e.target.value })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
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
              badge: { ...localSection.badge, text: e.target.value },
            })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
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
      <div className="pt-4 border-t border-gray-200">
        <button
          className="w-full bg-blue-600 text-white py-2 rounded-md"
          onClick={() => onUpdate(localSection)}
        >
          Update Section
        </button>
      </div>
    </div>
  );
}
