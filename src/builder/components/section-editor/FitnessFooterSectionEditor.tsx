import { useState, useEffect } from "react";
import { FitnessFooterSection } from "@/types/builder";
import { ImageUpload } from "@/components/ui/image-upload";

// Types for footer links
interface SocialLink {
  name: string;
  href: string;
  icon: string;
}

interface FooterLink {
  name: string;
  href: string;
}

interface FitnessFooterSectionEditorProps {
  section: FitnessFooterSection;
  onUpdate: (section: FitnessFooterSection) => void;
}

export default function FitnessFooterSectionEditor({
  section,
  onUpdate,
}: FitnessFooterSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Logo Text
        </label>
        <input
          type="text"
          value={localSection.logo?.text || ""}
          onChange={(e) => {
            const updated = {
              ...localSection,
              logo: {
                ...localSection.logo,
                text: e.target.value,
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="FITLIFE"
        />
      </div>
      <div>
        <ImageUpload
          value={localSection.logo?.image || ""}
          onChange={(url) => {
            const updated = {
              ...localSection,
              logo: {
                ...localSection.logo,
                image: url,
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          label="Logo Image (optional)"
          className="h-16"
          heightClass="h-12"
          maxSizeMB={5}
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
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          rows={2}
          placeholder="Elevate your fitness journey. Gear up with FITLIFE."
        />
      </div>
      {/* Social Links */}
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
      {/* Company Links */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Company Links
        </label>
        <div className="space-y-2">
          {(localSection.companyLinks || []).map(
            (link: FooterLink, index: number) => (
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
                  placeholder="Link name (e.g., About)"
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
                      (_: FooterLink, i: number) => i !== index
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
      {/* Support Links */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Support Links
        </label>
        <div className="space-y-2">
          {(localSection.supportLinks || []).map(
            (link: FooterLink, index: number) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={link.name || ""}
                  onChange={(e) => {
                    const newLinks = [...(localSection.supportLinks || [])];
                    newLinks[index] = { ...link, name: e.target.value };
                    const updated = { ...localSection, supportLinks: newLinks };
                    setLocalSection(updated);
                    onUpdate(updated);
                  }}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="Link name (e.g., FAQ)"
                />
                <input
                  type="text"
                  value={link.href || ""}
                  onChange={(e) => {
                    const newLinks = [...(localSection.supportLinks || [])];
                    newLinks[index] = { ...link, href: e.target.value };
                    const updated = { ...localSection, supportLinks: newLinks };
                    setLocalSection(updated);
                    onUpdate(updated);
                  }}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="/faq"
                />
                <button
                  type="button"
                  onClick={() => {
                    const newLinks = (localSection.supportLinks || []).filter(
                      (_: FooterLink, i: number) => i !== index
                    );
                    const updated = { ...localSection, supportLinks: newLinks };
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
                supportLinks: [
                  ...(localSection.supportLinks || []),
                  { name: "", href: "" },
                ],
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            + Add Support Link
          </button>
        </div>
      </div>
      {/* Legal Links */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Legal Links
        </label>
        <div className="space-y-2">
          {(localSection.legalLinks || []).map(
            (link: FooterLink, index: number) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={link.name || ""}
                  onChange={(e) => {
                    const newLinks = [...(localSection.legalLinks || [])];
                    newLinks[index] = { ...link, name: e.target.value };
                    const updated = { ...localSection, legalLinks: newLinks };
                    setLocalSection(updated);
                    onUpdate(updated);
                  }}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="Link name (e.g., Terms)"
                />
                <input
                  type="text"
                  value={link.href || ""}
                  onChange={(e) => {
                    const newLinks = [...(localSection.legalLinks || [])];
                    newLinks[index] = { ...link, href: e.target.value };
                    const updated = { ...localSection, legalLinks: newLinks };
                    setLocalSection(updated);
                    onUpdate(updated);
                  }}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="/terms"
                />
                <button
                  type="button"
                  onClick={() => {
                    const newLinks = (localSection.legalLinks || []).filter(
                      (_: FooterLink, i: number) => i !== index
                    );
                    const updated = { ...localSection, legalLinks: newLinks };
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
                legalLinks: [
                  ...(localSection.legalLinks || []),
                  { name: "", href: "" },
                ],
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            + Add Legal Link
          </button>
        </div>
      </div>
    </div>
  );
}
