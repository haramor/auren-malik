import { useState, useEffect } from "react";
import { HeroSection, Page } from "@/types/builder";
import LinkPicker from "../link-picker";

interface HeroSectionEditorProps {
  section: HeroSection;
  onUpdate: (section: HeroSection) => void;
  pages?: Page[];
}

export default function HeroSectionEditor({
  section,
  onUpdate,
  pages = [],
}: HeroSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Headline
        </label>
        <input
          type="text"
          value={localSection.headline || ""}
          onChange={(e) =>
            setLocalSection({
              ...localSection,
              headline: e.target.value,
            })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Subheadline
        </label>
        <textarea
          value={localSection.subheadline || ""}
          onChange={(e) =>
            setLocalSection({
              ...localSection,
              subheadline: e.target.value,
            })
          }
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Call to Action Text
        </label>
        <input
          type="text"
          value={localSection.ctaText || ""}
          onChange={(e) =>
            setLocalSection({
              ...localSection,
              ctaText: e.target.value,
            })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          CTA Link
        </label>
        <LinkPicker
          pages={pages}
          value={localSection.ctaLink || ""}
          onChange={(val) =>
            setLocalSection({
              ...localSection,
              ctaLink: val,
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
              layout: e.target.value as "center" | "left" | "right",
            })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          <option value="center">Center</option>
          <option value="left">Left</option>
          <option value="right">Right</option>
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
