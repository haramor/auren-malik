import { useState, useEffect } from "react";
import { MinimalistEcommerceHeroSection, Page } from "@/types/builder";

interface MinimalistEcommerceHeroSectionEditorProps {
  section: MinimalistEcommerceHeroSection;
  onUpdate: (section: MinimalistEcommerceHeroSection) => void;
  pages?: Page[];
}

export default function MinimalistEcommerceHeroSectionEditor({
  section,
  onUpdate,
}: MinimalistEcommerceHeroSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  const currentNav =
    localSection.navigation && localSection.navigation.length > 0
      ? localSection.navigation
      : [
          { name: "All", href: "/products" },
          { name: "Tops", href: "/products/tops" },
          { name: "Bottoms", href: "/products/bottoms" },
          { name: "Sale", href: "/products/sale" },
        ];

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Navigation Links
        </label>
        <div className="space-y-3">
          {currentNav.map((item, index) => (
            <div key={index} className="flex gap-2 items-end">
              <div className="flex-1">
                <label className="block text-xs text-gray-600 mb-1">
                  Link Text
                </label>
                <input
                  type="text"
                  value={item.name || ""}
                  onChange={(e) => {
                    const newNav = [...currentNav];
                    newNav[index] = {
                      ...newNav[index],
                      name: e.target.value,
                    };
                    const updatedSection = {
                      ...localSection,
                      navigation: newNav,
                    };
                    setLocalSection(updatedSection);
                    onUpdate(updatedSection);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder={
                    ["All", "Tops", "Bottoms", "Sale"][index] || "Link name"
                  }
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs text-gray-600 mb-1">URL</label>
                <input
                  type="text"
                  value={item.href || ""}
                  onChange={(e) => {
                    const newNav = [...currentNav];
                    newNav[index] = {
                      ...newNav[index],
                      href: e.target.value,
                    };
                    const updatedSection = {
                      ...localSection,
                      navigation: newNav,
                    };
                    setLocalSection(updatedSection);
                    onUpdate(updatedSection);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder={
                    [
                      "/products",
                      "/products/tops",
                      "/products/bottoms",
                      "/products/sale",
                    ][index] || "/products"
                  }
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  const newNav = currentNav.filter((_, i) => i !== index);
                  const updatedSection = {
                    ...localSection,
                    navigation: newNav,
                  };
                  setLocalSection(updatedSection);
                  onUpdate(updatedSection);
                }}
                className="px-2 py-2 text-red-600 hover:text-red-800"
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              const newNav = [...currentNav, { name: "", href: "" }];
              const updatedSection = {
                ...localSection,
                navigation: newNav,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="w-full mt-2 text-sm text-blue-600 hover:text-blue-800"
          >
            Add Navigation Link
          </button>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Background Color
        </label>
        <select
          value={localSection.backgroundColor || "bg-white"}
          onChange={(e) => {
            const updatedSection = {
              ...localSection,
              backgroundColor: e.target.value,
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          <option value="bg-white">White</option>
          <option value="bg-gray-50">Light Gray</option>
          <option value="bg-gray-100">Gray</option>
        </select>
      </div>
    </div>
  );
}
