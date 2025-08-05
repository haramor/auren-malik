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
          onChange={(e) => {
            const updated = { ...localSection, headline: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Welcome to Your Dream Store"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Subheadline
        </label>
        <textarea
          value={localSection.subheadline || ""}
          onChange={(e) => {
            const updated = { ...localSection, subheadline: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Shop the best products, curated just for you."
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Call to Action Text
        </label>
        <input
          type="text"
          value={localSection.ctaText || ""}
          onChange={(e) => {
            const updated = { ...localSection, ctaText: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Shop Now"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          CTA Link
        </label>
        <LinkPicker
          pages={pages}
          value={localSection.ctaLink || ""}
          onChange={(val) => {
            const updated = { ...localSection, ctaLink: val };
            setLocalSection(updated);
            onUpdate(updated);
          }}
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
              layout: e.target.value as "center" | "left" | "right",
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          <option value="center">Center</option>
          <option value="left">Left</option>
          <option value="right">Right</option>
        </select>
      </div>
      {/* Removed Update Section button for instant apply */}
    </div>
  );
}
