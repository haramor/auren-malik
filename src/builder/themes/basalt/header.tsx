"use client";
import { useState } from "react";
import { Search, Info, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";
import { useSecureCart } from "@/hooks/useSecureCart";
import SecureCartSidebar from "@/components/ui/secure-cart-sidebar";
import { useParams } from "next/navigation";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

import { BasaltHeaderProps } from "./types";

// Editor configuration - includes properties this component actually supports and uses
export const BASALT_HEADER_EDITOR_CONFIG: EditorField[] = [
  // Brand
  { type: 'text', key: 'title', label: 'Brand Title', placeholder: 'BASALT' },
  { type: 'image', key: 'logo.image', label: 'Logo Image', showAltText: true },
  
  // Navigation
  { type: 'navigation', key: 'navigation', label: 'Navigation Menu', addButtonText: '+ Add Menu Item' },
  
  // Features
  { type: 'checkbox', key: 'showCart', label: 'Show Cart Button', group: 'Features', defaultValue: true },
  { type: 'checkbox', key: 'showAccount', label: 'Show Account Button', group: 'Features', defaultValue: true },
  { type: 'checkbox', key: 'showSearch', label: 'Show Search', group: 'Features', defaultValue: true },
  
  // Note: Uses standard white background and system colors - no color customization available
];

export default function BasaltHeader({
  title = "BASALT",
  logo,
  navigation,
  showCart = true,
  showSearch = true,
  showAccount = true,
  isPreview = false,
  className = "",
}: BasaltHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const params = useParams();
  const subdomain = params?.subdomain as string;
  const { isCartOpen, cartCount, openCart, closeCart } = useSecureCart(
    undefined,
    subdomain
  );

  // Use default navigation if none provided or empty
  const navItems =
    navigation && navigation.length > 0
      ? navigation
      : [
          { name: "Home", href: "/" },
          { name: "Shop", href: "/products" },
          { name: "About", href: "/about" },
          { name: "Articles", href: "/articles" },
          { name: "Contact", href: "/contact" },
        ];

  return (
    <header
      className={`bg-white border-b border-border z-50 relative ${className}`}
    >
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
            >
              {menuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </Button>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-8">
            {navItems.map((item) =>
              isPreview ? (
                <Link key={item.name} href={item.href} className="nav-link">
                  {item.name}
                </Link>
              ) : (
                <span key={item.name} className="nav-link cursor-default">
                  {item.name}
                </span>
              )
            )}
          </nav>

          {/* Center Logo */}
          <div className="absolute left-1/2 transform -translate-x-1/2">
            {logo?.image ? (
              <Image
                src={
                  typeof logo.image === "string" ? logo.image : logo.image.src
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
              <h1 className="text-xl font-semibold tracking-wide">{title}</h1>
            )}
          </div>

          {/* Right Actions */}
          <div className="flex items-center space-x-2">
            {showAccount && (
              <Button
                variant="ghost"
                size="sm"
                className="hidden md:inline-block nav-link"
              >
                Account
              </Button>
            )}
            {showSearch && (
              <Button variant="ghost" size="icon">
                <Search className="h-4 w-4" />
              </Button>
            )}
            {showCart && (
              <Button
                variant="ghost"
                size="icon"
                onClick={openCart}
                className="relative"
              >
                <Info className="h-4 w-4" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-black text-white text-xs flex items-center justify-center rounded-full font-medium">
                    {cartCount}
                  </span>
                )}
              </Button>
            )}
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden mt-4 space-y-2">
            {navItems.map((item) =>
              isPreview ? (
                <Link
                  key={item.name}
                  href={item.href}
                  className="block text-sm text-gray-700 hover:text-black"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ) : (
                <span
                  key={item.name}
                  className="block text-sm text-gray-700 hover:text-black cursor-default"
                >
                  {item.name}
                </span>
              )
            )}
            {showAccount && (
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-left px-0"
              >
                Account
              </Button>
            )}
          </div>
        )}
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
