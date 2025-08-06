"use client";

import { SkincareFooterSection } from "@/types/builder";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const SKINCARE_FOOTER_EDITOR_CONFIG: EditorField[] = [
  // Brand info
  { type: 'image', key: 'logo.src', label: 'Logo Image', showAltText: true },
  { type: 'text', key: 'companyName', label: 'Company Name', placeholder: 'Glow Beauty' },
  { type: 'text', key: 'description', label: 'Description', multiline: true, rows: 2, placeholder: 'Nurturing your skin with nature\'s finest ingredients.' },
  
  // Social Media
  { type: 'checkbox', key: 'showInstagram', label: 'Show Instagram', group: 'Social Media', defaultValue: true },
  { type: 'text', key: 'instagramHandle', label: 'Instagram Handle', placeholder: '@glowbeauty', group: 'Social Media' },
  { type: 'checkbox', key: 'showTwitter', label: 'Show Twitter', group: 'Social Media', defaultValue: true },
  { type: 'text', key: 'twitterHandle', label: 'Twitter Handle', placeholder: '@glowbeauty', group: 'Social Media' },
  { type: 'checkbox', key: 'showFacebook', label: 'Show Facebook', group: 'Social Media', defaultValue: true },
  { type: 'text', key: 'facebookHandle', label: 'Facebook Handle', placeholder: 'glowbeauty', group: 'Social Media' },
  
  // Contact Information
  { type: 'checkbox', key: 'showGetInTouch', label: 'Show Get In Touch Section', group: 'Contact', defaultValue: true },
  { type: 'checkbox', key: 'showEmail', label: 'Show Email', group: 'Contact', defaultValue: true },
  { type: 'text', key: 'email', label: 'Email Address', placeholder: 'hello@glowbeauty.com', group: 'Contact' },
  { type: 'checkbox', key: 'showPhone', label: 'Show Phone', group: 'Contact', defaultValue: true },
  { type: 'text', key: 'phone', label: 'Phone Number', placeholder: '+1 (555) 123-4567', group: 'Contact' },
  { type: 'checkbox', key: 'showLocation', label: 'Show Location', group: 'Contact', defaultValue: true },
  { type: 'text', key: 'location', label: 'Location', placeholder: 'Los Angeles, CA', group: 'Contact' },
  
  // Legal Links
  { type: 'text', key: 'privacyText', label: 'Privacy Policy Text', placeholder: 'Privacy Policy', group: 'Legal Links' },
  { type: 'linkPicker', key: 'privacyLink', label: 'Privacy Policy Link', group: 'Legal Links' },
  { type: 'text', key: 'termsText', label: 'Terms Text', placeholder: 'Terms of Service', group: 'Legal Links' },
  { type: 'linkPicker', key: 'termsLink', label: 'Terms Link', group: 'Legal Links' },
  { type: 'text', key: 'refundText', label: 'Refund Policy Text', placeholder: 'Refund Policy', group: 'Legal Links' },
  { type: 'linkPicker', key: 'refundLink', label: 'Refund Policy Link', group: 'Legal Links' },
];
import {
  Mail,
  Phone,
  MapPin,
  Instagram,
  Facebook,
  Twitter,
  Leaf,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function SkincareFooter({
  logo = { src: "", alt: "Logo" },
  companyName = "Glow Beauty",
  description = "Nurturing your skin with nature's finest ingredients.",
  showInstagram = true,
  showTwitter = true,
  showFacebook = true,
  instagramHandle = "@glowbeauty",
  twitterHandle = "@glowbeauty",
  facebookHandle = "glowbeauty",
  showGetInTouch = true,
  showEmail = true,
  showPhone = true,
  showLocation = true,
  email = "hello@glowbeauty.com",
  phone = "+1 (555) 123-4567",
  location = "Los Angeles, CA",
  privacyText = "Privacy Policy",
  privacyLink = "/privacy",
  termsText = "Terms of Service",
  termsLink = "/terms",
  refundText = "Refund Policy",
  refundLink = "/refund",
  className = "",
}: SkincareFooterSection & {
  showInstagram?: boolean;
  showTwitter?: boolean;
  showFacebook?: boolean;
  showGetInTouch?: boolean;
  className?: string;
  instagramHandle?: string;
  twitterHandle?: string;
  facebookHandle?: string;
  showEmail?: boolean;
  showPhone?: boolean;
  showLocation?: boolean;
  email?: string;
  phone?: string;
  location?: string;
  privacyText?: string;
  privacyLink?: string;
  termsText?: string;
  termsLink?: string;
  refundText?: string;
  refundLink?: string;
}) {
  return (
    <footer
      className={`bg-gradient-to-br from-green-50 via-white to-emerald-50 border-t border-green-100 ${className}`}
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Brand Column */}
          <div>
            <div className="flex items-center space-x-3 mb-6">
              {logo?.src ? (
                <Image
                  src={logo.src}
                  alt={logo.alt || companyName}
                  width={160}
                  height={40}
                  className="h-10 w-auto"
                />
              ) : (
                <>
                  <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center">
                    <Leaf className="w-6 h-6 text-green-600" />
                  </div>
                  <span className="text-2xl font-serif font-medium text-gray-800 tracking-wide">
                    {companyName}
                  </span>
                </>
              )}
            </div>
            <p className="text-gray-600 leading-relaxed font-light max-w-md mb-8">
              {description}
            </p>

            {/* Social Media */}
            {(showInstagram || showTwitter || showFacebook) && (
              <div className="flex space-x-4 mb-8">
                {showInstagram && (
                  <a
                    href={`https://instagram.com/${instagramHandle?.replace(
                      "@",
                      ""
                    )}`}
                    className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-gray-500 hover:text-green-600 hover:bg-green-50 transition-all duration-300 shadow-md hover:shadow-lg"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Instagram className="w-5 h-5" />
                  </a>
                )}
                {showFacebook && (
                  <a
                    href={`https://facebook.com/${facebookHandle}`}
                    className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-gray-500 hover:text-green-600 hover:bg-green-50 transition-all duration-300 shadow-md hover:shadow-lg"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Facebook className="w-5 h-5" />
                  </a>
                )}
                {showTwitter && (
                  <a
                    href={`https://twitter.com/${twitterHandle?.replace(
                      "@",
                      ""
                    )}`}
                    className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-gray-500 hover:text-green-600 hover:bg-green-50 transition-all duration-300 shadow-md hover:shadow-lg"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Twitter className="w-5 h-5" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Contact Information */}
          {showGetInTouch && (
            <div>
              <h3 className="text-lg font-serif font-medium text-gray-800 mb-6">
                Get in Touch
              </h3>
              <div className="space-y-4">
                {showEmail && (
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-green-600 shadow-md">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 font-light">
                        Email us
                      </p>
                      <p className="text-gray-800 font-medium">{email}</p>
                    </div>
                  </div>
                )}

                {showPhone && (
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-green-600 shadow-md">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 font-light">
                        Call us
                      </p>
                      <p className="text-gray-800 font-medium">{phone}</p>
                    </div>
                  </div>
                )}

                {showLocation && (
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-green-600 shadow-md">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 font-light">
                        Visit us
                      </p>
                      <p className="text-gray-800 font-medium">{location}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 pt-8 border-t border-green-200 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <p className="text-sm text-gray-500 font-light">
            © {new Date().getFullYear()} {companyName}. All rights reserved.
          </p>
          <div className="flex space-x-6">
            {privacyText && privacyLink && (
              <Link
                href={privacyLink}
                className="text-sm text-gray-500 hover:text-green-600 font-light transition-colors"
              >
                {privacyText}
              </Link>
            )}
            {termsText && termsLink && (
              <Link
                href={termsLink}
                className="text-sm text-gray-500 hover:text-green-600 font-light transition-colors"
              >
                {termsText}
              </Link>
            )}
            {refundText && refundLink && (
              <Link
                href={refundLink}
                className="text-sm text-gray-500 hover:text-green-600 font-light transition-colors"
              >
                {refundText}
              </Link>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
