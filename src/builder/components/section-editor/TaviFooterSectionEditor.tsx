import { useState, useEffect } from "react";
import { TaviFooterSection } from "@/types/builder";

interface TaviFooterSectionEditorProps {
  section: TaviFooterSection;
  onUpdate: (section: TaviFooterSection) => void;
}

export default function TaviFooterSectionEditor({
  section,
  onUpdate,
}: TaviFooterSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  // For brevity, only include the main fields. You can expand this as needed.
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Logo Text
        </label>
        <input
          type="text"
          value={localSection.logo?.text || ""}
          onChange={(e) => {
            const updatedSection = {
              ...localSection,
              logo: {
                ...localSection.logo,
                text: e.target.value,
              },
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Lazy Rani"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          value={localSection.description || ""}
          onChange={(e) => {
            const updatedSection = {
              ...localSection,
              description: e.target.value,
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          rows={3}
          placeholder="Effortless elegance for the modern woman. Discover pieces that blend comfort with sophisticated style."
        />
      </div>
      {/* You can add more fields for companyLinks, supportLinks, legalLinks, etc. as needed */}
    </div>
  );
}
