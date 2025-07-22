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
}) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={`bg-black text-white border-t border-gray-800 ${className}`}>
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
                    href={`https://instagram.com/${instagramHandle?.replace('@', '')}`}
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
                    href={`https://twitter.com/${twitterHandle?.replace('@', '')}`}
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
            <h4 className="text-white font-bold text-lg mb-6 tracking-wide">
              GET IN TOUCH
            </h4>
            <div className="space-y-4">
              {showEmail && (
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-pink-400">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Email us</p>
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
                    <p className="text-sm text-gray-400">Call us</p>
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
                    <p className="text-sm text-gray-400">Visit us</p>
                    <p className="text-gray-200 font-medium">{location}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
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
              <button className="px-8 py-3 bg-white text-black font-bold hover:bg-pink-400 hover:text-white transition-colors duration-200 tracking-wide">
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