"use client";

import { SkincareFooterSection } from "@/types/builder";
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
