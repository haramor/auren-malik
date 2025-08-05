import { useState, useEffect } from "react";
import { SkincareFooterSection } from "@/types/builder";
import { ImageUpload } from "@/components/ui/image-upload";

interface SkincareFooterSectionEditorProps {
  section: SkincareFooterSection;
  onUpdate: (section: SkincareFooterSection) => void;
}

type SkincareFooterSectionEditorState = SkincareFooterSection & {
  showInstagram?: boolean;
  instagramHandle?: string;
  showTwitter?: boolean;
  twitterHandle?: string;
  showFacebook?: boolean;
  facebookHandle?: string;
  showGetInTouch?: boolean;
  showEmail?: boolean;
  email?: string;
  showPhone?: boolean;
  phone?: string;
  showLocation?: boolean;
  location?: string;
  privacyText?: string;
  privacyLink?: string;
  termsText?: string;
  termsLink?: string;
  refundText?: string;
  refundLink?: string;
};

export default function SkincareFooterSectionEditor({
  section,
  onUpdate,
}: SkincareFooterSectionEditorProps) {
  const [localSection, setLocalSection] =
    useState<SkincareFooterSectionEditorState>(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Company Name
        </label>
        <input
          type="text"
          value={localSection.companyName || ""}
          onChange={(e) => {
            const updated = { ...localSection, companyName: e.target.value };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Glow Beauty"
        />
      </div>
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
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Nurturing your skin with nature's finest ingredients."
        />
      </div>

      <div className="space-y-4">
        <h4 className="text-sm font-medium text-gray-700">
          Social Media Handles
        </h4>

        <div>
          <label className="flex items-center mb-2">
            <input
              type="checkbox"
              checked={localSection.showInstagram !== false}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  showInstagram: e.target.checked,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2"
            />
            <span className="text-sm text-gray-700">Show Instagram</span>
          </label>
          <input
            type="text"
            value={localSection.instagramHandle || ""}
            onChange={(e) => {
              const updated = {
                ...localSection,
                instagramHandle: e.target.value,
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="@yourbrand"
          />
        </div>

        <div>
          <label className="flex items-center mb-2">
            <input
              type="checkbox"
              checked={localSection.showTwitter !== false}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  showTwitter: e.target.checked,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2"
            />
            <span className="text-sm text-gray-700">Show Twitter</span>
          </label>
          <input
            type="text"
            value={localSection.twitterHandle || ""}
            onChange={(e) => {
              const updated = {
                ...localSection,
                twitterHandle: e.target.value,
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="@yourbrand"
          />
        </div>

        <div>
          <label className="flex items-center mb-2">
            <input
              type="checkbox"
              checked={localSection.showFacebook !== false}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  showFacebook: e.target.checked,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2"
            />
            <span className="text-sm text-gray-700">Show Facebook</span>
          </label>
          <input
            type="text"
            value={localSection.facebookHandle || ""}
            onChange={(e) => {
              const updated = {
                ...localSection,
                facebookHandle: e.target.value,
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="yourbrand"
          />
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="text-sm font-medium text-gray-700">
          Contact Information
        </h4>

        <div>
          <label className="flex items-center mb-2">
            <input
              type="checkbox"
              checked={localSection.showGetInTouch !== false}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  showGetInTouch: e.target.checked,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2"
            />
            <span className="text-sm text-gray-700">
              Show "Get in Touch" Section
            </span>
          </label>
        </div>

        <div>
          <label className="flex items-center mb-2">
            <input
              type="checkbox"
              checked={localSection.showEmail !== false}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  showEmail: e.target.checked,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2"
            />
            <span className="text-sm text-gray-700">Show Email</span>
          </label>
          <input
            type="email"
            value={localSection.email || ""}
            onChange={(e) => {
              const updated = {
                ...localSection,
                email: e.target.value,
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="contact@yourbrand.com"
          />
        </div>

        <div>
          <label className="flex items-center mb-2">
            <input
              type="checkbox"
              checked={localSection.showPhone !== false}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  showPhone: e.target.checked,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2"
            />
            <span className="text-sm text-gray-700">Show Phone</span>
          </label>
          <input
            type="tel"
            value={localSection.phone || ""}
            onChange={(e) => {
              const updated = {
                ...localSection,
                phone: e.target.value,
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="(555) 123-4567"
          />
        </div>

        <div>
          <label className="flex items-center mb-2">
            <input
              type="checkbox"
              checked={localSection.showLocation !== false}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  showLocation: e.target.checked,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2"
            />
            <span className="text-sm text-gray-700">Show Location</span>
          </label>
          <input
            type="text"
            value={localSection.location || ""}
            onChange={(e) => {
              const updated = {
                ...localSection,
                location: e.target.value,
              };
              setLocalSection(updated);
              onUpdate(updated);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            placeholder="New York, NY"
          />
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="text-sm font-medium text-gray-700">Legal Links</h4>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Privacy Policy
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={localSection.privacyText || "Privacy Policy"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  privacyText: e.target.value,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="Privacy Policy"
            />
            <input
              type="text"
              value={localSection.privacyLink || "/privacy"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  privacyLink: e.target.value,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="/privacy"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Terms of Service
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={localSection.termsText || "Terms of Service"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  termsText: e.target.value,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="Terms of Service"
            />
            <input
              type="text"
              value={localSection.termsLink || "/terms"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  termsLink: e.target.value,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="/terms"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Refund Policy
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={localSection.refundText || "Refund Policy"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  refundText: e.target.value,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="Refund Policy"
            />
            <input
              type="text"
              value={localSection.refundLink || "/refund"}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  refundLink: e.target.value,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="/refund"
            />
          </div>
        </div>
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
              value={localSection.logoColor || "#059669"}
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
              value={localSection.descriptionColor || "#6B7280"}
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
              value={localSection.headingColor || "#000000"}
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
              value={localSection.linkColor || "#6B7280"}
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
              value={localSection.linkHoverColor || "#059669"}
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
              value={localSection.socialIconColor || "#6B7280"}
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
              value={localSection.socialIconHoverColor || "#059669"}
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
