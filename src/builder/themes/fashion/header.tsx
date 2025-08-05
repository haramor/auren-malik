"use client";

import { Button } from "@/components/ui/button";
import { ShoppingCart, User, Menu, X, Search, Heart } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useSecureCart } from "@/hooks/useSecureCart";
import SecureCartSidebar from "@/components/ui/secure-cart-sidebar";
import { useParams } from "next/navigation";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const FASHION_HEADER_EDITOR_CONFIG: EditorField[] = [
  // Brand
  { type: 'text', key: 'title', label: 'Brand Title', placeholder: 'LUXE' },
  { type: 'text', key: 'logo.text', label: 'Logo Text', placeholder: 'LUXE' },
  { type: 'image', key: 'logo.image', label: 'Logo Image' },
  
  // Navigation
  { type: 'navigation', key: 'navigation', label: 'Navigation Menu', addButtonText: '+ Add Menu Item' },
  
  // Feature toggles (these actually work)
  { type: 'checkbox', key: 'showSearch', label: 'Show Search', group: 'Features', defaultValue: true },
  { type: 'checkbox', key: 'showAccount', label: 'Show Account Button', group: 'Features', defaultValue: true },
  { type: 'checkbox', key: 'showCart', label: 'Show Cart Button', group: 'Features', defaultValue: true },
  
  // Note: No color editors because this component uses hardcoded styles
];

interface FashionHeaderProps {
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
  showSearch?: boolean;
  className?: string;
}

export default function FashionHeader({
  title = "LUXE",
  logo,
  navigation = [
    { name: "New", href: "/new" },
    { name: "Women", href: "/women" },
    { name: "Men", href: "/men" },
    { name: "Sale", href: "/sale" },
  ],
  showCart = true,
  showAccount = true,
  showSearch = true,
  className = "",
}: FashionHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const params = useParams();
  const subdomain = params?.subdomain as string;
  const { isCartOpen, cartCount, openCart, closeCart } = useSecureCart(
    undefined,
    subdomain
  );

  return (
    <header className={`bg-black text-white sticky top-0 z-50 ${className}`}>
      <div className="max-w-8xl mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center">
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
                width={120}
                height={32}
                className="h-8 w-auto"
                priority
              />
            ) : (
              <span className="text-2xl font-bold tracking-[0.3em] text-white">
                {logo?.text || title}
              </span>
            )}
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-12">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-white hover:text-pink-400 font-medium tracking-wider text-sm uppercase transition-colors duration-300 relative group"
              >
                {item.name}
                <span className="absolute bottom-0 left-0 w-0 h-px bg-pink-400 transition-all duration-300 group-hover:w-full"></span>
              </Link>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center space-x-4">
            {showSearch && (
              <Button
                variant="ghost"
                size="sm"
                className="text-white hover:text-pink-400 hover:bg-white/10 p-2"
              >
                <Search className="w-5 h-5" />
              </Button>
            )}
            {showAccount && (
              <Button
                variant="ghost"
                size="sm"
                className="text-white hover:text-pink-400 hover:bg-white/10 p-2"
              >
                <User className="w-5 h-5" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:text-pink-400 hover:bg-white/10 p-2"
            >
              <Heart className="w-5 h-5" />
            </Button>
            {showCart && (
              <Button
                variant="ghost"
                size="sm"
                className="text-white hover:text-pink-400 hover:bg-white/10 p-2 relative"
                onClick={openCart}
              >
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-pink-500 text-white text-xs flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="lg:hidden p-2 text-white hover:text-pink-400 transition-colors"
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
          <div className="lg:hidden py-6 border-t border-gray-800">
            <nav className="flex flex-col space-y-4">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="text-white hover:text-pink-400 font-medium tracking-wider text-sm uppercase py-2 transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
              <div className="flex items-center justify-center space-x-6 pt-6 border-t border-gray-800">
                {showSearch && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-white hover:text-pink-400 hover:bg-white/10"
                  >
                    <Search className="w-5 h-5 mr-2" />
                    Search
                  </Button>
                )}
                {showAccount && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-white hover:text-pink-400 hover:bg-white/10"
                  >
                    <User className="w-5 h-5 mr-2" />
                    Account
                  </Button>
                )}
                {showCart && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-white hover:text-pink-400 hover:bg-white/10"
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
