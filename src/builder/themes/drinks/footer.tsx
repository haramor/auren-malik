import React from "react";
import { DrinksFooterSection } from "@/types/builder";
import { Instagram, Twitter, Facebook, Youtube } from "lucide-react";
import Image from "next/image";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - includes properties this component actually supports and uses
export const DRINKS_FOOTER_EDITOR_CONFIG: EditorField[] = [
  // Brand info
  { type: 'text', key: 'logo.text', label: 'Brand Name', placeholder: 'COMPANY' },
  { type: 'image', key: 'logo.image', label: 'Logo Image' },
  { type: 'text', key: 'description', label: 'Description', multiline: true, rows: 2, placeholder: 'Experience the perfect blend of premium ingredients and exceptional taste in every cup.' },
  
  // Links
  { type: 'navigation', key: 'socialLinks', label: 'Social Media Links (with icons)', addButtonText: '+ Add Social Link' },
  { type: 'navigation', key: 'legalLinks', label: 'Legal Links (Privacy, Terms, etc.)', addButtonText: '+ Add Legal Link' },
  { type: 'text', key: 'copyright', label: 'Copyright Text', placeholder: '© 2024 Company. All rights reserved. Drink responsibly.' },
  
  // Newsletter
  { type: 'checkbox', key: 'showNewsletter', label: 'Show Newsletter Signup', group: 'Newsletter', defaultValue: false },
  { type: 'text', key: 'newsletter.title', label: 'Newsletter Title', placeholder: 'Stay Updated', group: 'Newsletter' },
  { type: 'text', key: 'newsletter.description', label: 'Newsletter Description', placeholder: 'Get the latest updates on new products and exclusive offers.', group: 'Newsletter' },
  
  // Visibility toggles
  { type: 'checkbox', key: 'showLogoText', label: 'Show Logo Text', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showDescription', label: 'Show Description', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showSocialLinks', label: 'Show Social Links', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showLegalLinks', label: 'Show Legal Links', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showCopyright', label: 'Show Copyright', group: 'Visibility', defaultValue: true },
  
  // Note: Colors are hardcoded (white background, black text, gray accents) - no color customization available
];

export default function DrinksFooter({
  logo = { text: "COMPANY" },
  description = "Experience the perfect blend of premium ingredients and exceptional taste in every cup.",
  socialLinks = [
    { name: "Instagram", href: "#", icon: "instagram" },
    { name: "Twitter", href: "#", icon: "twitter" },
    { name: "Facebook", href: "#", icon: "facebook" },
    { name: "YouTube", href: "#", icon: "youtube" },
  ],
  legalLinks = [
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms of Service", href: "/terms" },
    { name: "Cookie Policy", href: "/cookies" },
  ],
  newsletter = {
    title: "Stay Updated",
    description: "Get the latest updates on new products and exclusive offers."
  },
  copyright = "© 2024 Company. All rights reserved. Drink responsibly.",
  showLogoText = true,
  showDescription = true,
  showSocialLinks = true,
  showLegalLinks = true,
  showCopyright = true,
  showNewsletter = false,
}: DrinksFooterSection & { showNewsletter?: boolean }) {
  const getSocialIcon = (iconName: string) => {
    switch (iconName.toLowerCase()) {
      case "instagram":
        return <Instagram className="h-5 w-5" />;
      case "twitter":
        return <Twitter className="h-5 w-5" />;
      case "facebook":
        return <Facebook className="h-5 w-5" />;
      case "youtube":
        return <Youtube className="h-5 w-5" />;
      default:
        return <div className="h-5 w-5 bg-current rounded" />;
    }
  };

  return (
    <footer className="bg-white text-black relative overflow-hidden border-t border-gray-100 rounded-t-2xl">
      <div className="container mx-auto px-6 py-16 relative z-10">
        <div className={`grid ${showNewsletter ? 'md:grid-cols-2' : 'md:grid-cols-1'} gap-8 mb-12`}>
          {/* Brand Section */}
          <div className="space-y-6 text-center md:text-left">
            <div className="flex items-center space-x-4">
              {logo.image ? (
                <Image
                  src={
                    typeof logo.image === "string" ? logo.image : logo.image.src
                  }
                  alt={
                    typeof logo.image === "string"
                      ? "Logo"
                      : logo.image.alt || "Logo"
                  }
                  width={120}
                  height={48}
                  className="h-12 w-auto"
                />
              ) : (
                showLogoText && (
                  <h3
                    className="text-2xl font-semibold tracking-wide"
                    style={{ fontFamily: "Georgia, serif" }}
                  >
                    {logo.text}
                  </h3>
                )
              )}
            </div>

            {showDescription && description && (
              <p
                className="text-gray-600 text-base leading-relaxed max-w-md"
                style={{ fontFamily: "Georgia, serif" }}
              >
                {description}
              </p>
            )}

            {/* Social Links */}
            {showSocialLinks && socialLinks && socialLinks.length > 0 && (
              <div className="flex space-x-4">
                {socialLinks.map((social, index) => (
                  <a
                    key={index}
                    href={social.href}
                    className="bg-gray-100 hover:bg-gray-200 text-black p-3 rounded transition-all duration-300"
                    aria-label={social.name}
                  >
                    {getSocialIcon(social.icon)}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Newsletter Signup */}
          {showNewsletter && newsletter && (
            <div className="space-y-6 text-center md:text-left">
              <h4
                className="text-xl font-semibold"
                style={{ fontFamily: "Georgia, serif" }}
              >
                {newsletter.title}
              </h4>
              {newsletter.description && (
                <p
                  className="text-gray-600 text-base leading-relaxed"
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  {newsletter.description}
                </p>
              )}
              <div className="flex flex-col gap-3 max-w-md">
                <input
                  type="email"
                  placeholder="Enter your email address"
                  className="bg-gray-50 border border-gray-200 text-black px-4 py-3 rounded focus:outline-none focus:border-gray-400 transition-colors"
                  style={{ fontFamily: "Georgia, serif" }}
                />
                <button
                  className="bg-black text-white hover:bg-gray-800 font-medium py-3 px-6 rounded transition-colors"
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  Subscribe
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Bar */}
        {(showCopyright ||
          (showLegalLinks && legalLinks && legalLinks.length > 0)) && (
          <div className="border-t border-white/20 pt-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            {showCopyright && (
              <p
                className="text-gray-500 text-sm"
                style={{ fontFamily: "Georgia, serif" }}
              >
                {copyright}
              </p>
            )}

            {/* Legal Links */}
            {showLegalLinks && legalLinks && legalLinks.length > 0 && (
              <div className="flex flex-wrap gap-6">
                {legalLinks.map((link, index) => (
                  <a
                    key={index}
                    href={link.href}
                    className="text-gray-500 hover:text-black text-sm transition-colors duration-200"
                    style={{ fontFamily: "Georgia, serif" }}
                  >
                    {link.name}
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </footer>
  );
}
