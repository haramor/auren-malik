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
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Logo Text
        </label>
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
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Energetic fitness powered by Auren."
        />
      </div>
    </div>
  );
}
