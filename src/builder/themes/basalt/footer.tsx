"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import Image from "next/image";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";
import { BasaltFooterProps } from "./types";

// Editor configuration - includes properties this component actually supports and uses
export const BASALT_FOOTER_EDITOR_CONFIG: EditorField[] = [
  // Brand
  { type: 'text', key: 'logo.text', label: 'Brand Text', placeholder: '@BASALT' },
  { type: 'image', key: 'logo.image', label: 'Logo Image', showAltText: true },
  
  // Newsletter
  { type: 'checkbox', key: 'showNewsletter', label: 'Show Newsletter Signup', group: 'Newsletter', defaultValue: true },
  { type: 'text', key: 'newsletter.title', label: 'Newsletter Title', placeholder: 'Subscribe to our newsletter', group: 'Newsletter' },
  { type: 'text', key: 'newsletter.placeholder', label: 'Email Placeholder', placeholder: 'Your email', group: 'Newsletter' },
  { type: 'text', key: 'newsletter.buttonText', label: 'Button Text', placeholder: 'Join', group: 'Newsletter' },
  
  // Links
  { type: 'checkbox', key: 'showNavigation', label: 'Show Navigation Links', group: 'Links', defaultValue: true },
  { type: 'navigation', key: 'navigation', label: 'Navigation Links', addButtonText: '+ Add Navigation Link', group: 'Links' },
  { type: 'checkbox', key: 'showSupport', label: 'Show Support Links', group: 'Links', defaultValue: true },
  { type: 'navigation', key: 'support', label: 'Support Links', addButtonText: '+ Add Support Link', group: 'Links' },
  
  // Footer info
  { type: 'text', key: 'location', label: 'Location/Time', placeholder: 'LOS ANGELES / 11:58:14' },
  { type: 'text', key: 'copyright', label: 'Copyright Text', placeholder: 'BY FLIGHT SUPPLY ©2023 BASALT LLC' },
  
  // Note: Uses standard styling - no color customization available
];

export default function BasaltFooter({
  logo,
  // description = "Clean design meets modern functionality.",
  newsletter = {
    title: "Subscribe to our newsletter",
    placeholder: "Your email",
    buttonText: "Join",
  },
  navigation = [],
  support = [],
  location = "LOS ANGELES / 11:58:14",
  copyright = "BY FLIGHT SUPPLY ©2023 BASALT LLC",
  showNewsletter = true,
  showNavigation = true,
  showSupport = true,
  isPreview = false,
  className = "",
}: BasaltFooterProps) {
  const hasNavigation = navigation.length > 0;
  const hasSupport = support.length > 0;

  return (
    <footer className={`bg-white border-t border-border mt-24 ${className}`}>
      <div className="container mx-auto px-6 py-16">
        <div className="max-w-4xl mx-auto">
          {/* Newsletter Section */}
          {showNewsletter && (
            <div className="text-center mb-16">
              <h3 className="text-sm font-medium tracking-wider uppercase text-foreground mb-4">
                {newsletter.title}
              </h3>
              <div className="max-w-md mx-auto flex gap-2">
                <Input
                  type="email"
                  placeholder={newsletter.placeholder}
                  className="flex-1 border-neutral-300 bg-white"
                />
                <Button
                  variant="default"
                  className="bg-black text-white hover:bg-neutral-800 px-8"
                >
                  {newsletter.buttonText}
                </Button>
              </div>
            </div>
          )}

          {/* Footer Links */}
          <div className="flex justify-between items-start">
            <div className="space-y-8">
              <div className="text-xl font-semibold tracking-wide">
                {logo?.image ? (
                  <Image
                    src={
                      typeof logo.image === "string"
                        ? logo.image
                        : logo.image.src
                    }
                    alt={
                      typeof logo.image === "string"
                        ? logo.text || "Logo"
                        : logo.image.alt || logo.text || "Logo"
                    }
                    width={120}
                    height={32}
                    className="h-8 w-auto"
                  />
                ) : (
                  logo?.text || "@BASALT"
                )}
              </div>
              <div className="text-xs text-muted-foreground">
                <div>{location}</div>
                <div className="mt-2">{copyright}</div>
              </div>
            </div>

            <div className="flex space-x-16">
              {/* Navigation Links */}
              {showNavigation && hasNavigation && (
                <div className="space-y-3">
                  <h4 className="text-xs font-medium tracking-wider uppercase text-muted-foreground">
                    Navigate
                  </h4>
                  <div className="space-y-2 text-sm">
                    {navigation.map((link) =>
                      isPreview ? (
                        <div key={link.name}>
                          <Link
                            href={link.href}
                            className="hover:text-foreground transition-colors"
                          >
                            {link.name}
                          </Link>
                        </div>
                      ) : (
                        <div
                          key={link.name}
                          className="hover:text-foreground transition-colors cursor-default"
                        >
                          {link.name}
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* Support Links */}
              {showSupport && hasSupport && (
                <div className="space-y-3">
                  <h4 className="text-xs font-medium tracking-wider uppercase text-muted-foreground">
                    Support
                  </h4>
                  <div className="space-y-2 text-sm">
                    {support.map((link) =>
                      isPreview ? (
                        <div key={link.name}>
                          <Link
                            href={link.href}
                            className="hover:text-foreground transition-colors"
                          >
                            {link.name}
                          </Link>
                        </div>
                      ) : (
                        <div
                          key={link.name}
                          className="hover:text-foreground transition-colors cursor-default"
                        >
                          {link.name}
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="text-right">
              <Button variant="outline" className="text-xs px-6">
                Buy Template
              </Button>
              <div className="text-xs text-muted-foreground mt-2">
                Made in Framer
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
