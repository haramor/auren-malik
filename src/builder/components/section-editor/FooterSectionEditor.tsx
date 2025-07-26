"use client";

import { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { FooterSection } from "@/types/builder";

interface SocialLink {
  name: string;
  href: string;
  icon: string;
}

interface FooterLink {
  name: string;
  href: string;
}

// Standardized link types matching Footer component
interface StandardLinkItem {
  _type: string;
  label: string;
  url: string;
}

interface StandardLinkGroup {
  enabled: boolean;
  title: string;
  items: StandardLinkItem[];
}

// Union type for links that could be either array or object structure
type LinksUnion = FooterLink[] | StandardLinkGroup | undefined;

interface FooterSectionEditorProps {
  section: FooterSection;
  onUpdate: (section: FooterSection) => void;
}

export default function FooterSectionEditor({
  section,
  onUpdate,
}: FooterSectionEditorProps) {
  const [localSection, setLocalSection] = useState<FooterSection>(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  // Helper function to get links array regardless of structure
  const getLinksArray = (links: LinksUnion): FooterLink[] => {
    if (!links) return [];

    // If it's already an array, return it
    if (Array.isArray(links)) {
      return links;
    }

    // If it's the new object structure, convert items to the expected format
    if ("items" in links && Array.isArray(links.items)) {
      return links.items.map((item) => ({
        name: item.label || "",
        href: item.url || "",
      }));
    }

    return [];
  };

  // Helper function to update links while preserving the structure
  const updateLinks = (
    newLinks: FooterLink[],
    linkType: "companyLinks" | "supportLinks" | "legalLinks"
  ) => {
    const currentLinks = localSection[linkType];

    // If current structure is an object with items, preserve that structure
    if (
      currentLinks &&
      typeof currentLinks === "object" &&
      !Array.isArray(currentLinks) &&
      "items" in currentLinks
    ) {
      const updatedSection = {
        ...localSection,
        [linkType]: {
          enabled: true,
          title:
            linkType === "companyLinks"
              ? "Company"
              : linkType === "supportLinks"
              ? "Support"
              : "Legal",
          items: newLinks.map(
            (link): StandardLinkItem => ({
              _type: "linkItem",
              label: link.name,
              url: link.href,
            })
          ),
        },
      };
      setLocalSection(updatedSection);
      onUpdate(updatedSection);
    } else {
      // If it's already an array or doesn't exist, use simple array structure
      const updatedSection = {
        ...localSection,
        [linkType]: newLinks,
      };
      setLocalSection(updatedSection);
      onUpdate(updatedSection);
    }
  };

  // Helper function to get social links array regardless of structure
  const getSocialLinksArray = (): SocialLink[] => {
    if (!localSection.socialLinks) return [];

    // If it's already an array, return it
    if (Array.isArray(localSection.socialLinks)) {
      return localSection.socialLinks;
    }

    // If it's the new object structure, convert items to the expected format
    if (
      typeof localSection.socialLinks === "object" &&
      !Array.isArray(localSection.socialLinks) &&
      "items" in localSection.socialLinks &&
      Array.isArray((localSection.socialLinks as StandardLinkGroup).items)
    ) {
      return (localSection.socialLinks as StandardLinkGroup).items.map(
        (item: StandardLinkItem) => ({
          name: item.label || "",
          href: item.url || "",
          icon: "",
        })
      );
    }

    return [];
  };

  // Helper function to update social links while preserving the structure
  const updateSocialLinks = (newLinks: SocialLink[]) => {
    const currentSocialLinks = localSection.socialLinks;

    // If current structure is an object with items, preserve that structure
    if (
      currentSocialLinks &&
      typeof currentSocialLinks === "object" &&
      !Array.isArray(currentSocialLinks) &&
      "items" in currentSocialLinks
    ) {
      const updatedSection = {
        ...localSection,
        socialLinks: {
          enabled: true,
          title: "Social",
          items: newLinks.map(
            (link): StandardLinkItem => ({
              _type: "linkItem",
              label: link.name,
              url: link.href,
            })
          ),
        },
      };
      setLocalSection(updatedSection);
      onUpdate(updatedSection);
    } else {
      // If it's already an array or doesn't exist, use simple array structure
      const updatedSection = {
        ...localSection,
        socialLinks: newLinks,
      };
      setLocalSection(updatedSection);
      onUpdate(updatedSection);
    }
  };

  const socialLinksArray = getSocialLinksArray();
  const companyLinksArray = getLinksArray(localSection.companyLinks);
  const supportLinksArray = getLinksArray(localSection.supportLinks);
  const legalLinksArray = getLinksArray(localSection.legalLinks);

  return (
    <div className="space-y-4">
      {/* Logo URL */}
      <div>
        <Label
          htmlFor="logo-src"
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          Logo URL
        </Label>
        <input
          type="text"
          id="logo-src"
          value={localSection.logo?.src || ""}
          onChange={(e) => {
            const updatedSection = {
              ...localSection,
              logo: {
                src: e.target.value,
                alt: localSection.logo?.alt || "",
                width: localSection.logo?.width,
                height: localSection.logo?.height,
              },
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="https://example.com/logo.png"
        />
      </div>

      {/* Logo Alt Text */}
      <div>
        <Label
          htmlFor="logo-alt"
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          Logo Alt Text
        </Label>
        <input
          type="text"
          id="logo-alt"
          value={localSection.logo?.alt || ""}
          onChange={(e) => {
            const updatedSection = {
              ...localSection,
              logo: {
                src: localSection.logo?.src || "",
                alt: e.target.value,
                width: localSection.logo?.width,
                height: localSection.logo?.height,
              },
            };
            setLocalSection(updatedSection);
            onUpdate(updatedSection);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="Company logo"
        />
      </div>

      {/* Description */}
      <div>
        <Label
          htmlFor="description"
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          Description
        </Label>
        <Textarea
          id="description"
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
          placeholder="Enter footer description..."
          rows={3}
        />
      </div>

      {/* Social Links Section */}
      <div>
        <Label className="block text-sm font-medium text-gray-700 mb-2">
          Social Links
        </Label>
        <div className="space-y-2">
          {socialLinksArray.map((link: SocialLink, index: number) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={link.name || ""}
                onChange={(e) => {
                  const newLinks = [...socialLinksArray];
                  newLinks[index] = { ...link, name: e.target.value };
                  updateSocialLinks(newLinks);
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Platform name (e.g., Facebook)"
              />
              <input
                type="text"
                value={link.href || ""}
                onChange={(e) => {
                  const newLinks = [...socialLinksArray];
                  newLinks[index] = { ...link, href: e.target.value };
                  updateSocialLinks(newLinks);
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="https://facebook.com/yourcompany"
              />
              <input
                type="text"
                value={link.icon || ""}
                onChange={(e) => {
                  const newLinks = [...socialLinksArray];
                  newLinks[index] = { ...link, icon: e.target.value };
                  updateSocialLinks(newLinks);
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Icon (e.g., 📘)"
              />
              <button
                onClick={() => {
                  const newLinks = socialLinksArray.filter(
                    (_, i) => i !== index
                  );
                  updateSocialLinks(newLinks);
                }}
                className="px-2 py-1 text-red-600 hover:text-red-700"
              >
                ×
              </button>
            </div>
          ))}
          <button
            onClick={() => {
              const newLinks = [
                ...socialLinksArray,
                { name: "", href: "", icon: "" },
              ];
              updateSocialLinks(newLinks);
            }}
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            + Add Social Link
          </button>
        </div>
      </div>

      {/* Company Links Section */}
      <div>
        <Label className="block text-sm font-medium text-gray-700 mb-2">
          Company Links
        </Label>
        <div className="space-y-2">
          {companyLinksArray.map((link: FooterLink, index: number) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={link.name || ""}
                onChange={(e) => {
                  const newLinks = [...companyLinksArray];
                  newLinks[index] = { ...link, name: e.target.value };
                  updateLinks(newLinks, "companyLinks");
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Link name (e.g., About Us)"
              />
              <input
                type="text"
                value={link.href || ""}
                onChange={(e) => {
                  const newLinks = [...companyLinksArray];
                  newLinks[index] = { ...link, href: e.target.value };
                  updateLinks(newLinks, "companyLinks");
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="/about"
              />
              <button
                onClick={() => {
                  const newLinks = companyLinksArray.filter(
                    (_, i) => i !== index
                  );
                  updateLinks(newLinks, "companyLinks");
                }}
                className="px-2 py-1 text-red-600 hover:text-red-700"
              >
                ×
              </button>
            </div>
          ))}
          <button
            onClick={() => {
              const newLinks = [...companyLinksArray, { name: "", href: "" }];
              updateLinks(newLinks, "companyLinks");
            }}
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            + Add Company Link
          </button>
        </div>
      </div>

      {/* Support Links Section */}
      <div>
        <Label className="block text-sm font-medium text-gray-700 mb-2">
          Support Links
        </Label>
        <div className="space-y-2">
          {supportLinksArray.map((link: FooterLink, index: number) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={link.name || ""}
                onChange={(e) => {
                  const newLinks = [...supportLinksArray];
                  newLinks[index] = { ...link, name: e.target.value };
                  updateLinks(newLinks, "supportLinks");
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Link name (e.g., Contact)"
              />
              <input
                type="text"
                value={link.href || ""}
                onChange={(e) => {
                  const newLinks = [...supportLinksArray];
                  newLinks[index] = { ...link, href: e.target.value };
                  updateLinks(newLinks, "supportLinks");
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="/contact"
              />
              <button
                onClick={() => {
                  const newLinks = supportLinksArray.filter(
                    (_, i) => i !== index
                  );
                  updateLinks(newLinks, "supportLinks");
                }}
                className="px-2 py-1 text-red-600 hover:text-red-700"
              >
                ×
              </button>
            </div>
          ))}
          <button
            onClick={() => {
              const newLinks = [...supportLinksArray, { name: "", href: "" }];
              updateLinks(newLinks, "supportLinks");
            }}
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            + Add Support Link
          </button>
        </div>
      </div>

      {/* Legal Links Section */}
      <div>
        <Label className="block text-sm font-medium text-gray-700 mb-2">
          Legal Links
        </Label>
        <div className="space-y-2">
          {legalLinksArray.map((link: FooterLink, index: number) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={link.name || ""}
                onChange={(e) => {
                  const newLinks = [...legalLinksArray];
                  newLinks[index] = { ...link, name: e.target.value };
                  updateLinks(newLinks, "legalLinks");
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Link name (e.g., Privacy Policy)"
              />
              <input
                type="text"
                value={link.href || ""}
                onChange={(e) => {
                  const newLinks = [...legalLinksArray];
                  newLinks[index] = { ...link, href: e.target.value };
                  updateLinks(newLinks, "legalLinks");
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="/privacy"
              />
              <button
                onClick={() => {
                  const newLinks = legalLinksArray.filter(
                    (_, i) => i !== index
                  );
                  updateLinks(newLinks, "legalLinks");
                }}
                className="px-2 py-1 text-red-600 hover:text-red-700"
              >
                ×
              </button>
            </div>
          ))}
          <button
            onClick={() => {
              const newLinks = [...legalLinksArray, { name: "", href: "" }];
              updateLinks(newLinks, "legalLinks");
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
