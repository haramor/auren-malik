"use client";

import { useState } from "react";
import Link from "next/link";
import { User, ShoppingCart } from "lucide-react";
import { DrinksHeaderSection } from "@/types/builder";
import { useSecureCart } from "@/hooks/useSecureCart";
import { SearchComponent } from "@/components/ui/search";
import SecureCartSidebar from "@/components/ui/secure-cart-sidebar";
import { useParams } from "next/navigation";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const DRINKS_HEADER_EDITOR_CONFIG: EditorField[] = [
  // Brand
  { type: 'text', key: 'title', label: 'Brand Title', placeholder: 'COMPANY' },
  { type: 'text', key: 'logo.text', label: 'Logo Text', placeholder: 'COMPANY' },
  
  // Navigation
  { type: 'navigation', key: 'navigation', label: 'Navigation Menu', addButtonText: '+ Add Menu Item' },
  
  // Feature toggles (these actually work)
  { type: 'checkbox', key: 'showCart', label: 'Show Cart Button', group: 'Features', defaultValue: true },
  { type: 'checkbox', key: 'showAccount', label: 'Show Account Button', group: 'Features', defaultValue: true },
  { type: 'checkbox', key: 'showSearch', label: 'Show Search', group: 'Features', defaultValue: true },
  
  // Note: Colors are hardcoded (blue-900 background, yellow-400 accents) - no color customization available
];

export default function DrinksHeader({
  title = "COMPANY",
  logo = { text: "COMPANY" },
  navigation,
  showCart = true,
  showAccount = true,
  showSearch = true,
  isPreview = false,
}: DrinksHeaderSection & { isPreview?: boolean }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const params = useParams();
  const subdomain = params?.subdomain as string;
  const { isCartOpen, cartCount, openCart, closeCart } = useSecureCart(
    undefined,
    subdomain
  );

  // Convert navigation items to the format expected by the component
  const navItems =
    navigation?.map((item) => ({
      name: item.name,
      href: item.href,
    })) || [];

  return (
    <header className="bg-blue-900 text-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link
              href={isPreview ? "#" : "/"}
              className="text-2xl font-bold text-yellow-400"
            >
              {logo.text || title}
            </Link>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navItems.map((item, index) =>
              isPreview ? (
                <Link
                  key={index}
                  href={item.href}
                  className="text-white hover:text-yellow-300 transition-colors duration-200 font-medium tracking-wide text-sm uppercase"
                >
                  {item.name}
                </Link>
              ) : (
                <span
                  key={index}
                  className="text-white hover:text-yellow-300 transition-colors duration-200 font-medium tracking-wide text-sm uppercase cursor-default"
                >
                  {item.name}
                </span>
              )
            )}
          </nav>

          {/* Action Items */}
          <div className="flex items-center space-x-4">
            {showSearch && (
              <div className="relative">
                <SearchComponent
                  subdomain={subdomain}
                  placeholder="Search drinks..."
                  showResults={true}
                  maxResults={5}
                  className="w-64"
                />
              </div>
            )}

            {showAccount && (
              <button
                className="p-2 hover:bg-white/10 rounded-full transition-colors duration-200"
                onClick={() => {
                  if (!isPreview) {
                    window.location.href = "/account";
                  }
                }}
              >
                <User className="h-5 w-5" />
              </button>
            )}

            {showCart && (
              <button
                className="relative p-2 hover:bg-white/10 rounded-full transition-colors duration-200"
                onClick={() => {
                  if (!isPreview) {
                    openCart();
                  }
                }}
              >
                <ShoppingCart className="h-5 w-5" />
                {(isPreview || cartCount > 0) && (
                  <span className="absolute -top-1 -right-1 bg-yellow-400 text-blue-900 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {isPreview ? 2 : cartCount}
                  </span>
                )}
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 hover:bg-white/10 rounded-full transition-colors duration-200"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <div className="w-6 h-6 flex flex-col justify-center items-center">
              <div
                className={`w-5 h-0.5 bg-white mb-1 transition-transform duration-200 ${
                  isMenuOpen ? "rotate-45 translate-y-1.5" : ""
                }`}
              ></div>
              <div
                className={`w-5 h-0.5 bg-white mb-1 transition-opacity duration-200 ${
                  isMenuOpen ? "opacity-0" : ""
                }`}
              ></div>
              <div
                className={`w-5 h-0.5 bg-white transition-transform duration-200 ${
                  isMenuOpen ? "-rotate-45 -translate-y-1.5" : ""
                }`}
              ></div>
            </div>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="absolute top-full left-0 right-0 bg-blue-900 border-t border-white/10 md:hidden">
          <nav className="flex flex-col p-4 space-y-4">
            {navItems.map((item, index) =>
              isPreview ? (
                <Link
                  key={index}
                  href={item.href}
                  className="text-white hover:text-yellow-300 transition-colors duration-200 font-medium tracking-wide text-sm uppercase"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ) : (
                <span
                  key={index}
                  className="text-white hover:text-yellow-300 transition-colors duration-200 font-medium tracking-wide text-sm uppercase cursor-default"
                >
                  {item.name}
                </span>
              )
            )}
          </nav>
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
