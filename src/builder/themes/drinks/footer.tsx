import React from 'react';
import { DrinksFooterSection } from '@/types/builder';
import { Instagram, Twitter, Facebook, Youtube } from 'lucide-react';
import Image from 'next/image';

export default function DrinksFooter({
  logo = { text: "COMPANY" },
  description = "Premium vodka soda crafted for those who live life at full speed. Zero sugar, maximum flavor.",
  socialLinks = [
    { name: "Instagram", href: "#", icon: "instagram" },
    { name: "Twitter", href: "#", icon: "twitter" },
    { name: "Facebook", href: "#", icon: "facebook" },
    { name: "YouTube", href: "#", icon: "youtube" }
  ],
  legalLinks = [
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms of Service", href: "/terms" },
    { name: "Cookie Policy", href: "/cookies" }
  ],
  copyright = "© 2024 Company. All rights reserved. Drink responsibly.",
  showLogoText = true,
  showDescription = true,
  showSocialLinks = true,
  showLegalLinks = true,
  showCopyright = true,
}: DrinksFooterSection) {
  const getSocialIcon = (iconName: string) => {
    switch (iconName.toLowerCase()) {
      case 'instagram':
        return <Instagram className="h-5 w-5" />;
      case 'twitter':
        return <Twitter className="h-5 w-5" />;
      case 'facebook':
        return <Facebook className="h-5 w-5" />;
      case 'youtube':
        return <Youtube className="h-5 w-5" />;
      default:
        return <div className="h-5 w-5 bg-current rounded" />;
    }
  };

  return (
    <footer className="bg-blue-900 text-white relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-yellow-400/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-pink-400/10 rounded-full blur-3xl"></div>
      
      <div className="container mx-auto px-6 py-16 relative z-10">
        <div className="grid md:grid-cols-1 gap-8 mb-12">
          {/* Brand Section */}
          <div className="space-y-6 text-center md:text-left">
            <div className="flex items-center space-x-4">
              {logo.image ? (
                <Image 
                  src={logo.image} 
                  alt="Logo" 
                  width={120}
                  height={48}
                  className="h-12 w-auto"
                />
              ) : (
                showLogoText && (
                  <h3 className="text-3xl font-black tracking-wider">
                    {logo.text}
                  </h3>
                )
              )}
            </div>
            
            {showDescription && description && (
              <p className="text-blue-200 text-lg leading-relaxed max-w-md">
                {description}
              </p>
            )}

            {/* Social Links */}
            {showSocialLinks && socialLinks && socialLinks.length > 0 && (
              <div className="flex space-x-4">
                {socialLinks.map((social, index) => (
                  <a
                    key={index}
                    href={social.href}
                    className="bg-white/10 hover:bg-yellow-400 hover:text-blue-900 p-3 rounded-full transition-all duration-300 transform hover:scale-110"
                    aria-label={social.name}
                  >
                    {getSocialIcon(social.icon)}
                  </a>
                ))}
              </div>
            )}
          </div>

        </div>


        {/* Bottom Bar */}
        {(showCopyright || (showLegalLinks && legalLinks && legalLinks.length > 0)) && (
          <div className="border-t border-white/20 pt-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            {showCopyright && (
              <p className="text-blue-200 text-sm">
                {copyright}
              </p>
            )}
            
            {/* Legal Links */}
            {showLegalLinks && legalLinks && legalLinks.length > 0 && (
              <div className="flex flex-wrap gap-6">
                {legalLinks.map((link, index) => (
                  <a
                    key={index}
                    href={link.href}
                    className="text-blue-200 hover:text-white text-sm transition-colors duration-200"
                  >
                    {link.name}
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </footer>
  );
}