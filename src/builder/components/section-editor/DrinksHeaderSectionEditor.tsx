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
    </div>
  );
}
