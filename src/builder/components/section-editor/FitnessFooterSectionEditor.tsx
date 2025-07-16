import { useState, useEffect } from "react";
import { FitnessFooterSection } from "@/types/builder";
import { ImageUpload } from "@/components/ui/image-upload";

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

  useEffect(() => {
    onUpdate(localSection);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localSection]);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Logo Text
        </label>
        <input
          type="text"
          value={localSection.logo?.text || ""}
          onChange={(e) =>
            setLocalSection({
              ...localSection,
              logo: {
                ...localSection.logo,
                text: e.target.value,
              },
            })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="FITLIFE"
        />
      </div>
      <div>
        <ImageUpload
          value={localSection.logo?.image || ""}
          onChange={(url) =>
            setLocalSection({
              ...localSection,
              logo: {
                ...localSection.logo,
                image: url,
              },
            })
          }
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
          onChange={(e) =>
            setLocalSection({
              ...localSection,
              description: e.target.value,
            })
          }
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
          {(localSection.socialLinks || []).map((link: any, index: number) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={link.name || ""}
                onChange={(e) => {
                  const newLinks = [...(localSection.socialLinks || [])];
                  newLinks[index] = { ...link, name: e.target.value };
                  setLocalSection({
                    ...localSection,
                    socialLinks: newLinks,
                  });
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
                  setLocalSection({
                    ...localSection,
                    socialLinks: newLinks,
                  });
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="https://instagram.com/..."
              />
              <button
                type="button"
                onClick={() => {
                  const newLinks = (localSection.socialLinks || []).filter(
                    (_: any, i: number) => i !== index
                  );
                  setLocalSection({
                    ...localSection,
                    socialLinks: newLinks,
                  });
                }}
                className="px-2 py-2 text-red-600 hover:text-red-700"
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              setLocalSection({
                ...localSection,
                socialLinks: [
                  ...(localSection.socialLinks || []),
                  { name: "", href: "", icon: "" },
                ],
              });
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
          {(localSection.companyLinks || []).map((link: any, index: number) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={link.name || ""}
                onChange={(e) => {
                  const newLinks = [...(localSection.companyLinks || [])];
                  newLinks[index] = { ...link, name: e.target.value };
                  setLocalSection({
                    ...localSection,
                    companyLinks: newLinks,
                  });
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
                  setLocalSection({
                    ...localSection,
                    companyLinks: newLinks,
                  });
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="/about"
              />
              <button
                type="button"
                onClick={() => {
                  const newLinks = (localSection.companyLinks || []).filter(
                    (_: any, i: number) => i !== index
                  );
                  setLocalSection({
                    ...localSection,
                    companyLinks: newLinks,
                  });
                }}
                className="px-2 py-2 text-red-600 hover:text-red-700"
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              setLocalSection({
                ...localSection,
                companyLinks: [
                  ...(localSection.companyLinks || []),
                  { name: "", href: "" },
                ],
              });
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
          {(localSection.supportLinks || []).map((link: any, index: number) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={link.name || ""}
                onChange={(e) => {
                  const newLinks = [...(localSection.supportLinks || [])];
                  newLinks[index] = { ...link, name: e.target.value };
                  setLocalSection({
                    ...localSection,
                    supportLinks: newLinks,
                  });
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
                  setLocalSection({
                    ...localSection,
                    supportLinks: newLinks,
                  });
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="/faq"
              />
              <button
                type="button"
                onClick={() => {
                  const newLinks = (localSection.supportLinks || []).filter(
                    (_: any, i: number) => i !== index
                  );
                  setLocalSection({
                    ...localSection,
                    supportLinks: newLinks,
                  });
                }}
                className="px-2 py-2 text-red-600 hover:text-red-700"
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              setLocalSection({
                ...localSection,
                supportLinks: [
                  ...(localSection.supportLinks || []),
                  { name: "", href: "" },
                ],
              });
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
          {(localSection.legalLinks || []).map((link: any, index: number) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={link.name || ""}
                onChange={(e) => {
                  const newLinks = [...(localSection.legalLinks || [])];
                  newLinks[index] = { ...link, name: e.target.value };
                  setLocalSection({
                    ...localSection,
                    legalLinks: newLinks,
                  });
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
                  setLocalSection({
                    ...localSection,
                    legalLinks: newLinks,
                  });
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="/terms"
              />
              <button
                type="button"
                onClick={() => {
                  const newLinks = (localSection.legalLinks || []).filter(
                    (_: any, i: number) => i !== index
                  );
                  setLocalSection({
                    ...localSection,
                    legalLinks: newLinks,
                  });
                }}
                className="px-2 py-2 text-red-600 hover:text-red-700"
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              setLocalSection({
                ...localSection,
                legalLinks: [
                  ...(localSection.legalLinks || []),
                  { name: "", href: "" },
                ],
              });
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
