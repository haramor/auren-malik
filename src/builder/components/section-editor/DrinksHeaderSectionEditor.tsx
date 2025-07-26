import { useState, useEffect } from "react";
import { DrinksHeaderSection } from "@/types/builder";
import { ImageUpload } from "@/components/ui/image-upload";
import { Button } from "@/components/ui/button";

interface DrinksHeaderSectionEditorProps {
  section: DrinksHeaderSection;
  onUpdate: (section: DrinksHeaderSection) => void;
}

export default function DrinksHeaderSectionEditor({
  section,
  onUpdate,
}: DrinksHeaderSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    const defaultNav = [
      { name: "SHOP", href: "/shop" },
      { name: "ABOUT", href: "/about" },
      { name: "CONTACT", href: "/contact" },
    ];

    // If section has no navigation or empty navigation, initialize with defaults
    if (!section.navigation || section.navigation.length === 0) {
      const updatedSection = {
        ...section,
        navigation: defaultNav,
      };
      setLocalSection(updatedSection);
      // Use setTimeout to avoid potential issues with immediate updates
      setTimeout(() => onUpdate(updatedSection), 0);
    } else {
      setLocalSection(section);
    }
  }, [section, onUpdate]);

  // Navigation menu logic with defaults
  const currentNav =
    localSection.navigation && localSection.navigation.length > 0
      ? localSection.navigation
      : [
          { name: "SHOP", href: "/shop" },
          { name: "ABOUT", href: "/about" },
          { name: "CONTACT", href: "/contact" },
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
          onChange={(e) => {
            const updatedSection = {
              ...localSection,
              title: e.target.value,
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="COMPANY"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Logo Text (if no image)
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
          placeholder="COMPANY"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Logo Image
        </label>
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
          onRemove={() => {
            const updatedSection = {
              ...localSection,
              logo: {
                ...localSection.logo,
                image: "",
              },
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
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
                const updatedSection = {
                  ...localSection,
                  navigation: newNav,
                };
                setLocalSection(updatedSection);
                onUpdate(updatedSection);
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
                const updatedSection = {
                  ...localSection,
                  navigation: newNav,
                };
                setLocalSection(updatedSection);
                onUpdate(updatedSection);
              }}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="/link"
            />
            <Button
              onClick={() => {
                const newNav = currentNav.filter((_, i) => i !== index);
                const updatedSection = {
                  ...localSection,
                  navigation: newNav,
                };
                setLocalSection(updatedSection);
                onUpdate(updatedSection);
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
            const updatedSection = {
              ...localSection,
              navigation: newNav,
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
          variant="outline"
          size="sm"
        >
          Add Menu Item
        </Button>
      </div>

      <div className="flex items-center space-x-4">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showSearch ?? true}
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
          Show Search Button
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showAccount ?? true}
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
          Show Account Button
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showCart ?? true}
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
          Show Shopping Cart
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
              value={localSection.backgroundColor || "#1E3A8A"}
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
              value={localSection.logoColor || "#FBBF24"}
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
              value={localSection.navigationHoverColor || "#FBBF24"}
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
              value={localSection.borderColor || "#1E40AF"}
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
