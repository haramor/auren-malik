import { useState, useEffect } from "react";
import { MinimalistHeaderSection } from "@/types/builder";
import { ImageUpload } from "@/components/ui/image-upload";
import { Button } from "@/components/ui/button";

interface MinimalistHeaderSectionEditorProps {
  section: MinimalistHeaderSection;
  onUpdate: (section: MinimalistHeaderSection) => void;
}

export default function MinimalistHeaderSectionEditor({
  section,
  onUpdate,
}: MinimalistHeaderSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  useEffect(() => {
    onUpdate(localSection);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localSection]);

  // Navigation menu logic
  const currentNav =
    localSection.navigation && localSection.navigation.length > 0
      ? localSection.navigation
      : [
          { name: "Shop", href: "/products" },
          { name: "Lookbook", href: "/lookbook" },
          { name: "About", href: "/about" },
          { name: "Contact", href: "/contact" },
        ];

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
            setLocalSection({
              ...localSection,
              title: e.target.value,
            })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Minimalist"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Logo Image
        </label>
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
          onRemove={() =>
            setLocalSection({
              ...localSection,
              logo: {
                ...localSection.logo,
                image: "",
              },
            })
          }
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Navigation Menu
        </label>
        {currentNav.map((item, index) => (
          <div key={index} className="flex gap-2 mb-2">
            <input
              type="text"
              value={item.name || ""}
              onChange={(e) => {
                const newNav = [...currentNav];
                newNav[index] = { ...item, name: e.target.value };
                setLocalSection({
                  ...localSection,
                  navigation: newNav,
                });
              }}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="Menu Item"
            />
            <input
              type="text"
              value={item.href || ""}
              onChange={(e) => {
                const newNav = [...currentNav];
                newNav[index] = { ...item, href: e.target.value };
                setLocalSection({
                  ...localSection,
                  navigation: newNav,
                });
              }}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="/link"
            />
            <Button
              onClick={() => {
                const newNav = currentNav.filter((_, i) => i !== index);
                setLocalSection({
                  ...localSection,
                  navigation: newNav,
                });
              }}
              variant="outline"
              size="sm"
            >
              ×
            </Button>
          </div>
        ))}
        <Button
          onClick={() => {
            const newNav = [...currentNav, { name: "", href: "" }];
            setLocalSection({
              ...localSection,
              navigation: newNav,
            });
          }}
          variant="outline"
          size="sm"
        >
          Add Menu Item
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Instagram Handle
          </label>
          <input
            type="text"
            value={localSection.instagramHandle || ""}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                instagramHandle: e.target.value,
              })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="username"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Twitter Handle
          </label>
          <input
            type="text"
            value={localSection.twitterHandle || ""}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                twitterHandle: e.target.value,
              })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="username"
          />
        </div>
      </div>
      <div className="flex items-center space-x-4">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showCart ?? true}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                showCart: e.target.checked,
              })
            }
            className="mr-2"
          />
          Show Shopping Cart
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showSocial ?? true}
            onChange={(e) =>
              setLocalSection({
                ...localSection,
                showSocial: e.target.checked,
              })
            }
            className="mr-2"
          />
          Show Social Icons
        </label>
      </div>
    </div>
  );
}
