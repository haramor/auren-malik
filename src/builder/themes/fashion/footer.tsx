"use client";

import Link from "next/link";
import Image from "next/image";
import { FooterSection } from "@/types/builder";

interface FashionFooterProps extends Omit<FooterSection, "_type" | "_key"> {
  _type?: string;
  _key?: string;
  isPreview?: boolean;
  primaryColor?: string;
  secondaryColor?: string;
  siteId?: string;
}

export default function FashionFooter({
  logo,
  description = "Fashion forward. Style conscious. Always ahead.",
  socialLinks = [],
  companyLinks = [],
  supportLinks = [],
  legalLinks = [],
  // isPreview = false,
  primaryColor,
}: // secondaryColor,
// siteId
FashionFooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-black text-white border-t border-gray-800">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="lg:col-span-2 space-y-4">
            {logo?.src ? (
              <Image
                src={logo.src}
                alt={logo.alt || "Logo"}
                width={logo.width || 120}
                height={logo.height || 40}
                className="filter invert"
                priority
              />
            ) : (
              <div className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                FASHION
              </div>
            )}

            <p className="text-gray-300 text-lg leading-relaxed max-w-md">
              {description}
            </p>

            {/* Social Links */}
            {socialLinks && socialLinks.length > 0 && (
              <div className="flex space-x-4">
                {socialLinks.map((social, index) => (
                  <a
                    key={index}
                    href={social.href || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-pink-400 transition-colors duration-200 text-lg"
                    aria-label={social.name}
                  >
                    {social.icon || social.name}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Company Links */}
          {companyLinks && companyLinks.length > 0 && (
            <div>
              <h4 className="text-white font-bold text-lg mb-4 tracking-wide">
                COMPANY
              </h4>
              <ul className="space-y-3">
                {companyLinks.map((link, index) => (
                  <li key={index}>
                    <Link
                      href={link.href || "#"}
                      className="text-gray-300 hover:text-white transition-colors duration-200 font-medium"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Support Links */}
          {supportLinks && supportLinks.length > 0 && (
            <div>
              <h4 className="text-white font-bold text-lg mb-4 tracking-wide">
                SUPPORT
              </h4>
              <ul className="space-y-3">
                {supportLinks.map((link, index) => (
                  <li key={index}>
                    <Link
                      href={link.href || "#"}
                      className="text-gray-300 hover:text-white transition-colors duration-200 font-medium"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Newsletter Signup */}
        <div className="mt-12 pt-8 border-t border-gray-800">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <h4 className="text-2xl font-bold text-white mb-2">
                STAY IN STYLE
              </h4>
              <p className="text-gray-300">
                Get the latest fashion updates and exclusive offers
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                placeholder="Your email address"
                className="flex-1 px-4 py-3 bg-gray-900 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:border-pink-400 focus:ring-1 focus:ring-pink-400 transition-colors"
              />
              <button
                className="px-8 py-3 bg-white text-black font-bold hover:bg-pink-400 hover:text-white transition-colors duration-200 tracking-wide"
                style={{ backgroundColor: primaryColor || "#ffffff" }}
              >
                SUBSCRIBE
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center gap-4">
              <div className="text-gray-400 text-sm">
                © {currentYear} Fashion Store. All rights reserved.
              </div>
              <span className="text-gray-400 text-sm">•</span>
              <div className="text-gray-400 text-sm font-medium">
                Domestic Sales Only
              </div>
            </div>

            {/* Legal Links */}
            {legalLinks && legalLinks.length > 0 && (
              <div className="flex flex-wrap gap-6">
                {legalLinks.map((link, index) => (
                  <Link
                    key={index}
                    href={link.href || "#"}
                    className="text-gray-400 hover:text-white text-sm transition-colors duration-200"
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
