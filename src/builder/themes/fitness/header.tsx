"use client";

import { FitnessHeaderSection } from "@/types/builder";
import { useSecureCart } from "@/hooks/useSecureCart";
import SecureCartSidebar from "@/components/ui/secure-cart-sidebar";
import { useParams } from "next/navigation";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const FITNESS_HEADER_EDITOR_CONFIG: EditorField[] = [
  // Brand
  { type: 'text', key: 'title', label: 'Brand Title', placeholder: 'FITLIFE' },
  { type: 'text', key: 'logo.text', label: 'Logo Text', placeholder: 'FITLIFE' },
  
  // Navigation
  { type: 'navigation', key: 'navigation', label: 'Navigation Menu', addButtonText: '+ Add Menu Item' },
  
  // Visibility toggles
  { type: 'checkbox', key: 'showCart', label: 'Show Cart', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showAccount', label: 'Show Account', group: 'Visibility', defaultValue: true },
  { type: 'checkbox', key: 'showSearch', label: 'Show Search', group: 'Visibility', defaultValue: true },
];

export default function FitnessHeader({
  title = "FITLIFE",
  logo = { text: "FITLIFE" },
  navigation = [
    { name: "Shop", href: "/products" },
    { name: "Programs", href: "/programs" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
  ],
  showCart = true,
  showAccount = true,
  showSearch = true,
}: FitnessHeaderSection) {
  const params = useParams();
  const subdomain = params?.subdomain as string;
  const { isCartOpen, cartCount, openCart, closeCart } = useSecureCart(
    undefined,
    subdomain
  );

  return (
    <>
      <header className="bg-gradient-to-r from-green-500 via-blue-500 to-green-400 text-white py-6 px-8 flex items-center justify-between shadow-lg">
        <div className="text-2xl font-extrabold tracking-widest uppercase">
          {logo?.text || title}
        </div>
        <nav className="flex gap-8 text-lg font-semibold uppercase">
          {navigation.map((link, i) => (
            <a
              key={i}
              href={link.href}
              className="hover:text-orange-400 transition-colors duration-200"
            >
              {link.name}
            </a>
          ))}
        </nav>
        <div className="flex gap-4 items-center">
          {showSearch && (
            <svg className="w-6 h-6 cursor-pointer" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m21 21-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          )}
          {showAccount && (
            <svg className="w-6 h-6 cursor-pointer" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          )}
          {showCart && (
            <div className="relative cursor-pointer" onClick={openCart}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l-1 12H6L5 9z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 w-5 h-5 bg-orange-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </div>
          )}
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
