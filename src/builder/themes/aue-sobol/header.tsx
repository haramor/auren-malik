"use client";
import { useState } from "react";
import { ShoppingCart, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";
import { useSecureCart } from "@/hooks/useSecureCart";
import SecureCartSidebar from "@/components/ui/secure-cart-sidebar";
import { useParams } from "next/navigation";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

import { AueSobolHeaderProps } from "./types";

// Editor configuration
export const AUE_SOBOL_HEADER_EDITOR_CONFIG: EditorField[] = [
  // Brand
  { type: 'text', key: 'title', label: 'Brand Title', placeholder: 'AUE SOBOL' },
  { type: 'image', key: 'logo.image', label: 'Logo Image', showAltText: true },
  
  // Navigation
  { type: 'navigation', key: 'navigation', label: 'Navigation Menu', addButtonText: '+ Add Menu Item' },
  
  // Features
  { type: 'checkbox', key: 'showCart', label: 'Show Cart Button', group: 'Features', defaultValue: true },
  
  // Colors
  { type: 'color', key: 'titleColor', label: 'Title Color', group: 'Colors', defaultValue: '#000000' },
];

export default function AueSobolHeader({
  title = "AUE SOBOL",
  logo,
  navigation,
  showCart = true,
  titleColor = "#000000",
  isPreview = false,
  className = "",
}: AueSobolHeaderProps) {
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
          { name: "SHOP", href: "/" },
          { name: "SERVICES", href: "/services" },
          { name: "GALLERY", href: "/gallery" },
          { name: "CONTACT", href: "/contact" },
        ];

  return (
    <header className={`w-full px-4 lg:px-8 py-4 lg:py-8 relative ${className}`}>
      {/* Cart top-right */}
      {showCart && (
        <div className="absolute right-4 top-4 lg:right-8 lg:top-8">
          <Button 
            variant="ghost" 
            size="sm" 
            className="p-2"
            onClick={openCart}
          >
            <ShoppingCart className="w-5 h-5" />
            <span className="ml-2 text-sm font-bold">{cartCount}</span>
          </Button>
        </div>
      )}

      {/* Mobile menu button */}
      <div className="md:hidden absolute left-4 top-4 lg:left-8 lg:top-8">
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

      {/* Centered title */}
      <div className="flex justify-center items-center">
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
            width={200}
            height={68}
            className="h-12 lg:h-[68px] w-auto"
            priority
          />
        ) : (
          <h1 
            className="text-[32px] leading-tight font-black tracking-tight lg:text-[68px] lg:leading-[75px] text-center"
            style={{ color: titleColor }}
          >
            {title}
          </h1>
        )}
      </div>

      {/* Navigation - responsive, centered under logo */}
      <nav className={`flex justify-center items-center space-x-6 lg:space-x-10 mt-4 ${menuOpen ? 'block' : 'hidden md:flex'}`}>
        {navItems.map((item) =>
          isPreview ? (
            <Link 
              key={item.name} 
              href={item.href} 
              className="text-sm font-bold text-foreground hover:text-primary transition-colors tracking-wide"
            >
              {item.name}
            </Link>
          ) : (
            <span 
              key={item.name} 
              className="text-sm font-bold text-foreground hover:text-primary transition-colors tracking-wide cursor-default"
            >
              {item.name}
            </span>
          )
        )}
      </nav>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden mt-4 space-y-2 text-center">
          {navItems.map((item) =>
            isPreview ? (
              <Link
                key={item.name}
                href={item.href}
                className="block text-sm font-bold text-foreground hover:text-primary transition-colors tracking-wide"
                onClick={() => setMenuOpen(false)}
              >
                {item.name}
              </Link>
            ) : (
              <span
                key={item.name}
                className="block text-sm font-bold text-foreground hover:text-primary transition-colors tracking-wide cursor-default"
              >
                {item.name}
              </span>
            )
          )}
        </div>
      )}

      {/* Cart Sidebar */}
      <SecureCartSidebar
        isOpen={isCartOpen}
        onClose={closeCart}
        subdomain={subdomain}
      />
    </header>
  );
}