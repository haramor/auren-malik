"use client";

import { TaviFooterSection } from "@/types/builder";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const TAVI_FOOTER_EDITOR_CONFIG: EditorField[] = [
  // Brand section
  { type: 'text', key: 'logo.text', label: 'Brand Name', placeholder: 'Lazy Rani' },
  { type: 'text', key: 'description', label: 'Brand Description', multiline: true, rows: 3, placeholder: 'Effortless elegance for the modern woman. Discover pieces that blend comfort with sophisticated style.' },
  
  // Social links
  { type: 'navigation', key: 'socialLinks', label: 'Social Media Links' },
  
  // Company section
  { type: 'checkbox', key: 'showCompanySection', label: 'Show Company Section', group: 'Company', defaultValue: true },
  { type: 'text', key: 'companyTitle', label: 'Company Section Title', placeholder: 'Company', group: 'Company' },
  { type: 'navigation', key: 'companyLinks', label: 'Company Links', group: 'Company' },
  
  // Support section
  { type: 'checkbox', key: 'showSupportSection', label: 'Show Support Section', group: 'Support', defaultValue: true },
  { type: 'text', key: 'supportTitle', label: 'Support Section Title', placeholder: 'Support', group: 'Support' },
  { type: 'navigation', key: 'supportLinks', label: 'Support Links', group: 'Support' },
  
  // Legal section
  { type: 'checkbox', key: 'showLegalSection', label: 'Show Legal Section', group: 'Legal', defaultValue: true },
  { type: 'navigation', key: 'legalLinks', label: 'Legal Links', group: 'Legal' },
  
  // Note: No color customization included as this component uses hardcoded Tailwind classes (bg-gradient-to-br from-slate-50 to-gray-50, etc.)
];

export default function TaviFooter({
  logo = {
    text: "Lazy Rani",
  },
  description = "Effortless elegance for the modern woman. Discover pieces that blend comfort with sophisticated style.",
  socialLinks = [],
  showCompanySection = true,
  companyTitle = "Company",
  companyLinks = [
    { name: "About Us", href: "/about" },
    { name: "Contact Us", href: "/contact" },
  ],
  showSupportSection = true,
  supportTitle = "Support",
  supportLinks = [
    { name: "Help Center", href: "/help" },
    { name: "Size Guide", href: "/size-guide" },
  ],
  showLegalSection = true,
  legalLinks = [
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms of Service", href: "/terms" },
  ],
}: TaviFooterSection) {
  return (
    <footer className="bg-gradient-to-br from-slate-50 to-gray-50 pt-16 pb-8 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-6">
        <div
          className={`grid grid-cols-1 md:grid-cols-2 ${
            // Calculate grid columns based on which sections are shown
            [showCompanySection, showSupportSection].filter(Boolean).length ===
            0
              ? "lg:grid-cols-1"
              : [showCompanySection, showSupportSection].filter(Boolean)
                  .length === 1
              ? "lg:grid-cols-3"
              : "lg:grid-cols-4"
          } gap-8 mb-12`}
        >
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <div className="mb-6">
              <h3 className="text-2xl font-light tracking-wide text-gray-900">
                {logo?.text}
              </h3>
            </div>
            <p className="text-gray-600 mb-6 leading-relaxed font-light max-w-md">
              {description}
            </p>
            {socialLinks.length > 0 && (
              <div className="flex gap-4">
                {socialLinks.map((link, index) => (
                  <a
                    key={index}
                    href={link.href || "#"}
                    className="w-10 h-10 bg-white hover:bg-slate-100 rounded-full flex items-center justify-center transition-colors duration-300 shadow-md hover:shadow-lg border border-slate-200"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="text-sm font-light text-slate-600">
                      {link.name.charAt(0).toUpperCase()}
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Company Links */}
          {showCompanySection && companyLinks.length > 0 && (
            <div>
              <h4 className="text-lg font-light text-gray-900 mb-6 tracking-wide">
                {companyTitle}
              </h4>
              <ul className="space-y-3">
                {companyLinks.map((link, index) => (
                  <li key={index}>
                    <a
                      href={link.href || "#"}
                      className="text-gray-600 hover:text-slate-700 transition-colors duration-300 font-light"
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Support Links */}
          {showSupportSection && supportLinks.length > 0 && (
            <div>
              <h4 className="text-lg font-light text-gray-900 mb-6 tracking-wide">
                {supportTitle}
              </h4>
              <ul className="space-y-3">
                {supportLinks.map((link, index) => (
                  <li key={index}>
                    <a
                      href={link.href || "#"}
                      className="text-gray-600 hover:text-slate-700 transition-colors duration-300 font-light"
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Newsletter Section */}
        {/* <div className="bg-white rounded-2xl p-8 mb-12 shadow-lg border border-slate-200">
          <div className="text-center max-w-2xl mx-auto">
            <h4 className="text-2xl font-light text-gray-900 mb-4 tracking-wide">
              Stay in Touch
            </h4>
            <p className="text-gray-600 font-light mb-6 leading-relaxed">
              Subscribe to our newsletter for the latest updates, exclusive
              offers, and style inspiration.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Your email address"
                className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 text-gray-900 rounded-lg focus:outline-none focus:border-slate-300 focus:bg-white transition-colors font-light"
              />
              <button className="bg-slate-800 hover:bg-slate-900 text-white font-light py-3 px-6 rounded-lg transition-colors duration-300 shadow-md hover:shadow-lg">
                Subscribe
              </button>
            </div>
          </div>
        </div> */}

        {/* Bottom Section */}
        <div className="border-t border-slate-200 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            {/* Copyright */}
            <p className="text-gray-600 text-sm font-light">
              © {new Date().getFullYear()} {logo?.text}. All rights reserved.
              Domestic sales only.
            </p>

            {/* Legal Links */}
            {showLegalSection && legalLinks.length > 0 && (
              <div className="flex flex-wrap gap-6">
                {legalLinks.map((link, index) => (
                  <a
                    key={index}
                    href={link.href || "#"}
                    className="text-gray-600 hover:text-slate-700 text-sm transition-colors duration-300 font-light"
                  >
                    {link.name}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
