import { useState, useEffect } from "react";
import { FashionFooterSection } from "@/types/builder";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "@/components/ui/image-upload";

// Types for footer links
interface SocialLink {
  name: string;
  href: string;
  icon: string;
}

interface CompanyLink {
  name: string;
  href: string;
}

interface FashionFooterSectionEditorProps {
  section: FashionFooterSection;
  onUpdate: (section: FashionFooterSection) => void;
}

export default function FashionFooterSectionEditor({
  section,
  onUpdate,
}: FashionFooterSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  return (
    <div className="space-y-4">
      <div>
        <ImageUpload
          value={localSection.logo?.src || ""}
          onChange={(url) => {
            const updated = {
              ...localSection,
              logo: {
                ...localSection.logo,
                src: url,
                alt: localSection.logo?.alt || "Logo",
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          label="Logo"
          className="h-16"
          heightClass="h-12"
          maxSizeMB={5}
        />
      </div>
      <div>
        <Label className="block text-sm font-medium text-gray-700 mb-1">
          Logo Alt Text
        </Label>
        <Input
          type="text"
          value={localSection.logo?.alt || ""}
          onChange={(e) => {
            const updated = {
              ...localSection,
              logo: {
                ...localSection.logo,
                src: localSection.logo?.src || "",
                alt: e.target.value,
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Fashion Brand Logo"
        />
      </div>
      <div>
        <Label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </Label>
        <Textarea
          value={localSection.description || ""}
          onChange={(e) => {
            const updated = { ...localSection, description: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Luxury fashion powered by Elevyn."
        />
      </div>
      {/* Social Links Section */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Social Links
        </label>
        <div className="space-y-2">
          {(localSection.socialLinks || []).map(
            (link: SocialLink, index: number) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={link.name || ""}
                  onChange={(e) => {
                    const newLinks = [...(localSection.socialLinks || [])];
                    newLinks[index] = { ...link, name: e.target.value };
                    const updated = { ...localSection, socialLinks: newLinks };
                    setLocalSection(updated);
                    onUpdate(updated);
                  }}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="Platform (e.g., Instagram)"
                />
                <input
                  type="text"
                  value={link.href || ""}
                  onChange={(e) => {
                    const newLinks = [...(localSection.socialLinks || [])];
                    newLinks[index] = { ...link, href: e.target.value };
                    const updated = { ...localSection, socialLinks: newLinks };
                    setLocalSection(updated);
                    onUpdate(updated);
                  }}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="https://instagram.com/..."
                />
                <button
                  type="button"
                  onClick={() => {
                    const newLinks = (localSection.socialLinks || []).filter(
                      (_: SocialLink, i: number) => i !== index
                    );
                    const updated = { ...localSection, socialLinks: newLinks };
                    setLocalSection(updated);
                    onUpdate(updated);
                  }}
                  className="px-2 py-2 text-red-600 hover:text-red-700"
                >
                  ×
                </button>
              </div>
            )
          )}
          <button
            type="button"
            onClick={() => {
              const updated = {
                ...localSection,
                socialLinks: [
                  ...(localSection.socialLinks || []),
                  { name: "", href: "", icon: "" },
                ],
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            + Add Social Link
          </button>
        </div>
      </div>
      {/* Company Links Section */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Company Links
        </label>
        <div className="space-y-2">
          {(localSection.companyLinks || []).map(
            (link: CompanyLink, index: number) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={link.name || ""}
                  onChange={(e) => {
                    const newLinks = [...(localSection.companyLinks || [])];
                    newLinks[index] = { ...link, name: e.target.value };
                    const updated = { ...localSection, companyLinks: newLinks };
                    setLocalSection(updated);
                    onUpdate(updated);
                  }}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="Link name (e.g., Our Story)"
                />
                <input
                  type="text"
                  value={link.href || ""}
                  onChange={(e) => {
                    const newLinks = [...(localSection.companyLinks || [])];
                    newLinks[index] = { ...link, href: e.target.value };
                    const updated = { ...localSection, companyLinks: newLinks };
                    setLocalSection(updated);
                    onUpdate(updated);
                  }}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="/about"
                />
                <button
                  type="button"
                  onClick={() => {
                    const newLinks = (localSection.companyLinks || []).filter(
                      (_: CompanyLink, i: number) => i !== index
                    );
                    const updated = { ...localSection, companyLinks: newLinks };
                    setLocalSection(updated);
                    onUpdate(updated);
                  }}
                  className="px-2 py-2 text-red-600 hover:text-red-700"
                >
                  ×
                </button>
              </div>
            )
          )}
          <button
            type="button"
            onClick={() => {
              const updated = {
                ...localSection,
                companyLinks: [
                  ...(localSection.companyLinks || []),
                  { name: "", href: "" },
                ],
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            + Add Company Link
          </button>
        </div>
      </div>
    </div>
  );
}
