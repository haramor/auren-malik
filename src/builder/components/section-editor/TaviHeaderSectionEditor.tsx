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
          placeholder="Lazy Rani"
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
