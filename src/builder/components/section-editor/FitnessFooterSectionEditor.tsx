import { useState, useEffect } from "react";
import { FitnessFooterSection } from "@/types/builder";
import { ImageUpload } from "@/components/ui/image-upload";

interface FitnessFooterSectionEditorProps {
  section: FitnessFooterSection;
  onUpdate: (section: FitnessFooterSection) => void;
}

export default function FitnessFooterSectionEditor({
  section,
  onUpdate,
}: FitnessFooterSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">Logo Text</label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={localSection.showLogo !== false}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  showLogo: e.target.checked,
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
          value={localSection.logo?.text || ""}
          onChange={(e) => {
            const updated = {
              ...localSection,
              logo: {
                ...localSection.logo,
                text: e.target.value,
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="FITLIFE"
        />
      </div>
      <div>
        <ImageUpload
          value={localSection.logo?.image || ""}
          onChange={(url) => {
            const updated = {
              ...localSection,
              logo: {
                ...localSection.logo,
                image: url,
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          label="Logo Image (optional)"
          className="h-16"
          heightClass="h-12"
          maxSizeMB={5}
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
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Energetic fitness powered by Auren."
        />
      </div>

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
              value={localSection.backgroundColor || "#000000"}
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
              value={localSection.textColor || "#FFFFFF"}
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
              value={localSection.logoColor || "#00FF88"}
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
              value={localSection.descriptionColor || "#E5E7EB"}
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
              value={localSection.headingColor || "#FFFFFF"}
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
              value={localSection.linkColor || "#E5E7EB"}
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
              value={localSection.linkHoverColor || "#00FF88"}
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
              value={localSection.borderColor || "#374151"}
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
