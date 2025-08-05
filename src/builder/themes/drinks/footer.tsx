import React from "react";
import { DrinksFooterSection } from "@/types/builder";
import { Instagram, Twitter, Facebook, Youtube } from "lucide-react";
import Image from "next/image";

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
  copyright = "© 2024 Company. All rights reserved. Drink responsibly.",
  showLogoText = true,
  showDescription = true,
  showSocialLinks = true,
  showLegalLinks = true,
  showCopyright = true,
}: DrinksFooterSection) {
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
        <div className="grid md:grid-cols-1 gap-8 mb-12">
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
