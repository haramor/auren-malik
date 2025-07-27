import { useState, useEffect } from "react";
import { PerformanceHeaderSection } from "@/types/builder";
import { ImageUpload } from "@/components/ui/image-upload";

// Type for navigation links
interface NavigationLink {
  name: string;
  href: string;
}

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

  // Fallback to default values for display purposes only
  const displayNavigation: NavigationLink[] =
    Array.isArray(localSection.navigation) && localSection.navigation.length > 0
      ? localSection.navigation
      : [
          { name: "WOMEN", href: "/women" },
          { name: "MEN", href: "/men" },
          { name: "ACCESSORIES", href: "/accessories" },
          { name: "SALE", href: "/sale" },
        ];

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Logo Text
        </label>
        <input
          type="text"
          value={localSection.logo?.text || "header"}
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
          placeholder="header"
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
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Navigation Menu
        </label>
        <div className="space-y-2">
          {displayNavigation.map((link: NavigationLink, index: number) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={link.name || ""}
                onChange={(e) => {
                  const newLinks = [...displayNavigation];
                  newLinks[index] = { ...link, name: e.target.value };
                  const updatedSection = {
                    ...localSection,
                    navigation: newLinks,
                  };
                  setLocalSection(updatedSection);
                  onUpdate(updatedSection);
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Menu item (e.g., WOMEN)"
              />
              <input
                type="text"
                value={link.href || ""}
                onChange={(e) => {
                  const newLinks = [...displayNavigation];
                  newLinks[index] = { ...link, href: e.target.value };
                  const updatedSection = {
                    ...localSection,
                    navigation: newLinks,
                  };
                  setLocalSection(updatedSection);
                  onUpdate(updatedSection);
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="/women"
              />
              <button
                type="button"
                onClick={() => {
                  const newLinks = displayNavigation.filter(
                    (_: NavigationLink, i: number) => i !== index
                  );
                  const updatedSection = {
                    ...localSection,
                    navigation: newLinks,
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
              const newLinks = [...displayNavigation, { name: "", href: "" }];
              const updatedSection = {
                ...localSection,
                navigation: newLinks,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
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
              Navigation Color
            </label>
            <input
              type="color"
              value={localSection.navigationColor || "#FFFFFF"}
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
              value={localSection.navigationHoverColor || "#FFD700"}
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
              value={localSection.searchIconColor || "#FFFFFF"}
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
              value={localSection.cartIconColor || "#FFFFFF"}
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
              value={localSection.accountIconColor || "#FFFFFF"}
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
