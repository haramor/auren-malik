import { useState, useEffect } from "react";
import { TaviEcommerceHeroSection } from "@/types/builder";

interface TaviEcommerceHeroSectionEditorProps {
  section: TaviEcommerceHeroSection;
  onUpdate: (section: TaviEcommerceHeroSection) => void;
}

export default function TaviEcommerceHeroSectionEditor({
  section,
  onUpdate,
}: TaviEcommerceHeroSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Title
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
          placeholder="Summer Staples"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Subtitle
        </label>
        <input
          type="text"
          value={localSection.subtitle || ""}
          onChange={(e) => {
            const updatedSection = {
              ...localSection,
              subtitle: e.target.value,
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Effortless elegance for every occasion"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          value={localSection.description || ""}
          onChange={(e) => {
            const updatedSection = {
              ...localSection,
              description: e.target.value,
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          rows={3}
          placeholder="Discover our curated collection of feminine pieces that blend comfort with sophisticated style."
        />
      </div>
      <div>
        <label className="flex items-center mb-4">
          <input
            type="checkbox"
            checked={localSection.showBadge !== false}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                showBadge: e.target.checked,
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="mr-2"
          />
          Show Badge
        </label>
        {localSection.showBadge !== false && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Badge Text
            </label>
            <input
              type="text"
              value={localSection.badge?.text || ""}
              onChange={(e) => {
                const updatedSection = {
                  ...localSection,
                  badge: {
                    ...localSection.badge,
                    text: e.target.value,
                  },
                };
                setLocalSection(updatedSection);
                onUpdate(updatedSection);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="New Collection"
            />
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Primary Button Text
          </label>
          <input
            type="text"
            value={localSection.primaryButton?.text || ""}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                primaryButton: {
                  text: e.target.value,
                  href: localSection.primaryButton?.href || "",
                  variant: localSection.primaryButton?.variant,
                },
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="Shop Now"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Primary Button Link
          </label>
          <input
            type="text"
            value={localSection.primaryButton?.href || ""}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                primaryButton: {
                  text: localSection.primaryButton?.text || "",
                  href: e.target.value,
                  variant: localSection.primaryButton?.variant,
                },
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="/products"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Secondary Button Text
          </label>
          <input
            type="text"
            value={localSection.secondaryButton?.text || ""}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                secondaryButton: {
                  text: e.target.value,
                  href: localSection.secondaryButton?.href || "",
                  variant: localSection.secondaryButton?.variant,
                },
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="View Lookbook"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Secondary Button Link
          </label>
          <input
            type="text"
            value={localSection.secondaryButton?.href || ""}
            onChange={(e) => {
              const updatedSection = {
                ...localSection,
                secondaryButton: {
                  text: localSection.secondaryButton?.text || "",
                  href: e.target.value,
                  variant: localSection.secondaryButton?.variant,
                },
              };
              setLocalSection(updatedSection);
              onUpdate(updatedSection);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="/lookbook"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Layout
        </label>
        <select
          value={localSection.layout || "centered"}
          onChange={(e) => {
            const value =
              e.target.value === "centered" || e.target.value === "split"
                ? e.target.value
                : "centered";
            const updatedSection = {
              ...localSection,
              layout: value as "centered" | "split",
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          <option value="centered">Centered</option>
          <option value="split">Split</option>
        </select>
      </div>
    </div>
  );
}
