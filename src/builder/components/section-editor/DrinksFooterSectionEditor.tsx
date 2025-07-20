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
    setLocalSection(section);
  }, [section]);

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Logo Text (if no image)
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
          placeholder="COMPANY"
        />
      </div>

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
          placeholder="Premium vodka soda crafted for those who live life at full speed. Zero sugar, maximum flavor."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Social Media Links
        </label>
        <div className="space-y-2">
          {(localSection.socialLinks || []).map((link: SocialLink, index: number) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={link.name || ""}
                onChange={(e) => {
                  const newLinks = [...(localSection.socialLinks || [])] as SocialLink[];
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
          ))}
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
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Legal Links
        </label>
        <div className="space-y-2">
          {(localSection.legalLinks || []).map((link: FooterLink, index: number) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={link.name || ""}
                onChange={(e) => {
                  const newLinks = [...(localSection.legalLinks || [])] as FooterLink[];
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
          ))}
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
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Copyright Text
        </label>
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
      
      <div className="space-y-2">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Display Options</h4>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showSocialLinks ?? true}
            onChange={(e) => {
              const updated = { ...localSection, showSocialLinks: e.target.checked };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2"
          />
          Show Social Links
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showLegalLinks ?? true}
            onChange={(e) => {
              const updated = { ...localSection, showLegalLinks: e.target.checked };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2"
          />
          Show Legal Links
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localSection.showCopyright ?? true}
            onChange={(e) => {
              const updated = { ...localSection, showCopyright: e.target.checked };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="mr-2"
          />
          Show Copyright
        </label>
      </div>
    </div>
  );
}