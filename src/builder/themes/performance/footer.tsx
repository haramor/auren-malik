"use client";

import { PerformanceFooterSection } from "@/types/builder";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const PERFORMANCE_FOOTER_EDITOR_CONFIG: EditorField[] = [
  // Brand info (these actually work)
  { type: 'text', key: 'logo.text', label: 'Brand Name', placeholder: 'yourbrand' },
  { type: 'text', key: 'description', label: 'Description', multiline: true, rows: 2, placeholder: 'Unlock your potential with premium athletic wear designed for peak performance.' },
  
  // Links (these actually work)
  { type: 'navigation', key: 'socialLinks', label: 'Social Media Links (displayed as letter icons)' },
  { type: 'navigation', key: 'legalLinks', label: 'Legal Links (Privacy, Terms, etc.)' },
  
  // Newsletter toggle (this actually works)
  { type: 'checkbox', key: 'showNewsletter', label: 'Show Newsletter Signup', group: 'Newsletter', defaultValue: true },
  
  // Color customization (these actually work because we updated the component to use them)
  { type: 'color', key: 'backgroundColor', label: 'Background Color', group: 'Colors' },
  { type: 'color', key: 'textColor', label: 'Text Color', group: 'Colors' },
  { type: 'color', key: 'linkColor', label: 'Link Color', group: 'Colors' },
  { type: 'color', key: 'linkHoverColor', label: 'Link Hover Color', group: 'Colors' },
  { type: 'color', key: 'borderColor', label: 'Border Color', group: 'Colors' },
];

export default function PerformanceFooter({
  logo = {
    text: "yourbrand",
  },
  description = "Unlock your potential with premium athletic wear designed for peak performance.",
  socialLinks = [],
  legalLinks = [
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms of Service", href: "/terms" },
  ],
  showNewsletter = true,
  backgroundColor = "#000000",
  textColor = "#ffffff",
  linkColor,
  linkHoverColor = "#ffffff",
  borderColor = "#374151",
}: PerformanceFooterSection & {
  showNewsletter?: boolean;
  backgroundColor?: string;
  textColor?: string;
  linkColor?: string;
  linkHoverColor?: string;
  borderColor?: string;
}) {
  return (
    <footer 
      className="pt-16 pb-8"
      style={{ backgroundColor, color: textColor }}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className={`grid grid-cols-1 ${showNewsletter ? 'md:grid-cols-2' : ''} gap-8 mb-12`}>
          {/* Brand Section */}
          <div>
            <div className="mb-6">
              <h3 
                className="text-2xl font-black uppercase tracking-wider"
                style={{ color: textColor }}
              >
                {logo?.text}
              </h3>
            </div>
            <p 
              className="mb-6 leading-relaxed opacity-75"
              style={{ color: textColor }}
            >
              {description}
            </p>
            {socialLinks.length > 0 && (
              <div className="flex gap-4">
                {socialLinks.map((link, index) => (
                  <a
                    key={index}
                    href={link.href || "#"}
                    className="w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-200"
                    style={{ 
                      backgroundColor: 'rgba(255,255,255,0.1)',
                      color: linkColor || textColor
                    }}
                    onMouseEnter={(e) => {
                      const target = e.target as HTMLElement;
                      target.style.backgroundColor = linkHoverColor || textColor;
                      target.style.color = backgroundColor;
                    }}
                    onMouseLeave={(e) => {
                      const target = e.target as HTMLElement;
                      target.style.backgroundColor = 'rgba(255,255,255,0.1)';
                      target.style.color = linkColor || textColor;
                    }}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="text-sm font-bold">
                      {link.name.charAt(0).toUpperCase()}
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Newsletter Signup */}
          {showNewsletter && (
            <div>
              <h4 
                className="text-lg font-bold uppercase tracking-wide mb-6"
                style={{ color: textColor }}
              >
                Stay Updated
              </h4>
              <p 
                className="text-sm mb-4 opacity-75"
                style={{ color: textColor }}
              >
                Get the latest updates on new products and exclusive offers.
              </p>
              <div className="flex flex-col gap-3">
                <input
                  type="email"
                  placeholder="EMAIL ADDRESS"
                  className="px-4 py-3 rounded focus:outline-none transition-colors uppercase text-sm tracking-wide"
                  style={{ 
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    border: `1px solid ${borderColor}`,
                    color: textColor
                  }}
                />
                <button 
                  className="font-bold py-3 px-6 uppercase tracking-wide text-sm transition-colors rounded"
                  style={{ 
                    backgroundColor: textColor,
                    color: backgroundColor
                  }}
                  onMouseEnter={(e) => {
                    const target = e.target as HTMLElement;
                    target.style.backgroundColor = 'rgba(255,255,255,0.9)';
                  }}
                  onMouseLeave={(e) => {
                    const target = e.target as HTMLElement;
                    target.style.backgroundColor = textColor;
                  }}
                >
                  Subscribe
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Section */}
        <div 
          className="pt-8"
          style={{ borderTop: `1px solid ${borderColor}` }}
        >
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            {/* Copyright */}
            <p 
              className="text-sm opacity-75"
              style={{ color: textColor }}
            >
              © {new Date().getFullYear()} {logo?.text}. All rights reserved.
            </p>

            {/* Legal Links */}
            <div className="flex flex-wrap gap-6">
              {legalLinks.map((link, index) => (
                <a
                  key={index}
                  href={link.href || "#"}
                  className="text-sm transition-colors duration-200 uppercase tracking-wide opacity-75"
                  style={{ color: linkColor || textColor }}
                  onMouseEnter={(e) => {
                    const target = e.target as HTMLElement;
                    target.style.color = linkHoverColor || textColor;
                    target.style.opacity = '1';
                  }}
                  onMouseLeave={(e) => {
                    const target = e.target as HTMLElement;
                    target.style.color = linkColor || textColor;
                    target.style.opacity = '0.75';
                  }}
                >
                  {link.name}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
