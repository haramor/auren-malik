import { useState, useEffect } from "react";
import { HeaderSection } from "@/types/builder";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ImageUpload } from "@/components/ui/image-upload";

// Type for external links
interface ExternalLink {
  name: string;
  href: string;
  external?: boolean;
}

interface HeaderSectionEditorProps {
  section: HeaderSection;
  onUpdate: (section: HeaderSection) => void;
}

export default function HeaderSectionEditor({
  section,
  onUpdate,
}: HeaderSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  return (
    <div className="space-y-4">
      <div>
        <ImageUpload
          value={localSection.logo?.src || ""}
          onChange={(url) => {
            const updated = {
              ...localSection,
              logo: {
                ...localSection.logo,
                src: url,
                alt: localSection.logo?.alt || "Logo",
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          label="Logo"
          className="h-16"
          heightClass="h-12"
          maxSizeMB={5}
        />
      </div>
      <div>
        <Label className="block text-sm font-medium text-gray-700 mb-1">
          Logo Alt Text
        </Label>
        <Input
          type="text"
          value={localSection.logo?.alt || ""}
          onChange={(e) => {
            const updated = {
              ...localSection,
              logo: {
                ...localSection.logo,
                src: localSection.logo?.src || "",
                alt: e.target.value,
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Logo"
        />
      </div>
      {/* Navigation Links */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Navigation Links
        </label>
        <div className="space-y-2">
          {(localSection.externalLinks || []).map(
            (link: ExternalLink, index: number) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={link.name || ""}
                  onChange={(e) => {
                    const newLinks = [...(localSection.externalLinks || [])];
                    newLinks[index] = { ...link, name: e.target.value };
                    const updated = {
                      ...localSection,
                      externalLinks: newLinks,
                    };
                    setLocalSection(updated);
                    onUpdate(updated);
                  }}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="Link name (e.g., About)"
                />
                <input
                  type="text"
                  value={link.href || ""}
                  onChange={(e) => {
                    const newLinks = [...(localSection.externalLinks || [])];
                    newLinks[index] = { ...link, href: e.target.value };
                    const updated = {
                      ...localSection,
                      externalLinks: newLinks,
                    };
                    setLocalSection(updated);
                    onUpdate(updated);
                  }}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="/about or https://..."
                />
                <button
                  type="button"
                  onClick={() => {
                    const newLinks = (localSection.externalLinks || []).filter(
                      (_: ExternalLink, i: number) => i !== index
                    );
                    const updated = {
                      ...localSection,
                      externalLinks: newLinks,
                    };
                    setLocalSection(updated);
                    onUpdate(updated);
                  }}
                  className="px-2 py-2 text-red-600 hover:text-red-700"
                >
                  ×
                </button>
              </div>
            )
          )}
          <button
            type="button"
            onClick={() => {
              const updated = {
                ...localSection,
                externalLinks: [
                  ...(localSection.externalLinks || []),
                  { name: "", href: "", external: false },
                ],
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            + Add Navigation Link
          </button>
        </div>
      </div>
      <div className="space-y-2">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showSearch ?? false}
            onChange={(e) => {
              const updated = { ...localSection, showSearch: e.target.checked };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2"
          />
          Show Search Bar
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showCart ?? false}
            onChange={(e) => {
              const updated = { ...localSection, showCart: e.target.checked };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2"
          />
          Show Cart Button
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.isSticky ?? false}
            onChange={(e) => {
              const updated = { ...localSection, isSticky: e.target.checked };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2"
          />
          Sticky Header
        </label>
      </div>
    </div>
  );
}
