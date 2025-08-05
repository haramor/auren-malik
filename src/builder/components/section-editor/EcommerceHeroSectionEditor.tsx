import { useState, useEffect } from "react";
import { EcommerceHeroSection, Page } from "@/types/builder";
import LinkPicker from "../link-picker";
import { ImageUpload } from "@/components/ui/image-upload";

interface EcommerceHeroSectionEditorProps {
  section: EcommerceHeroSection;
  onUpdate: (section: EcommerceHeroSection) => void;
  pages?: Page[];
}

export default function EcommerceHeroSectionEditor({
  section,
  onUpdate,
  pages = [],
}: EcommerceHeroSectionEditorProps) {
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
            const updated = { ...localSection, title: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Shop the Latest Trends"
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
            const updated = { ...localSection, subtitle: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Discover new arrivals and exclusive offers."
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          value={localSection.description || ""}
          onChange={(e) => {
            const updated = { ...localSection, description: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Upgrade your wardrobe with our handpicked styles."
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Badge Text
        </label>
        <input
          type="text"
          value={localSection.badge?.text ?? ""}
          onChange={(e) => {
            const updated = {
              ...localSection,
              badge: { ...localSection.badge, text: e.target.value ?? "" },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        />
        <div className="flex gap-4 mt-2">
          <div>
            <label className="block text-xs text-gray-700 mb-1">
              Badge Color
            </label>
            <input
              type="color"
              value={localSection.badge?.color || "#000000"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  badge: {
                    ...localSection.badge,
                    color: e.target.value,
                    text: localSection.badge?.text ?? "",
                  },
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="w-10 h-8 p-0 border-0 bg-transparent"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-700 mb-1">
              Badge Text Color
            </label>
            <input
              type="color"
              value={localSection.badge?.textColor || "#ffffff"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  badge: {
                    ...localSection.badge,
                    textColor: e.target.value,
                    text: localSection.badge?.text ?? "",
                  },
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="w-10 h-8 p-0 border-0 bg-transparent"
            />
          </div>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Primary Button Text
        </label>
        <input
          type="text"
          value={localSection.primaryButton?.text || ""}
          onChange={(e) => {
            const updated = {
              ...localSection,
              primaryButton: {
                ...localSection.primaryButton,
                text: e.target.value,
                href: localSection.primaryButton?.href || "/products",
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Primary Button Link
        </label>
        <LinkPicker
          pages={pages}
          value={localSection.primaryButton?.href || ""}
          onChange={(val) => {
            const updated = {
              ...localSection,
              primaryButton: {
                ...localSection.primaryButton,
                text: localSection.primaryButton?.text || "Shop Now",
                href: val,
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Title Color
        </label>
        <input
          type="color"
          value={localSection.titleColor || "#000000"}
          onChange={(e) => {
            const updated = { ...localSection, titleColor: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-12 h-8 p-0 border-0 bg-transparent"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Subtitle Color
        </label>
        <input
          type="color"
          value={localSection.subtitleColor || "#000000"}
          onChange={(e) => {
            const updated = { ...localSection, subtitleColor: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-12 h-8 p-0 border-0 bg-transparent"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description Color
        </label>
        <input
          type="color"
          value={localSection.descriptionColor || "#000000"}
          onChange={(e) => {
            const updated = {
              ...localSection,
              descriptionColor: e.target.value,
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-12 h-8 p-0 border-0 bg-transparent"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Background Color
        </label>
        <input
          type="color"
          value={localSection.backgroundColor || "#ffffff"}
          onChange={(e) => {
            const updated = {
              ...localSection,
              backgroundColor: e.target.value,
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-12 h-8 p-0 border-0 bg-transparent"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Hero Image
        </label>
        <ImageUpload
          value={localSection.heroImage?.src || ""}
          onChange={(url) => {
            const updated = {
              ...localSection,
              heroImage: {
                ...localSection.heroImage,
                src: url,
                alt: localSection.heroImage?.alt || "Hero image",
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          label="Upload Hero Image"
          className="h-32"
          heightClass="h-32"
          maxSizeMB={3}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Hero Image Alt Text
        </label>
        <input
          type="text"
          value={localSection.heroImage?.alt || ""}
          onChange={(e) => {
            const updated = {
              ...localSection,
              heroImage: {
                ...localSection.heroImage,
                alt: e.target.value,
                src: localSection.heroImage?.src || "",
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Describe the image"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Layout
        </label>
        <select
          value={localSection.layout}
          onChange={(e) => {
            const updated = {
              ...localSection,
              layout: e.target.value as "centered" | "split",
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          <option value="split">Split</option>
          <option value="centered">Centered</option>
        </select>
      </div>
      {/* Removed Update Section button for instant apply */}
    </div>
  );
}
