import { useState, useEffect } from "react";
import { PerformanceHeaderSection } from "@/types/builder";
import { ImageUpload } from "@/components/ui/image-upload";

interface PerformanceHeaderSectionEditorProps {
  section: PerformanceHeaderSection;
  onUpdate: (section: PerformanceHeaderSection) => void;
}

export default function PerformanceHeaderSectionEditor({
  section,
  onUpdate,
}: PerformanceHeaderSectionEditorProps) {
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
          Logo Text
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
          placeholder="yourbrand"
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
                  setLocalSection({
                    ...localSection,
                    navigation: newLinks,
                  });
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Menu item (e.g., WOMEN)"
              />
              <input
                type="text"
                value={link.href || ""}
                onChange={(e) => {
                  const newLinks = [...(localSection.navigation || [])];
                  newLinks[index] = { ...link, href: e.target.value };
                  setLocalSection({
                    ...localSection,
                    navigation: newLinks,
                  });
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="/women"
              />
              <button
                type="button"
                onClick={() => {
                  const newLinks = (localSection.navigation || []).filter(
                    (_: any, i: number) => i !== index
                  );
                  setLocalSection({
                    ...localSection,
                    navigation: newLinks,
                  });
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
                ...(localSection.navigation || []),
                { name: "", href: "" },
              ];
              setLocalSection({
                ...localSection,
                navigation: newLinks,
              });
            }}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            + Add Menu Item
          </button>
        </div>
      </div>
      <div className="space-y-2">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showCart !== false}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                showCart: e.target.checked,
              })
            }
            className="mr-2"
          />
          Show Cart
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showAccount !== false}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                showAccount: e.target.checked,
              })
            }
            className="mr-2"
          />
          Show Account
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showSearch !== false}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                showSearch: e.target.checked,
              })
            }
            className="mr-2"
          />
          Show Search
        </label>
      </div>
    </div>
  );
}
