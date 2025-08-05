"use client";

import { Button } from "@/components/ui/button";
import { ShoppingCart, User, Menu, X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useSecureCart } from "@/hooks/useSecureCart";
import SecureCartSidebar from "@/components/ui/secure-cart-sidebar";
import { useParams } from "next/navigation";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const SKINCARE_HEADER_EDITOR_CONFIG: EditorField[] = [
  // Brand
  { type: 'text', key: 'title', label: 'Brand Title', placeholder: 'Glow Beauty' },
  { type: 'text', key: 'logo.text', label: 'Logo Text', placeholder: 'Glow Beauty' },
  { type: 'image', key: 'logo.image', label: 'Logo Image' },
  
  // Navigation
  { type: 'navigation', key: 'navigation', label: 'Navigation Menu', addButtonText: '+ Add Menu Item' },
  
  // Feature toggles (these actually work)
  { type: 'checkbox', key: 'showCart', label: 'Show Cart Button', group: 'Features', defaultValue: true },
  { type: 'checkbox', key: 'showAccount', label: 'Show Account Button', group: 'Features', defaultValue: true },
  
  // Note: No color editors because this component uses hardcoded styles
];

interface SkincareHeaderProps {
  title?: string;
  logo?: {
    text?: string;
    image?: string | { alt: string; src: string };
  };
  navigation?: Array<{
    name: string;
    href: string;
  }>;
  showCart?: boolean;
  showAccount?: boolean;
  className?: string;
}

export default function SkincareHeader({
  title = "Glow Beauty",
  logo,
  navigation = [
    { name: "Home", href: "/" },
    { name: "Products", href: "/products" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
  ],
  showCart = true,
  showAccount = true,
  className = "",
}: SkincareHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const params = useParams();
  const subdomain = params?.subdomain as string;
  const { isCartOpen, cartCount, openCart, closeCart } = useSecureCart(
    undefined,
    subdomain
  );

  return (
    <header
      className={`bg-white/95 backdrop-blur-sm border-b border-green-100 sticky top-0 z-50 ${className}`}
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3">
            {logo?.image ? (
              <Image
                src={
                  typeof logo.image === "string" ? logo.image : logo.image.src
                }
                alt={
                  typeof logo.image === "string"
                    ? logo.text || title
                    : logo.image.alt || logo.text || title
                }
                width={160}
                height={40}
                className="h-10 w-auto"
                priority
              />
            ) : (
              <div className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center">
                  <div className="w-6 h-6 bg-gradient-to-br from-green-400 to-green-500 rounded-full"></div>
                </div>
                <span className="font-serif text-2xl font-medium text-gray-800 tracking-wide">
                  {logo?.text || title}
                </span>
              </div>
            )}
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-gray-600 hover:text-green-600 font-medium tracking-wide transition-colors duration-300 relative group"
              >
                {item.name}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-400 transition-all duration-300 group-hover:w-full rounded-full"></span>
              </Link>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {showAccount && (
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-2xl"
              >
                <User className="w-5 h-5" />
              </Button>
            )}
            {showCart && (
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-2xl relative"
                onClick={openCart}
              >
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 w-5 h-5 bg-green-400 text-white text-xs rounded-full flex items-center justify-center font-medium">
                    {cartCount}
                  </span>
                )}
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 text-gray-600 hover:text-green-600 rounded-2xl hover:bg-green-50 transition-colors"
          >
            {isMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-6 border-t border-green-100 bg-white/95 backdrop-blur-sm">
            <nav className="flex flex-col space-y-4">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="text-gray-600 hover:text-green-600 font-medium tracking-wide py-2 px-4 rounded-2xl hover:bg-green-50 transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
              <div className="flex items-center justify-center space-x-4 pt-4 border-t border-green-100">
                {showAccount && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-2xl"
                  >
                    <User className="w-5 h-5 mr-2" />
                    Account
                  </Button>
                )}
                {showCart && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-2xl"
                    onClick={openCart}
                  >
                    <ShoppingCart className="w-5 h-5 mr-2" />
                    Cart ({cartCount})
                  </Button>
                )}
              </div>
            </nav>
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
