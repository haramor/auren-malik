import { useState, useEffect } from "react";
import { FashionHeaderSection } from "@/types/builder";
import { ImageUpload } from "@/components/ui/image-upload";

interface FashionHeaderSectionEditorProps {
  section: FashionHeaderSection;
  onUpdate: (section: FashionHeaderSection) => void;
}

export default function FashionHeaderSectionEditor({
  section,
  onUpdate,
}: FashionHeaderSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  useEffect(() => {
    onUpdate(localSection);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localSection]);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Brand Title
        </label>
        <input
          type="text"
          value={localSection.title || ""}
          onChange={(e) =>
            setLocalSection({ ...localSection, title: e.target.value })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="LUXE"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Logo Text (if no image)
        </label>
        <input
          type="text"
          value={localSection.logo?.text || ""}
          onChange={(e) =>
            setLocalSection({
              ...localSection,
              logo: {
                ...localSection.logo,
                text: e.target.value,
              },
            })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="LUXE"
        />
      </div>
      <div>
        <ImageUpload
          value={localSection.logo?.image || ""}
          onChange={(url) =>
            setLocalSection({
              ...localSection,
              logo: {
                ...localSection.logo,
                image: url,
              },
            })
          }
          label="Logo Image (optional)"
          className="h-16"
          heightClass="h-12"
          maxSizeMB={5}
        />
      </div>
      {/* Navigation Links */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Navigation Menu
        </label>
        <div className="space-y-2">
          {(localSection.navigation || []).map((link: any, index: number) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={link.name || ""}
                onChange={(e) => {
                  const newLinks = [...(localSection.navigation || [])];
                  newLinks[index] = { ...link, name: e.target.value };
                  setLocalSection({ ...localSection, navigation: newLinks });
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Menu item (e.g., New)"
              />
              <input
                type="text"
                value={link.href || ""}
                onChange={(e) => {
                  const newLinks = [...(localSection.navigation || [])];
                  newLinks[index] = { ...link, href: e.target.value };
                  setLocalSection({ ...localSection, navigation: newLinks });
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="/new"
              />
              <button
                type="button"
                onClick={() => {
                  const newLinks = (localSection.navigation || []).filter(
                    (_: any, i: number) => i !== index
                  );
                  setLocalSection({ ...localSection, navigation: newLinks });
                }}
                className="px-2 py-2 text-red-600 hover:text-red-700"
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              setLocalSection({
                ...localSection,
                navigation: [
                  ...(localSection.navigation || []),
                  { name: "", href: "" },
                ],
              });
            }}
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            + Add Menu Item
          </button>
        </div>
      </div>
      <div className="space-y-2">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showSearch ?? true}
            onChange={(e) =>
              setLocalSection({ ...localSection, showSearch: e.target.checked })
            }
            className="mr-2"
          />
          Show Search Button
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showAccount ?? true}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                showAccount: e.target.checked,
              })
            }
            className="mr-2"
          />
          Show Account Button
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showCart ?? true}
            onChange={(e) =>
              setLocalSection({ ...localSection, showCart: e.target.checked })
            }
            className="mr-2"
          />
          Show Cart Button
        </label>
      </div>
    </div>
  );
}
