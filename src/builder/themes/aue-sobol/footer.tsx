"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Instagram, Mail } from "lucide-react";
import Image from "next/image";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

import { AueSobolFooterProps } from "./types";

// Editor configuration
export const AUE_SOBOL_FOOTER_EDITOR_CONFIG: EditorField[] = [
  // Newsletter
  { type: 'text', key: 'newsletter.title', label: 'Newsletter Title', placeholder: 'SUBSCRIBE', group: 'Newsletter' },
  { type: 'text', key: 'newsletter.description', label: 'Newsletter Description', placeholder: 'Sign up with your email...', group: 'Newsletter' },
  { type: 'text', key: 'newsletter.placeholder', label: 'Email Placeholder', placeholder: 'Email Address', group: 'Newsletter' },
  { type: 'text', key: 'newsletter.buttonText', label: 'Button Text', placeholder: 'SIGN UP', group: 'Newsletter' },
  { type: 'checkbox', key: 'showNewsletter', label: 'Show Newsletter', group: 'Newsletter', defaultValue: true },
  
  // Brand
  { type: 'text', key: 'brandName', label: 'Brand Name', placeholder: 'AUE SOBOL' },
  { type: 'image', key: 'logo.image', label: 'Logo Image', showAltText: true },
  { type: 'color', key: 'brandColor', label: 'Brand Color', group: 'Colors', defaultValue: '#2563eb' },
  
  // Social Links
  { type: 'checkbox', key: 'showSocial', label: 'Show Social Links', group: 'Social', defaultValue: true },
  { type: 'text', key: 'social.instagram', label: 'Instagram URL', placeholder: 'https://instagram.com/...', group: 'Social' },
  { type: 'text', key: 'social.email', label: 'Contact Email', placeholder: 'contact@example.com', group: 'Social' },
  
];

export default function AueSobolFooter({
  newsletter = {
    title: "SUBSCRIBE",
    description: "Sign up with your email address to receive news and discounts on books and prints.",
    placeholder: "Email Address",
    buttonText: "SIGN UP"
  },
  showNewsletter = true,
  brandName = "AUE SOBOL",
  logo,
  brandColor = "#2563eb",
  showSocial = true,
  social = {
    instagram: "",
    email: ""
  },
  isPreview = false,
  className = "",
}: AueSobolFooterProps) {

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Newsletter signup logic would go here
  };

  return (
    <footer className={`w-full py-12 lg:py-16 px-4 lg:px-8 ${className}`}>
      <div className="max-w-full mx-auto flex justify-between item">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 lg:gap-60">
          <div>
            {/* Newsletter Section */}
            {showNewsletter && (
              <div className="max-w-md">
                <h3 className="text-xl font-bold text-black mb-4 tracking-tight">
                  {newsletter.title}
                </h3>
                <p className="text-sm text-gray-700 mb-6 leading-relaxed">
                  {newsletter.description}
                </p>
                <form onSubmit={handleNewsletterSubmit}>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Input
                      type="email"
                      placeholder={newsletter.placeholder}
                      className="flex-1 h-12 border-gray-300 bg-white text-gray-900 placeholder:text-gray-500 focus:border-blue-600 focus:ring-blue-600"
                    />
                    <Button 
                      type="submit"
                      className="h-12 shrink-0 px-8 font-medium"
                      style={{ 
                        backgroundColor: brandColor,
                        color: 'white'
                      }}
                    >
                      {newsletter.buttonText}
                    </Button>
                  </div>
                </form>
              </div>
            )}
          </div>
          
          <div className="">
            {/* Social Links */}
            {showSocial && (
              <div className="flex items-center justify-end gap-3">
                {social.instagram && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="p-2 hover:bg-gray-200 text-gray-600 hover:text-black"
                    onClick={() => isPreview && window.open(social.instagram, '_blank')}
                  >
                    <Instagram className="w-5 h-5" />
                  </Button>
                )}
                {social.email && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="p-2 hover:bg-gray-200 text-gray-600 hover:text-black"
                    onClick={() => isPreview && window.open(`mailto:${social.email}`, '_blank')}
                  >
                    <Mail className="w-5 h-5" />
                  </Button>
                )}
              </div>
            )}
            
            
            {/* Brand Section */}
            <div className="flex flex-col items-start mt-10 lg:items-end">
              {logo?.image ? (
                <Image
                  src={typeof logo.image === "string" ? logo.image : logo.image.src}
                  alt={typeof logo.image === "string" ? brandName : logo.image.alt || brandName}
                  width={200}
                  height={74}
                  className="h-12 lg:h-[74px] w-auto"
                />
              ) : (
                <h1 
                  className="text-4xl lg:text-[74px] font-black tracking-tight leading-none"
                  style={{ color: brandColor }}
                >
                  {brandName}
                </h1>
              )}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}