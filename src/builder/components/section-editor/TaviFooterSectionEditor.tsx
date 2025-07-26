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

      {/* Color Customization */}
      <div className="border-t pt-4">
        <h3 className="text-sm font-medium text-gray-700 mb-3">
          Color Customization
        </h3>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Background Color
            </label>
            <input
              type="color"
              value={localSection.backgroundColor || "#FFFFFF"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  backgroundColor: e.target.value,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="w-full h-10 border border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Text Color
            </label>
            <input
              type="color"
              value={localSection.textColor || "#000000"}
              onChange={(e) => {
                const updated = { ...localSection, textColor: e.target.value };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="w-full h-10 border border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Logo Color
            </label>
            <input
              type="color"
              value={localSection.logoColor || "#6366F1"}
              onChange={(e) => {
                const updated = { ...localSection, logoColor: e.target.value };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="w-full h-10 border border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Description Color
            </label>
            <input
              type="color"
              value={localSection.descriptionColor || "#6B7280"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  descriptionColor: e.target.value,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="w-full h-10 border border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Heading Color
            </label>
            <input
              type="color"
              value={localSection.headingColor || "#000000"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  headingColor: e.target.value,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="w-full h-10 border border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Link Color
            </label>
            <input
              type="color"
              value={localSection.linkColor || "#6B7280"}
              onChange={(e) => {
                const updated = { ...localSection, linkColor: e.target.value };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="w-full h-10 border border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Link Hover Color
            </label>
            <input
              type="color"
              value={localSection.linkHoverColor || "#6366F1"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  linkHoverColor: e.target.value,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="w-full h-10 border border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Border Color
            </label>
            <input
              type="color"
              value={localSection.borderColor || "#E5E7EB"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  borderColor: e.target.value,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="w-full h-10 border border-gray-300 rounded-md"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
