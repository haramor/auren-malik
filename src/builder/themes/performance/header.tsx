"use client";

import { PerformanceHeaderSection } from "@/types/builder";
import { useSecureCart } from "@/hooks/useSecureCart";
import SecureCartSidebar from "@/components/ui/secure-cart-sidebar";
import { useParams } from "next/navigation";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - only includes properties this component actually supports and uses
export const PERFORMANCE_HEADER_EDITOR_CONFIG: EditorField[] = [
  // Logo/Brand
  { type: 'text', key: 'logo.text', label: 'Brand Name', placeholder: 'yourbrand' },
  
  // Navigation
  { type: 'navigation', key: 'navigation', label: 'Navigation Menu', addButtonText: '+ Add Menu Item' },
  
  // Feature toggles (these actually work)
  { type: 'checkbox', key: 'showSearch', label: 'Show Search', group: 'Features', defaultValue: true },
  { type: 'checkbox', key: 'showAccount', label: 'Show Account Button', group: 'Features', defaultValue: true },
  { type: 'checkbox', key: 'showCart', label: 'Show Cart Button', group: 'Features', defaultValue: true },
  
  // Color customization (these actually work because we updated the component to use them)
  { type: 'color', key: 'backgroundColor', label: 'Background Color', group: 'Colors' },
  { type: 'color', key: 'textColor', label: 'Text Color', group: 'Colors' },
  { type: 'color', key: 'logoColor', label: 'Logo Color', group: 'Colors' },
  { type: 'color', key: 'navigationColor', label: 'Navigation Color', group: 'Colors' },
  { type: 'color', key: 'navigationHoverColor', label: 'Navigation Hover Color', group: 'Colors' },
  { type: 'color', key: 'searchIconColor', label: 'Search Icon Color', group: 'Colors' },
  { type: 'color', key: 'cartIconColor', label: 'Cart Icon Color', group: 'Colors' },
  { type: 'color', key: 'accountIconColor', label: 'Account Icon Color', group: 'Colors' },
  { type: 'color', key: 'borderColor', label: 'Border Color', group: 'Colors' },
];

export default function PerformanceHeader({
  title = "yourbrand",
  logo = { text: "yourbrand" },
  navigation = [
    { name: "WOMEN", href: "/women" },
    { name: "MEN", href: "/men" },
    { name: "ACCESSORIES", href: "/accessories" },
    { name: "SALE", href: "/sale" },
  ],
  showCart = true,
  showAccount = true,
  showSearch = true,
  backgroundColor = "#000000",
  textColor = "#ffffff",
  logoColor,
  navigationColor,
  navigationHoverColor = "#d1d5db",
  searchIconColor,
  cartIconColor,
  accountIconColor,
  borderColor,
}: PerformanceHeaderSection) {
  const params = useParams();
  const subdomain = params?.subdomain as string;
  const { isCartOpen, cartCount, openCart, closeCart } = useSecureCart(
    undefined,
    subdomain
  );

  return (
    <>
      <header 
        className="py-4 px-6 flex items-center justify-between shadow-lg sticky top-0 z-40"
        style={{ 
          backgroundColor, 
          color: textColor,
          borderBottomColor: borderColor 
        }}
      >
        {/* Logo */}
        <div 
          className="text-2xl font-bold tracking-wider uppercase"
          style={{ color: logoColor || textColor }}
        >
          {logo?.text || title}
        </div>

        {/* Navigation */}
        <nav className="hidden md:flex gap-8 text-sm font-medium uppercase tracking-wide">
          {(navigation && navigation.length > 0 ? navigation : [
            { name: "WOMEN", href: "/women" },
            { name: "MEN", href: "/men" },
            { name: "ACCESSORIES", href: "/accessories" },
            { name: "SALE", href: "/sale" },
          ]).map((link, i) => (
            <a
              key={i}
              href={link.href}
              className="transition-colors duration-200 relative group"
              style={{ 
                color: navigationColor || textColor,
              }}
              onMouseEnter={(e) => {
                if (navigationHoverColor) {
                  const target = e.target as HTMLElement;
                  target.style.color = navigationHoverColor;
                }
              }}
              onMouseLeave={(e) => {
                const target = e.target as HTMLElement;
                target.style.color = navigationColor || textColor;
              }}
            >
              {link.name}
              <span 
                className="absolute bottom-0 left-0 w-0 h-0.5 transition-all duration-200 group-hover:w-full"
                style={{ backgroundColor: navigationHoverColor || textColor }}
              ></span>
            </a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex gap-4 items-center">
          {showSearch && (
            <button 
              className="p-2 rounded transition-colors"
              style={{ color: searchIconColor || textColor }}
              onMouseEnter={(e) => {
                const target = e.target as HTMLElement;
                target.style.backgroundColor = 'rgba(255,255,255,0.1)';
              }}
              onMouseLeave={(e) => {
                const target = e.target as HTMLElement;
                target.style.backgroundColor = 'transparent';
              }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          )}
          {showAccount && (
            <button 
              className="p-2 rounded transition-colors"
              style={{ color: accountIconColor || textColor }}
              onMouseEnter={(e) => {
                const target = e.target as HTMLElement;
                target.style.backgroundColor = 'rgba(255,255,255,0.1)';
              }}
              onMouseLeave={(e) => {
                const target = e.target as HTMLElement;
                target.style.backgroundColor = 'transparent';
              }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </button>
          )}
          {showCart && (
            <button 
              className="p-2 rounded transition-colors relative"
              style={{ color: cartIconColor || textColor }}
              onClick={openCart}
              onMouseEnter={(e) => {
                const target = e.target as HTMLElement;
                target.style.backgroundColor = 'rgba(255,255,255,0.1)';
              }}
              onMouseLeave={(e) => {
                const target = e.target as HTMLElement;
                target.style.backgroundColor = 'transparent';
              }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 2.5M7 13l2.5 2.5m6 3.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
              </svg>
              {cartCount > 0 && (
                <span 
                  className="absolute -top-1 -right-1 w-4 h-4 text-xs rounded-full flex items-center justify-center font-bold"
                  style={{ 
                    backgroundColor: textColor, 
                    color: backgroundColor 
                  }}
                >
                  {cartCount}
                </span>
              )}
            </button>
          )}
        </div>

        {/* Mobile menu button */}
        <button 
          className="md:hidden p-2 rounded"
          style={{ color: textColor }}
          onMouseEnter={(e) => {
            const target = e.target as HTMLElement;
            target.style.backgroundColor = 'rgba(255,255,255,0.1)';
          }}
          onMouseLeave={(e) => {
            const target = e.target as HTMLElement;
            target.style.backgroundColor = 'transparent';
          }}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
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