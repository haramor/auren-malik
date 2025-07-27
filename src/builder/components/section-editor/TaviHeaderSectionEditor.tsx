import { useState, useEffect } from "react";
import { TaviHeaderSection } from "@/types/builder";
import { ImageUpload } from "@/components/ui/image-upload";

interface TaviHeaderSectionEditorProps {
  section: TaviHeaderSection;
  onUpdate: (section: TaviHeaderSection) => void;
}

export default function TaviHeaderSectionEditor({
  section,
  onUpdate,
}: TaviHeaderSectionEditorProps) {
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
      <div className="space-y-2">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showCart !== false}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                showCart: e.target.checked,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="mr-2"
          />
          Show Cart
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showAccount !== false}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                showAccount: e.target.checked,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="mr-2"
          />
          Show Account
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showSearch !== false}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                showSearch: e.target.checked,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="mr-2"
          />
          Show Search
        </label>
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
              Navigation Color
            </label>
            <input
              type="color"
              value={localSection.navigationColor || "#000000"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  navigationColor: e.target.value,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="w-full h-10 border border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Navigation Hover Color
            </label>
            <input
              type="color"
              value={localSection.navigationHoverColor || "#6366F1"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  navigationHoverColor: e.target.value,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="w-full h-10 border border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Search Icon Color
            </label>
            <input
              type="color"
              value={localSection.searchIconColor || "#000000"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  searchIconColor: e.target.value,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="w-full h-10 border border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Cart Icon Color
            </label>
            <input
              type="color"
              value={localSection.cartIconColor || "#000000"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  cartIconColor: e.target.value,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="w-full h-10 border border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Account Icon Color
            </label>
            <input
              type="color"
              value={localSection.accountIconColor || "#000000"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  accountIconColor: e.target.value,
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
