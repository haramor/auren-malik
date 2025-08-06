"use client";

import Link from "next/link";
import Image from "next/image";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const MINIMALIST_FOOTER_EDITOR_CONFIG: EditorField[] = [
  // Brand
  { type: 'text', key: 'logo.text', label: 'Brand Name', placeholder: 'Minimalist' },
  { type: 'image', key: 'logo.image', label: 'Logo Image' },
  { type: 'text', key: 'description', label: 'Description', multiline: true, rows: 2, placeholder: 'Clean design meets modern functionality.' },
  
  // Links
  { type: 'navigation', key: 'socialLinks', label: 'Social Media Links' },
  { type: 'navigation', key: 'companyLinks', label: 'Company Links' },
  { type: 'navigation', key: 'supportLinks', label: 'Support Links' },
  { type: 'navigation', key: 'legalLinks', label: 'Legal Links (Privacy, Terms, etc.)' },
  
  // Note: No color editors because this component uses hardcoded gray/white styles
];

interface MinimalistFooterProps {
  logo?: {
    text?: string;
    image?: string | { alt: string; src: string };
  };
  description?: string;
  socialLinks?: Array<{
    name: string;
    href: string;
    icon: string;
  }>;
  companyLinks?: Array<{
    name: string;
    href: string;
  }>;
  supportLinks?: Array<{
    name: string;
    href: string;
  }>;
  legalLinks?: Array<{
    name: string;
    href: string;
  }>;
  className?: string;
}

export default function MinimalistFooter({
  logo,
  description = "Clean design meets modern functionality.",
  socialLinks = [],
  companyLinks = [],
  supportLinks = [],
  legalLinks = [],
  className = "",
}: MinimalistFooterProps) {
  const hasLinks = companyLinks.length > 0 || supportLinks.length > 0;

  return (
    <footer className={`bg-white border-t border-gray-100 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        {/* Main Footer Content */}
        <div className="py-16">
          <div className="grid gap-8 lg:gap-12">
            {/* Brand Section */}
            <div className="text-center lg:text-left">
              {/* Logo */}
              <div className="mb-4">
                {logo?.image ? (
                  <Image
                    src={
                      typeof logo.image === "string"
                        ? logo.image
                        : logo.image.src
                    }
                    alt={
                      typeof logo.image === "string"
                        ? logo.text || "Logo"
                        : logo.image.alt || logo.text || "Logo"
                    }
                    width={120}
                    height={32}
                    className="h-8 w-auto mx-auto lg:mx-0"
                  />
                ) : (
                  <span className="text-xl font-light tracking-wider text-gray-900">
                    {logo?.text || "Minimalist"}
                  </span>
                )}
              </div>

              {/* Description */}
              {description && (
                <p className="text-gray-600 text-sm max-w-md mx-auto lg:mx-0 mb-6">
                  {description}
                </p>
              )}

              {/* Social Links */}
              {socialLinks.length > 0 && (
                <div className="flex justify-center lg:justify-start space-x-4">
                  {socialLinks.map((social) => (
                    <Link
                      key={social.name}
                      href={social.href || "#"}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className="sr-only">{social.name}</span>
                      <div className="w-5 h-5">
                        {/* Simple icon placeholder - in real app would use actual icons */}
                        <div className="w-full h-full bg-gray-400 rounded"></div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Links Section */}
            {hasLinks && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-center lg:text-left">
                {/* Company Links */}
                {companyLinks.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-4 tracking-wider uppercase">
                      Company
                    </h4>
                    <ul className="space-y-3">
                      {companyLinks.map((link) => (
                        <li key={link.name}>
                          <Link
                            href={link.href || "#"}
                            className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                          >
                            {link.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Support Links */}
                {supportLinks.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-4 tracking-wider uppercase">
                      Support
                    </h4>
                    <ul className="space-y-3">
                      {supportLinks.map((link) => (
                        <li key={link.name}>
                          <Link
                            href={link.href || "#"}
                            className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                          >
                            {link.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-100 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-xs text-gray-500">
              © {new Date().getFullYear()} All rights reserved.
            </p>

            {/* Legal Links */}
            {legalLinks.length > 0 && (
              <div className="flex space-x-6">
                {legalLinks.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href || "#"}
                    className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    {link.name}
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
