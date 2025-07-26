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
    const defaultNav = [
      { name: "Shop", href: "/products" },
      { name: "Lookbook", href: "/lookbook" },
      { name: "About", href: "/about" },
      { name: "Contact", href: "/contact" },
    ];

    // If section has no navigation or empty navigation, initialize with defaults
    if (!section.navigation || section.navigation.length === 0) {
      const updatedSection = {
        ...section,
        navigation: defaultNav,
      };
      setLocalSection(updatedSection);
      setTimeout(() => onUpdate(updatedSection), 0);
    } else {
      setLocalSection(section);
    }
  }, [section, onUpdate]);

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
          onChange={(e) => {
            const updatedSection = {
              ...localSection,
              title: e.target.value,
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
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
              placeholder={
                ["Shop", "Lookbook", "About", "Contact"][index] || "Menu Item"
              }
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
              placeholder={
                ["/products", "/lookbook", "/about", "/contact"][index] ||
                "/link"
              }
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
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-sm font-medium text-gray-700">
              Instagram Handle
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={localSection.showInstagram !== false}
                onChange={(e) => {
                  const updatedSection = {
                    ...localSection,
                    showInstagram: e.target.checked,
                  };
                  setLocalSection(updatedSection);
                  onUpdate(updatedSection);
                }}
                className="mr-2 h-4 w-4"
              />
              <span className="text-xs text-gray-600">Show</span>
            </label>
          </div>
          <input
            type="text"
            value={localSection.instagramHandle || ""}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                instagramHandle: e.target.value,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="username"
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-sm font-medium text-gray-700">
              Twitter Handle
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={localSection.showTwitter !== false}
                onChange={(e) => {
                  const updatedSection = {
                    ...localSection,
                    showTwitter: e.target.checked,
                  };
                  setLocalSection(updatedSection);
                  onUpdate(updatedSection);
                }}
                className="mr-2 h-4 w-4"
              />
              <span className="text-xs text-gray-600">Show</span>
            </label>
          </div>
          <input
            type="text"
            value={localSection.twitterHandle || ""}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                twitterHandle: e.target.value,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="username"
          />
        </div>
      </div>
      <div>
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
            className="mr-2 h-4 w-4"
          />
          <span className="text-sm text-gray-700">Show Shopping Cart</span>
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
              value={localSection.logoColor || "#000000"}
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
              value={localSection.navigationHoverColor || "#6B7280"}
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
              Social Icon Color
            </label>
            <input
              type="color"
              value={localSection.socialIconColor || "#000000"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  socialIconColor: e.target.value,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="w-full h-10 border border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Social Icon Hover Color
            </label>
            <input
              type="color"
              value={localSection.socialIconHoverColor || "#6B7280"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  socialIconHoverColor: e.target.value,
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
