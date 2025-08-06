"use client";

import { Button } from "@/components/ui/button";
import { ShoppingCart, Menu, X, Instagram } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useSecureCart } from "@/hooks/useSecureCart";
import SecureCartSidebar from "@/components/ui/secure-cart-sidebar";
import { useParams } from "next/navigation";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const MINIMALIST_HEADER_EDITOR_CONFIG: EditorField[] = [
  // Brand
  { type: 'text', key: 'title', label: 'Brand Title', placeholder: 'Minimalist' },
  { type: 'image', key: 'logo.image', label: 'Logo Image' },
  
  // Navigation
  { type: 'navigation', key: 'navigation', label: 'Navigation Menu', addButtonText: '+ Add Menu Item' },
  
  // Feature toggles (these actually work)
  { type: 'checkbox', key: 'showCart', label: 'Show Cart Button', group: 'Features', defaultValue: true },
  { type: 'checkbox', key: 'showInstagram', label: 'Show Instagram Link', group: 'Social Media', defaultValue: true },
  { type: 'checkbox', key: 'showTwitter', label: 'Show Twitter Link', group: 'Social Media', defaultValue: true },
  
  // Social media handles
  { type: 'text', key: 'instagramHandle', label: 'Instagram Handle', group: 'Social Media', placeholder: 'yourbrand' },
  { type: 'text', key: 'twitterHandle', label: 'Twitter Handle', group: 'Social Media', placeholder: 'yourbrand' },
  
  // Note: No color editors because this component uses hardcoded gray/white styles
];

interface MinimalistHeaderProps {
  title?: string;
  logo?: {
    image?: string | { alt: string; src: string };
  };
  navigation?: Array<{
    name: string;
    href: string;
  }>;
  showCart?: boolean;
  showSocial?: boolean;
  showInstagram?: boolean;
  showTwitter?: boolean;
  instagramHandle?: string;
  twitterHandle?: string;
  isPreview?: boolean;
  className?: string;
}

export default function MinimalistHeader({
  title = "Minimalist",
  logo,
  navigation,
  showCart = true,
  // showSocial = true,
  showInstagram = true,
  showTwitter = true,
  instagramHandle = "",
  twitterHandle = "",
  isPreview = false,
  className = "",
}: MinimalistHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Use default navigation if none provided or empty
  const navItems =
    navigation && navigation.length > 0
      ? navigation
      : [
          { name: "Shop", href: "/products" },
          { name: "Lookbook", href: "/lookbook" },
          { name: "About", href: "/about" },
          { name: "Contact", href: "/contact" },
        ];
  const params = useParams();
  const subdomain = params?.subdomain as string;
  const { isCartOpen, cartCount, openCart, closeCart } = useSecureCart(
    undefined,
    subdomain
  );

  return (
    <header className={`bg-white sticky top-0 z-50 ${className}`}>
      <div className="pt-12 pb-6">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="flex items-center justify-between h-16 lg:grid lg:grid-cols-3">
            {/* Left Navigation - Desktop */}
            <nav className="hidden lg:flex items-center space-x-8">
              {navItems.map((item) =>
                isPreview ? (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`text-gray-700 hover:text-gray-900 font-normal text-sm transition-colors duration-200 tracking-wide ${
                      item.name.toLowerCase() === "shop"
                        ? "border-b-2 border-gray-900 font-medium"
                        : ""
                    }`}
                  >
                    {item.name}
                  </Link>
                ) : (
                  <span
                    key={item.name}
                    className={`text-gray-700 hover:text-gray-900 font-normal text-sm transition-colors duration-200 tracking-wide cursor-default ${
                      item.name.toLowerCase() === "shop"
                        ? "border-b-2 border-gray-900 font-medium"
                        : ""
                    }`}
                  >
                    {item.name}
                  </span>
                )
              )}
            </nav>

            {/* Center Logo */}
            {isPreview ? (
              <Link href="/" className="flex items-center justify-center">
                {logo?.image ? (
                  <Image
                    src={
                      typeof logo.image === "string"
                        ? logo.image
                        : logo.image.src
                    }
                    alt={
                      typeof logo.image === "string"
                        ? title
                        : logo.image.alt || title
                    }
                    width={120}
                    height={32}
                    className="h-8 w-auto"
                    priority
                  />
                ) : (
                  <span className="text-xl font-bold tracking-[0.2em] text-gray-900">
                    {title}
                  </span>
                )}
              </Link>
            ) : (
              <div className="flex items-center justify-center">
                {logo?.image ? (
                  <Image
                    src={
                      typeof logo.image === "string"
                        ? logo.image
                        : logo.image.src
                    }
                    alt={
                      typeof logo.image === "string"
                        ? title
                        : logo.image.alt || title
                    }
                    width={120}
                    height={32}
                    className="h-8 w-auto"
                    priority
                  />
                ) : (
                  <span className="text-xl font-bold tracking-[0.2em] text-gray-900">
                    {title}
                  </span>
                )}
              </div>
            )}

            {/* Right Actions - Desktop */}
            <div className="hidden lg:flex items-center justify-end space-x-4">
              {showInstagram && (
                <>
                  {isPreview ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-gray-600 hover:text-gray-900 hover:bg-gray-50 p-2"
                      asChild
                    >
                      <Link
                        href={
                          instagramHandle
                            ? `https://instagram.com/${instagramHandle}`
                            : "https://instagram.com"
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Instagram className="w-4 h-4" />
                      </Link>
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-gray-600 hover:text-gray-900 hover:bg-gray-50 p-2 cursor-default"
                    >
                      <Instagram className="w-4 h-4" />
                    </Button>
                  )}
                </>
              )}
              {showTwitter && (
                <>
                  {isPreview ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-gray-600 hover:text-gray-900 hover:bg-gray-50 p-2"
                      asChild
                    >
                      <Link
                        href={
                          twitterHandle
                            ? `https://twitter.com/${twitterHandle}`
                            : "https://twitter.com"
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <svg
                          className="w-4 h-4 fill-current"
                          viewBox="0 0 24 24"
                        >
                          <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                        </svg>
                      </Link>
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-gray-600 hover:text-gray-900 hover:bg-gray-50 p-2 cursor-default"
                    >
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                      </svg>
                    </Button>
                  )}
                </>
              )}
              {showCart && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-gray-600 hover:text-gray-900 hover:bg-gray-50 p-2 relative"
                  onClick={openCart}
                >
                  <ShoppingCart className="w-4 h-4" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-gray-900 text-white text-xs flex items-center justify-center rounded-full font-medium">
                      {cartCount}
                    </span>
                  )}
                </Button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2 text-gray-600 hover:text-gray-900 transition-colors ml-auto"
            >
              {isMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="lg:hidden py-4 border-t border-gray-100">
              <nav className="flex flex-col space-y-3">
                {navItems.map((item) =>
                  isPreview ? (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`text-gray-700 hover:text-gray-900 font-normal text-sm py-2 transition-colors tracking-wide ${
                        item.name.toLowerCase() === "shop"
                          ? "border-b-2 border-gray-900 font-medium"
                          : ""
                      }`}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {item.name}
                    </Link>
                  ) : (
                    <span
                      key={item.name}
                      className={`text-gray-700 hover:text-gray-900 font-normal text-sm py-2 transition-colors tracking-wide cursor-default ${
                        item.name.toLowerCase() === "shop"
                          ? "border-b-2 border-gray-900 font-medium"
                          : ""
                      }`}
                    >
                      {item.name}
                    </span>
                  )
                )}
                <div className="flex items-center justify-center space-x-4 pt-4 border-t border-gray-100">
                  {showInstagram && (
                    <>
                      {isPreview ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                          asChild
                        >
                          <Link
                            href={
                              instagramHandle
                                ? `https://instagram.com/${instagramHandle}`
                                : "https://instagram.com"
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Instagram className="w-4 h-4 mr-2" />
                            Instagram
                          </Link>
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-gray-600 hover:text-gray-900 hover:bg-gray-50 cursor-default"
                        >
                          <Instagram className="w-4 h-4 mr-2" />
                          Instagram
                        </Button>
                      )}
                    </>
                  )}
                  {showTwitter && (
                    <>
                      {isPreview ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                          asChild
                        >
                          <Link
                            href={
                              twitterHandle
                                ? `https://twitter.com/${twitterHandle}`
                                : "https://twitter.com"
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <svg
                              className="w-4 h-4 mr-2 fill-current"
                              viewBox="0 0 24 24"
                            >
                              <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                            </svg>
                            Twitter
                          </Link>
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-gray-600 hover:text-gray-900 hover:bg-gray-50 cursor-default"
                        >
                          <svg
                            className="w-4 h-4 mr-2 fill-current"
                            viewBox="0 0 24 24"
                          >
                            <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.60a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                          </svg>
                          Twitter
                        </Button>
                      )}
                    </>
                  )}
                  {showCart && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                      onClick={openCart}
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Cart ({cartCount})
                    </Button>
                  )}
                </div>
              </nav>
            </div>
          )}
        </div>
      </div>

      {/* Cart Sidebar */}
      <SecureCartSidebar
        isOpen={isCartOpen}
        onClose={closeCart}
        subdomain={subdomain}
      />
    </header>
  );
}
