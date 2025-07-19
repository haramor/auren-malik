"use client";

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

interface SkincareFooterProps {
  companyName?: string;
  description?: string;
  showSocial?: boolean;
  showNewsletter?: boolean;
  className?: string;
}

export default function SkincareFooter({
  companyName = "Glow Beauty",
  description = "Nurturing your skin with nature's finest ingredients. Experience the gentle power of botanical skincare.",
  showSocial = true,
  showNewsletter = true,
  className = "",
}: SkincareFooterProps) {
  return (
    <footer
      className={`bg-gradient-to-br from-green-50 via-white to-emerald-50 border-t border-green-100 ${className}`}
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center">
                <Leaf className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-2xl font-serif font-medium text-gray-800 tracking-wide">
                {companyName}
              </span>
            </div>
            <p className="text-gray-600 leading-relaxed font-light max-w-md mb-8">
              {description}
            </p>

            {showSocial && (
              <div className="flex space-x-4">
                <a
                  href="#"
                  className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-gray-500 hover:text-green-600 hover:bg-green-50 transition-all duration-300 shadow-md hover:shadow-lg"
                >
                  <Instagram className="w-5 h-5" />
                </a>
                <a
                  href="#"
                  className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-gray-500 hover:text-green-600 hover:bg-green-50 transition-all duration-300 shadow-md hover:shadow-lg"
                >
                  <Facebook className="w-5 h-5" />
                </a>
                <a
                  href="#"
                  className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-gray-500 hover:text-green-600 hover:bg-green-50 transition-all duration-300 shadow-md hover:shadow-lg"
                >
                  <Twitter className="w-5 h-5" />
                </a>
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-serif font-medium text-gray-800 mb-6">
              Quick Links
            </h3>
            <ul className="space-y-4">
              {[
                { name: "About Us", href: "/about" },
                { name: "Products", href: "/products" },
                { name: "Ingredients", href: "/ingredients" },
                { name: "Skincare Guide", href: "/guide" },
                { name: "Reviews", href: "/reviews" },
              ].map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href || "#"}
                    className="text-gray-600 hover:text-green-600 font-light transition-colors duration-300"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="text-lg font-serif font-medium text-gray-800 mb-6">
              Customer Care
            </h3>
            <ul className="space-y-4">
              {[
                { name: "Contact Us", href: "/contact" },
                { name: "Shipping Info", href: "/shipping" },
                { name: "Returns", href: "/returns" },
                { name: "Size Guide", href: "/size-guide" },
                { name: "FAQ", href: "/faq" },
              ].map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href || "#"}
                    className="text-gray-600 hover:text-green-600 font-light transition-colors duration-300"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Newsletter Section */}
        {showNewsletter && (
          <div className="mt-16 pt-12 border-t border-green-200">
            <div className="max-w-2xl mx-auto text-center">
              <h3 className="text-2xl font-serif font-medium text-gray-800 mb-4">
                Join Our Wellness Community
              </h3>
              <p className="text-gray-600 font-light mb-8">
                Get exclusive skincare tips, product launches, and wellness
                insights delivered to your inbox.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-6 py-4 bg-white border border-green-200 rounded-full text-gray-800 placeholder-gray-500 focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 transition-all duration-300"
                />
                <button className="px-8 py-4 bg-gradient-to-r from-green-400 to-emerald-500 text-white rounded-full font-medium hover:from-green-500 hover:to-emerald-600 transition-all duration-300 shadow-lg hover:shadow-xl">
                  Subscribe
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Contact Info */}
        <div className="mt-16 pt-12 border-t border-green-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start space-x-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-green-600 shadow-md">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-gray-500 font-light">Email us</p>
                <p className="text-gray-800 font-medium">
                  hello@glowbeauty.com
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center md:justify-start space-x-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-green-600 shadow-md">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-gray-500 font-light">Call us</p>
                <p className="text-gray-800 font-medium">+1 (555) 123-4567</p>
              </div>
            </div>

            <div className="flex items-center justify-center md:justify-start space-x-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-green-600 shadow-md">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-gray-500 font-light">Visit us</p>
                <p className="text-gray-800 font-medium">Los Angeles, CA</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 pt-8 border-t border-green-200 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="flex items-center gap-4">
            <p className="text-sm text-gray-500 font-light">
              © 2024 {companyName}. All rights reserved.
            </p>
            <span className="text-sm text-gray-500 font-light">•</span>
            <p className="text-sm text-gray-500 font-medium">
              Domestic Sales Only
            </p>
          </div>
          <div className="flex space-x-6">
            <Link
              href="/privacy"
              className="text-sm text-gray-500 hover:text-green-600 font-light transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="text-sm text-gray-500 hover:text-green-600 font-light transition-colors"
            >
              Terms of Service
            </Link>
            <Link
              href="/cookies"
              className="text-sm text-gray-500 hover:text-green-600 font-light transition-colors"
            >
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
