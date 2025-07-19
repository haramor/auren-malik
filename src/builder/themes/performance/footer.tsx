"use client";

import { PerformanceFooterSection } from "@/types/builder";

export default function PerformanceFooter({
  logo = {
    text: "yourbrand",
  },
  description = "Unlock your potential with premium athletic wear designed for peak performance.",
  socialLinks = [],
  companyLinks = [
    { name: "About Us", href: "/about" },
    { name: "Contact Us", href: "/contact" },
  ],
  supportLinks = [
    { name: "Help Center", href: "/help" },
    { name: "Size Guide", href: "/size-guide" },
  ],
  legalLinks = [
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms of Service", href: "/terms" },
  ],
}: PerformanceFooterSection) {
  return (
    <footer className="bg-black text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Brand Section */}
          <div className="lg:col-span-1">
            <div className="mb-6">
              <h3 className="text-2xl font-black uppercase tracking-wider">
                {logo?.text}
              </h3>
            </div>
            <p className="text-gray-400 mb-6 leading-relaxed">{description}</p>
            {socialLinks.length > 0 && (
              <div className="flex gap-4">
                {socialLinks.map((link, index) => (
                  <a
                    key={index}
                    href={link.href || "#"}
                    className="w-10 h-10 bg-gray-800 hover:bg-white hover:text-black rounded-full flex items-center justify-center transition-colors duration-200"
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

          {/* Company Links */}
          <div>
            <h4 className="text-lg font-bold uppercase tracking-wide mb-6">
              Company
            </h4>
            <ul className="space-y-3">
              {companyLinks.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href || "#"}
                    className="text-gray-400 hover:text-white transition-colors duration-200 uppercase text-sm tracking-wide"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h4 className="text-lg font-bold uppercase tracking-wide mb-6">
              Support
            </h4>
            <ul className="space-y-3">
              {supportLinks.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href || "#"}
                    className="text-gray-400 hover:text-white transition-colors duration-200 uppercase text-sm tracking-wide"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter Signup */}
          <div>
            <h4 className="text-lg font-bold uppercase tracking-wide mb-6">
              Stay Updated
            </h4>
            <p className="text-gray-400 text-sm mb-4">
              Get the latest updates on new products and exclusive offers.
            </p>
            <div className="flex flex-col gap-3">
              <input
                type="email"
                placeholder="EMAIL ADDRESS"
                className="bg-gray-900 border border-gray-700 text-white px-4 py-3 rounded focus:outline-none focus:border-white transition-colors uppercase text-sm tracking-wide placeholder-gray-500"
              />
              <button className="bg-white text-black hover:bg-gray-200 font-bold py-3 px-6 uppercase tracking-wide text-sm transition-colors">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-800 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            {/* Copyright */}
            <p className="text-gray-400 text-sm">
              © {new Date().getFullYear()} {logo?.text}. All rights reserved.
            </p>

            {/* Legal Links */}
            <div className="flex flex-wrap gap-6">
              {legalLinks.map((link, index) => (
                <a
                  key={index}
                  href={link.href || "#"}
                  className="text-gray-400 hover:text-white text-sm transition-colors duration-200 uppercase tracking-wide"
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
