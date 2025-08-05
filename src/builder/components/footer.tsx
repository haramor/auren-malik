"use client";

import Link from "next/link";
import Image from "next/image";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - includes properties this component actually supports and uses
export const ECOMMERCE_FOOTER_EDITOR_CONFIG: EditorField[] = [
  // Logo and branding
  { type: 'image', key: 'logo', label: 'Logo Image', showAltText: true },
  { type: 'text', key: 'description', label: 'Footer Description', multiline: true, rows: 2, placeholder: 'Store powered by Auren.' },
  
  // Link sections
  { type: 'navigation', key: 'socialLinks', label: 'Social Media Links', addButtonText: '+ Add Social Link' },
  { type: 'navigation', key: 'companyLinks', label: 'Company Links', addButtonText: '+ Add Company Link' },
  { type: 'navigation', key: 'supportLinks', label: 'Support Links', addButtonText: '+ Add Support Link' },
  { type: 'navigation', key: 'legalLinks', label: 'Legal Links', addButtonText: '+ Add Legal Link' },
  
  // Note: Uses system colors and standard styling - no color customization available
];

export interface FooterProps {
  logo?: {
    src: string;
    alt: string;
    width?: number;
    height?: number;
  };
  description?: string;
  socialLinks?:
    | Array<{
        name: string;
        href: string;
        icon: string;
      }>
    | {
        enabled: boolean;
        title: string;
        items: Array<{
          _type: string;
          label: string;
          url: string;
        }>;
      };
  companyLinks?:
    | Array<{
        name: string;
        href: string;
      }>
    | {
        enabled: boolean;
        title: string;
        items: Array<{
          _type: string;
          label: string;
          url: string;
        }>;
      };
  supportLinks?:
    | Array<{
        name: string;
        href: string;
      }>
    | {
        enabled: boolean;
        title: string;
        items: Array<{
          _type: string;
          label: string;
          url: string;
        }>;
      };
  legalLinks?:
    | Array<{
        name: string;
        href: string;
      }>
    | {
        enabled: boolean;
        title: string;
        items: Array<{
          _type: string;
          label: string;
          url: string;
        }>;
      };
  isPreview?: boolean;
  primaryColor?: string;
  secondaryColor?: string;
}

export default function Footer({
  logo = {
    src: "/next.svg",
    alt: "Logo",
    width: 110,
    height: 110,
  },
  description = "Store powered by Auren.",
  socialLinks = [],
  companyLinks = [],
  supportLinks = [],
  legalLinks = [],
  isPreview = false,
}: // primaryColor,
// secondaryColor,
FooterProps) {
  // Helper function to get links array regardless of structure
  const getLinksArray = (
    links: FooterProps["companyLinks"]
  ): Array<{ name: string; href: string }> => {
    if (!links) return [];

    // If it's already an array, return it
    if (Array.isArray(links)) {
      return links;
    }

    // If it's the new object structure, convert items to the expected format
    if (links.items && Array.isArray(links.items)) {
      return links.items.map((item) => ({
        name: item.label || "",
        href: item.url || "",
      }));
    }

    return [];
  };

  // Helper function to get social links array regardless of structure
  const getSocialLinksArray = () => {
    if (!socialLinks) return [];

    // If it's already an array, return it
    if (Array.isArray(socialLinks)) {
      return socialLinks;
    }

    // If it's the new object structure, convert items to the expected format
    if (socialLinks.items && Array.isArray(socialLinks.items)) {
      return socialLinks.items.map((item) => ({
        name: item.label || "",
        href: item.url || "",
        icon: "",
      }));
    }

    return [];
  };

  const socialLinksArray = getSocialLinksArray();
  const companyLinksArray = getLinksArray(companyLinks);
  const supportLinksArray = getLinksArray(supportLinks);
  const legalLinksArray = getLinksArray(legalLinks);
  const hasSocialLinks = socialLinksArray.length > 0;

  return (
    <footer className="bg-background border-t py-12">
      <div className="w-full max-w-[1500px] mx-auto px-8 md:px-16 lg:px-24 xl:px-32">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <Link href={isPreview ? "#" : "/"}>
              {logo.src && logo.src.trim() ? (
                <Image
                  src={logo.src}
                  alt={logo.alt}
                  width={logo.width || 110}
                  height={logo.height || 110}
                />
              ) : (
                <div
                  className="flex items-center justify-center bg-gray-100 rounded"
                  style={{
                    width: logo.width || 110,
                    height: logo.height || 40,
                  }}
                >
                  <span className="text-sm font-medium text-gray-500">
                    Logo
                  </span>
                </div>
              )}
            </Link>
            <p className="mt-3 text-muted-foreground">{description}</p>
          </div>

          {/* Company Links */}
          {companyLinksArray.length > 0 && (
            <div>
              <h3 className="font-semibold text-foreground mb-4">Company</h3>
              <ul className="space-y-2">
                {companyLinksArray.map((link, index) => (
                  <li key={index}>
                    <Link
                      href={isPreview ? "#" : link.href || "#"}
                      className="text-muted-foreground"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Support Links */}
          {supportLinksArray.length > 0 && (
            <div>
              <h3 className="font-semibold text-foreground mb-4">Support</h3>
              <ul className="space-y-2">
                {supportLinksArray.map((link, index) => (
                  <li key={index}>
                    <Link
                      href={isPreview ? "#" : link.href || "#"}
                      className="text-muted-foreground"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Legal Links */}
          {legalLinksArray.length > 0 && (
            <div>
              <h3 className="font-semibold text-foreground mb-4">Legal</h3>
              <ul className="space-y-2">
                {legalLinksArray.map((link, index) => (
                  <li key={index}>
                    <Link
                      href={isPreview ? "#" : link.href || "#"}
                      className="text-muted-foreground"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer Bottom Section - Always show copyright */}
        <div className="mt-8 pt-8 border-t border-border">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <p className="text-muted-foreground text-sm">
                © {new Date().getFullYear()} All rights reserved.
              </p>
              <span className="text-muted-foreground text-sm">•</span>
              <p className="text-muted-foreground text-sm font-medium">
                Domestic Sales Only
              </p>
            </div>

            {/* Social Links */}
            {hasSocialLinks && (
              <div className="flex space-x-4">
                {socialLinksArray.map((social, index) => (
                  <Link
                    key={index}
                    href={isPreview ? "#" : social.href || "#"}
                    className="text-muted-foreground"
                  >
                    <span className="sr-only">{social.name}</span>
                    {/* You can replace this with actual icons */}
                    <span>{social.icon}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
