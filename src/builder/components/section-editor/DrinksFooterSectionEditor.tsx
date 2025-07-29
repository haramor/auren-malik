import { useState, useEffect } from "react";
import { DrinksFooterSection } from "@/types/builder";
import { ImageUpload } from "@/components/ui/image-upload";
import { Button } from "@/components/ui/button";

interface SocialLink {
  name: string;
  href: string;
  icon: string;
}

interface FooterLink {
  name: string;
  href: string;
}

interface DrinksFooterSectionEditorProps {
  section: DrinksFooterSection;
  onUpdate: (section: DrinksFooterSection) => void;
}

export default function DrinksFooterSectionEditor({
  section,
  onUpdate,
}: DrinksFooterSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    const defaultLegalLinks = [
      { name: "Privacy Policy", href: "/privacy" },
      { name: "Terms of Service", href: "/terms" },
      { name: "Cookie Policy", href: "/cookies" },
    ];

    const defaultSocialLinks = [
      { name: "Instagram", href: "#", icon: "instagram" },
      { name: "Twitter", href: "#", icon: "twitter" },
      { name: "Facebook", href: "#", icon: "facebook" },
      { name: "YouTube", href: "#", icon: "youtube" },
    ];

    // If section has no legal links, initialize with defaults
    if (!section.legalLinks || section.legalLinks.length === 0) {
      const updatedSection = {
        ...section,
        legalLinks: defaultLegalLinks,
      };
      if (!section.socialLinks || section.socialLinks.length === 0) {
        updatedSection.socialLinks = defaultSocialLinks;
      }
      setLocalSection(updatedSection);
      setTimeout(() => onUpdate(updatedSection), 0);
    } else {
      setLocalSection(section);
    }
  }, [section, onUpdate]);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">
            Logo Text (if no image)
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={localSection.showLogoText !== false}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  showLogoText: e.target.checked,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2 h-4 w-4"
            />
            <span className="text-xs text-gray-600">Show</span>
          </label>
        </div>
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
          placeholder="COMPANY"
        />
      </div>

      <div>
        <ImageUpload
          value={
            typeof localSection.logo?.image === "string"
              ? localSection.logo.image
              : (localSection.logo?.image as { alt: string; src: string })
                  ?.src || ""
          }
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
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">
            Description
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={localSection.showDescription !== false}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  showDescription: e.target.checked,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2 h-4 w-4"
            />
            <span className="text-xs text-gray-600">Show</span>
          </label>
        </div>
        <textarea
          value={localSection.description || ""}
          onChange={(e) => {
            const updated = { ...localSection, description: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Premium vodka soda crafted for those who live life at full speed. Zero sugar, maximum flavor."
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-gray-700">
            Social Media Links
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={localSection.showSocialLinks !== false}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  showSocialLinks: e.target.checked,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2 h-4 w-4"
            />
            <span className="text-xs text-gray-600">Show</span>
          </label>
        </div>
        <div className="space-y-2">
          {(localSection.socialLinks || []).map(
            (link: SocialLink, index: number) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={link.name || ""}
                  onChange={(e) => {
                    const newLinks = [
                      ...(localSection.socialLinks || []),
                    ] as SocialLink[];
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
                  placeholder="URL"
                />
                <select
                  value={link.icon || ""}
                  onChange={(e) => {
                    const newLinks = [...(localSection.socialLinks || [])];
                    newLinks[index] = { ...link, icon: e.target.value };
                    const updated = { ...localSection, socialLinks: newLinks };
                    setLocalSection(updated);
                    onUpdate(updated);
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  <option value="">Select Icon</option>
                  <option value="instagram">Instagram</option>
                  <option value="twitter">Twitter</option>
                  <option value="facebook">Facebook</option>
                  <option value="youtube">YouTube</option>
                </select>
                <Button
                  onClick={() => {
                    const newLinks = (localSection.socialLinks || []).filter(
                      (_: SocialLink, i: number) => i !== index
                    );
                    const updated = { ...localSection, socialLinks: newLinks };
                    setLocalSection(updated);
                    onUpdate(updated);
                  }}
                  variant="outline"
                  size="sm"
                >
                  ×
                </Button>
              </div>
            )
          )}
          <Button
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
            variant="outline"
            size="sm"
          >
            + Add Social Link
          </Button>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-gray-700">
            Legal Links
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={localSection.showLegalLinks !== false}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  showLegalLinks: e.target.checked,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2 h-4 w-4"
            />
            <span className="text-xs text-gray-600">Show</span>
          </label>
        </div>
        <div className="space-y-2">
          {(localSection.legalLinks || []).map(
            (link: FooterLink, index: number) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={link.name || ""}
                  onChange={(e) => {
                    const newLinks = [
                      ...(localSection.legalLinks || []),
                    ] as FooterLink[];
                    newLinks[index] = { ...link, name: e.target.value };
                    const updated = { ...localSection, legalLinks: newLinks };
                    setLocalSection(updated);
                    onUpdate(updated);
                  }}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="Link name (e.g., Privacy Policy)"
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
                  placeholder="/privacy"
                />
                <Button
                  onClick={() => {
                    const newLinks = (localSection.legalLinks || []).filter(
                      (_: FooterLink, i: number) => i !== index
                    );
                    const updated = { ...localSection, legalLinks: newLinks };
                    setLocalSection(updated);
                    onUpdate(updated);
                  }}
                  variant="outline"
                  size="sm"
                >
                  ×
                </Button>
              </div>
            )
          )}
          <Button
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
            variant="outline"
            size="sm"
          >
            + Add Legal Link
          </Button>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">
            Copyright Text
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={localSection.showCopyright !== false}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  showCopyright: e.target.checked,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2 h-4 w-4"
            />
            <span className="text-xs text-gray-600">Show</span>
          </label>
        </div>
        <input
          type="text"
          value={localSection.copyright || ""}
          onChange={(e) => {
            const updated = { ...localSection, copyright: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="© 2024 Company. All rights reserved."
        />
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
              Description Color
            </label>
            <input
              type="color"
              value={localSection.descriptionColor || "#E2E8F0"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  descriptionColor: e.target.value,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="w-full h-10 border border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Heading Color
            </label>
            <input
              type="color"
              value={localSection.headingColor || "#FFFFFF"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  headingColor: e.target.value,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="w-full h-10 border border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Link Color
            </label>
            <input
              type="color"
              value={localSection.linkColor || "#E2E8F0"}
              onChange={(e) => {
                const updated = { ...localSection, linkColor: e.target.value };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="w-full h-10 border border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Link Hover Color
            </label>
            <input
              type="color"
              value={localSection.linkHoverColor || "#FBBF24"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  linkHoverColor: e.target.value,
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
              value={localSection.socialIconColor || "#E2E8F0"}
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
              value={localSection.socialIconHoverColor || "#FBBF24"}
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
