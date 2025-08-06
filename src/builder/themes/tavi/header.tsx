"use client";

import { TaviHeaderSection } from "@/types/builder";
import { useSecureCart } from "@/hooks/useSecureCart";
import SecureCartSidebar from "@/components/ui/secure-cart-sidebar";
import { useParams } from "next/navigation";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const TAVI_HEADER_EDITOR_CONFIG: EditorField[] = [
  // Logo/Brand
  { type: 'text', key: 'logo.text', label: 'Brand Name', placeholder: 'Lazy Rani' },
  
  // Navigation
  { type: 'navigation', key: 'navigation', label: 'Navigation Menu', addButtonText: '+ Add Menu Item' },
  
  // Feature toggles (these actually work)
  { type: 'checkbox', key: 'showSearch', label: 'Show Search', group: 'Features', defaultValue: true },
  { type: 'checkbox', key: 'showAccount', label: 'Show Account Button', group: 'Features', defaultValue: true },
  { type: 'checkbox', key: 'showCart', label: 'Show Cart Button', group: 'Features', defaultValue: true },
  
  // Note: No color customization included as this component uses hardcoded Tailwind classes (bg-slate-800, text-white, etc.)
];

export default function TaviHeader({
  title = "Lazy Rani",
  logo = { text: "Lazy Rani" },
  navigation = [
    // { name: "New In", href: "/new" },
    // { name: "Dresses", href: "/dresses" },
    // { name: "Tops", href: "/tops" },
    // { name: "Bottoms", href: "/bottoms" },
  ],
  showCart = true,
  showAccount = true,
  showSearch = true,
}: TaviHeaderSection) {
  const params = useParams();
  const subdomain = params?.subdomain as string;
  const { isCartOpen, cartCount, openCart, closeCart } = useSecureCart(
    undefined,
    subdomain
  );

  return (
    <>
      <header className="bg-slate-800 border-b border-slate-700 py-4 px-6 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="text-2xl font-light tracking-wide text-white">
              {logo?.text || title}
            </div>

            {/* Navigation */}
            <nav className="hidden md:flex gap-8 text-sm font-light uppercase tracking-widest">
              {navigation.map((link, i) => (
                <a
                  key={i}
                  href={link.href}
                  className="text-gray-200 hover:text-white transition-colors duration-300 relative group"
                >
                  {link.name}
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-white transition-all duration-300 group-hover:w-full"></span>
                </a>
              ))}
            </nav>

            {/* Right Actions */}
            <div className="flex gap-4 items-center">
              {showSearch && (
                <button className="p-2 text-gray-200 hover:text-white transition-colors duration-300">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </button>
              )}
              {showAccount && (
                <button className="p-2 text-gray-200 hover:text-white transition-colors duration-300">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </button>
              )}
              {showCart && (
                <button
                  className="p-2 text-gray-200 hover:text-white transition-colors duration-300 relative"
                  onClick={openCart}
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
                    />
                  </svg>
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-slate-700 text-white text-xs rounded-full flex items-center justify-center font-light">
                      {cartCount}
                    </span>
                  )}
                </button>
              )}
            </div>

            {/* Mobile menu button */}
            <button className="md:hidden p-2 text-gray-200 hover:text-white transition-colors duration-300">
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Cart Sidebar */}
      <SecureCartSidebar
        isOpen={isCartOpen}
        onClose={closeCart}
        subdomain={subdomain}
      />
    </>
  );
}
