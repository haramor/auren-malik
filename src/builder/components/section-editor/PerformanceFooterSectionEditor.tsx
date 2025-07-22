import { useState, useEffect } from "react";
import { PerformanceFooterSection } from "@/types/builder";
import { ImageUpload } from "@/components/ui/image-upload";

interface PerformanceFooterSectionEditorProps {
  section: PerformanceFooterSection;
  onUpdate: (section: PerformanceFooterSection) => void;
}

type PerformanceFooterSectionEditorState = PerformanceFooterSection & {
  showNewsletter?: boolean;
};

export default function PerformanceFooterSectionEditor({
  section,
  onUpdate,
}: PerformanceFooterSectionEditorProps) {
  const [localSection, setLocalSection] =
    useState<PerformanceFooterSectionEditorState>(section);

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
          placeholder="yourbrand"
        />
      </div>
      <div>
        <ImageUpload
          value={localSection.logo?.image || ""}
          onChange={(url) => {
            const updatedSection = {
              ...localSection,
              logo: {
                ...localSection.logo,
                image: url,
              },
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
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
            const updatedSection = {
              ...localSection,
              description: e.target.value,
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          rows={3}
          placeholder="Unlock your potential with premium athletic wear designed for peak performance."
        />
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-medium text-gray-700">
          Show/Hide Sections
        </h4>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="showNewsletter"
            checked={localSection.showNewsletter !== false}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                showNewsletter: e.target.checked,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label
            htmlFor="showNewsletter"
            className="ml-2 text-sm text-gray-700"
          >
            Show Newsletter Signup
          </label>
        </div>
      </div>
    </div>
  );
}
