"use client";

import { FashionFooterSection } from "@/types/builder";
import {
  Mail,
  Phone,
  MapPin,
  Instagram,
  Facebook,
  Twitter,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const FASHION_FOOTER_EDITOR_CONFIG: EditorField[] = [
  // Brand info
  { type: 'image', key: 'logo.src', label: 'Logo Image' },
  { type: 'text', key: 'companyName', label: 'Company Name', placeholder: 'Fashion Brand' },
  { type: 'text', key: 'description', label: 'Description', multiline: true, rows: 2, placeholder: 'Fashion forward. Style conscious. Always ahead.' },
  
  // Contact info
  { type: 'text', key: 'email', label: 'Email Address', placeholder: 'contact@fashionbrand.com', group: 'Contact Info' },
  { type: 'text', key: 'phone', label: 'Phone Number', placeholder: '+1 (555) 123-4567', group: 'Contact Info' },
  { type: 'text', key: 'location', label: 'Location', placeholder: 'New York, NY', group: 'Contact Info' },
  
  // Social media handles
  { type: 'text', key: 'instagramHandle', label: 'Instagram Handle', placeholder: '@fashionbrand', group: 'Social Media' },
  { type: 'text', key: 'twitterHandle', label: 'Twitter Handle', placeholder: '@fashionbrand', group: 'Social Media' },
  { type: 'text', key: 'facebookHandle', label: 'Facebook Handle', placeholder: 'fashionbrand', group: 'Social Media' },
  
  // Legal links
  { type: 'text', key: 'privacyText', label: 'Privacy Policy Text', placeholder: 'Privacy Policy', group: 'Legal Links' },
  { type: 'linkPicker', key: 'privacyLink', label: 'Privacy Policy Link', group: 'Legal Links' },
  { type: 'text', key: 'termsText', label: 'Terms Text', placeholder: 'Terms of Service', group: 'Legal Links' },
  { type: 'linkPicker', key: 'termsLink', label: 'Terms Link', group: 'Legal Links' },
  { type: 'text', key: 'refundText', label: 'Refund Text', placeholder: 'Refund Policy', group: 'Legal Links' },
  { type: 'linkPicker', key: 'refundLink', label: 'Refund Link', group: 'Legal Links' },
  
  // Section labels
  { type: 'text', key: 'getInTouchTitle', label: 'Get In Touch Title', placeholder: 'GET IN TOUCH', group: 'Labels' },
  { type: 'text', key: 'emailLabel', label: 'Email Label', placeholder: 'Email us', group: 'Labels' },
  { type: 'text', key: 'phoneLabel', label: 'Phone Label', placeholder: 'Call us', group: 'Labels' },
  { type: 'text', key: 'locationLabel', label: 'Location Label', placeholder: 'Visit us', group: 'Labels' },
  
  // Visibility toggles
  { type: 'checkbox', key: 'showInstagram', label: 'Show Instagram', group: 'Social Media Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showTwitter', label: 'Show Twitter', group: 'Social Media Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showFacebook', label: 'Show Facebook', group: 'Social Media Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showEmail', label: 'Show Email', group: 'Contact Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showPhone', label: 'Show Phone', group: 'Contact Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showLocation', label: 'Show Location', group: 'Contact Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showGetInTouch', label: 'Show Get In Touch Section', group: 'Section Visibility', defaultValue: true },
  
  // Note: No color editors because this component uses hardcoded styles
];

export default function FashionFooter({
  logo = { src: "", alt: "Logo" },
  companyName = "Fashion Brand",
  description = "Fashion forward. Style conscious. Always ahead.",
  showInstagram = true,
  showTwitter = true,
  showFacebook = true,
  instagramHandle = "@fashionbrand",
  twitterHandle = "@fashionbrand",
  facebookHandle = "fashionbrand",
  showEmail = true,
  showPhone = true,
  showLocation = true,
  email = "contact@fashionbrand.com",
  phone = "+1 (555) 123-4567",
  location = "New York, NY",
  privacyText = "Privacy Policy",
  privacyLink = "/privacy",
  termsText = "Terms of Service",
  termsLink = "/terms",
  refundText = "Refund Policy",
  refundLink = "/refund",
  showGetInTouch = true,
  getInTouchTitle = "GET IN TOUCH",
  emailLabel = "Email us",
  phoneLabel = "Call us",
  locationLabel = "Visit us",
  className = "",
}: FashionFooterSection & {
  showInstagram?: boolean;
  showTwitter?: boolean;
  showFacebook?: boolean;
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
  showGetInTouch?: boolean;
  getInTouchTitle?: string;
  emailLabel?: string;
  phoneLabel?: string;
  locationLabel?: string;
}) {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className={`bg-black text-white border-t border-gray-800 ${className}`}
    >
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Brand Section */}
          <div className="space-y-6">
            {logo?.src ? (
              <Image
                src={logo.src}
                alt={logo.alt || companyName}
                width={120}
                height={40}
                className="filter invert h-10 w-auto"
                priority
              />
            ) : (
              <div className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                {companyName}
              </div>
            )}

            <p className="text-gray-300 text-lg leading-relaxed max-w-md">
              {description}
            </p>

            {/* Social Media */}
            {(showInstagram || showTwitter || showFacebook) && (
              <div className="flex space-x-4">
                {showInstagram && (
                  <a
                    href={`https://instagram.com/${instagramHandle?.replace(
                      "@",
                      ""
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-pink-400 transition-colors duration-200 text-lg"
                  >
                    <Instagram className="w-6 h-6" />
                  </a>
                )}
                {showFacebook && (
                  <a
                    href={`https://facebook.com/${facebookHandle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-pink-400 transition-colors duration-200 text-lg"
                  >
                    <Facebook className="w-6 h-6" />
                  </a>
                )}
                {showTwitter && (
                  <a
                    href={`https://twitter.com/${twitterHandle?.replace(
                      "@",
                      ""
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-pink-400 transition-colors duration-200 text-lg"
                  >
                    <Twitter className="w-6 h-6" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Contact Information */}
          <div>
            {showGetInTouch && (
              <h4 className="text-white font-bold text-lg mb-6 tracking-wide">
                {getInTouchTitle}
              </h4>
            )}
            <div className="space-y-4">
              {showEmail && (
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-pink-400">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">{emailLabel}</p>
                    <p className="text-gray-200 font-medium">{email}</p>
                  </div>
                </div>
              )}

              {showPhone && (
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-pink-400">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">{phoneLabel}</p>
                    <p className="text-gray-200 font-medium">{phone}</p>
                  </div>
                </div>
              )}

              {showLocation && (
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-pink-400">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">{locationLabel}</p>
                    <p className="text-gray-200 font-medium">{location}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-gray-400 text-sm">
              © {currentYear} {companyName}. All rights reserved.
            </div>

            {/* Legal Links */}
            <div className="flex flex-wrap gap-6">
              {privacyText && privacyLink && (
                <Link
                  href={privacyLink}
                  className="text-gray-400 hover:text-white text-sm transition-colors duration-200"
                >
                  {privacyText}
                </Link>
              )}
              {termsText && termsLink && (
                <Link
                  href={termsLink}
                  className="text-gray-400 hover:text-white text-sm transition-colors duration-200"
                >
                  {termsText}
                </Link>
              )}
              {refundText && refundLink && (
                <Link
                  href={refundLink}
                  className="text-gray-400 hover:text-white text-sm transition-colors duration-200"
                >
                  {refundText}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
