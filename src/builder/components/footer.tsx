"use client";

import Link from "next/link";
import Image from "next/image";

export interface FooterProps {
  logo?: {
    src: string;
    alt: string;
    width?: number;
    height?: number;
  };
  description?: string;
  socialLinks?: Array<{
    name: string;
    href: string;
    icon: string;
  }>;
  companyLinks?: Array<{
    name: string;
    href: string;
  }>;
  supportLinks?: Array<{
    name: string;
    href: string;
  }>;
  legalLinks?: Array<{
    name: string;
    href: string;
  }>;
  isPreview?: boolean;
  primaryColor?: string;
  secondaryColor?: string;
}

export default function Footer({
  logo = {
    src: "/next.svg",
    alt: "Logo",
    width: 110,
    height: 110,
  },
  description = "Store powered by Elevyn.",
  socialLinks = [],
  companyLinks = [],
  supportLinks = [],
  legalLinks = [],
  isPreview = false,
}: // primaryColor,
// secondaryColor,
FooterProps) {
  return (
    <footer className="bg-background border-t py-12">
      <div className="w-full max-w-[1500px] mx-auto px-8 md:px-16 lg:px-24 xl:px-32">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <Link href={isPreview ? "#" : "/"}>
              {logo.src && logo.src.trim() ? (
                <Image
                  src={logo.src}
                  alt={logo.alt}
                  width={logo.width || 110}
                  height={logo.height || 110}
                />
              ) : (
                <div
                  className="flex items-center justify-center bg-gray-100 rounded"
                  style={{
                    width: logo.width || 110,
                    height: logo.height || 40,
                  }}
                >
                  <span className="text-sm font-medium text-gray-500">
                    Logo
                  </span>
                </div>
              )}
            </Link>
            <p className="mt-3 text-muted-foreground">{description}</p>
          </div>

          {/* Company Links */}
          {companyLinks && companyLinks.length > 0 && (
            <div>
              <h3 className="font-semibold text-foreground mb-4">Company</h3>
              <ul className="space-y-2">
                {companyLinks.map((link, index) => (
                  <li key={index}>
                    <Link
                      href={isPreview ? "#" : link.href}
                      className="text-muted-foreground hover:text-foreground transition-colors"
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
              <h3 className="font-semibold text-foreground mb-4">Support</h3>
              <ul className="space-y-2">
                {supportLinks.map((link, index) => (
                  <li key={index}>
                    <Link
                      href={isPreview ? "#" : link.href}
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Legal Links */}
          {legalLinks && legalLinks.length > 0 && (
            <div>
              <h3 className="font-semibold text-foreground mb-4">Legal</h3>
              <ul className="space-y-2">
                {legalLinks.map((link, index) => (
                  <li key={index}>
                    <Link
                      href={isPreview ? "#" : link.href}
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Social Links */}
        {socialLinks && socialLinks.length > 0 && (
          <div className="mt-8 pt-8 border-t border-border">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-4">
                <p className="text-muted-foreground text-sm">
                  © {new Date().getFullYear()} All rights reserved.
                </p>
                <span className="text-muted-foreground text-sm">•</span>
                <p className="text-muted-foreground text-sm font-medium">
                  Domestic Sales Only
                </p>
              </div>
              <div className="flex space-x-4">
                {socialLinks.map((social, index) => (
                  <Link
                    key={index}
                    href={isPreview ? "#" : social.href}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <span className="sr-only">{social.name}</span>
                    {/* You can replace this with actual icons */}
                    <span>{social.icon}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Simple copyright if no social links */}
        {(!socialLinks || socialLinks.length === 0) && (
          <div className="mt-8 pt-8 border-t border-border">
            <div className="flex items-center gap-4">
              <p className="text-muted-foreground text-sm">
                © {new Date().getFullYear()} All rights reserved.
              </p>
              <span className="text-muted-foreground text-sm">•</span>
              <p className="text-muted-foreground text-sm font-medium">
                Domestic Sales Only
              </p>
            </div>
          </div>
        )}
      </div>
    </footer>
  );
}
