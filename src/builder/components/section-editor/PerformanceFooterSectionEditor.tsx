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
    const defaultLegalLinks = [
      { name: "Privacy Policy", href: "/privacy" },
      { name: "Terms of Service", href: "/terms" },
    ];

    // Initialize defaults if section is missing values
    let needsUpdate = false;
    const updatedSection = { ...section };

    // Initialize legal links if empty
    if (!updatedSection.legalLinks || updatedSection.legalLinks.length === 0) {
      updatedSection.legalLinks = defaultLegalLinks;
      needsUpdate = true;
    }

    if (needsUpdate) {
      setLocalSection(updatedSection);
      setTimeout(() => onUpdate(updatedSection), 0);
    } else {
      setLocalSection(section);
    }
  }, [section, onUpdate]);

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

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Legal Links
        </label>
        <div className="space-y-2">
          {(localSection.legalLinks || []).map((link, index) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={link.name || ""}
                onChange={(e) => {
                  const newLinks = [...(localSection.legalLinks || [])];
                  newLinks[index] = { ...link, name: e.target.value };
                  const updatedSection = {
                    ...localSection,
                    legalLinks: newLinks,
                  };
                  setLocalSection(updatedSection);
                  onUpdate(updatedSection);
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Link name (e.g., Privacy Policy)"
              />
              <input
                type="text"
                value={link.href || ""}
                onChange={(e) => {
                  const newLinks = [...(localSection.legalLinks || [])];
                  newLinks[index] = { ...link, href: e.target.value };
                  const updatedSection = {
                    ...localSection,
                    legalLinks: newLinks,
                  };
                  setLocalSection(updatedSection);
                  onUpdate(updatedSection);
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="/privacy"
              />
              <button
                type="button"
                onClick={() => {
                  const newLinks = (localSection.legalLinks || []).filter(
                    (_, i) => i !== index
                  );
                  const updatedSection = {
                    ...localSection,
                    legalLinks: newLinks,
                  };
                  setLocalSection(updatedSection);
                  onUpdate(updatedSection);
                }}
                className="px-3 py-2 text-red-600 hover:text-red-800"
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              const newLinks = [
                ...(localSection.legalLinks || []),
                { name: "", href: "" },
              ];
              const updatedSection = {
                ...localSection,
                legalLinks: newLinks,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            + Add Legal Link
          </button>
        </div>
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
              value={localSection.logoColor || "#FFD700"}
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
              value={localSection.linkHoverColor || "#FFD700"}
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
