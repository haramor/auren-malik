"use client";

import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import SecureCartSidebar from "@/components/ui/secure-cart-sidebar";
import { SearchComponent } from "@/components/ui/search";
import { useSecureCart } from "@/hooks/useSecureCart";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - includes properties this component actually supports and uses
export const ECOMMERCE_HEADER_EDITOR_CONFIG: EditorField[] = [
  // Logo
  { type: 'image', key: 'logo', label: 'Logo Image', showAltText: true },
  
  // Navigation
  { type: 'navigation', key: 'categories', label: 'Category Navigation', addButtonText: '+ Add Category' },
  { type: 'navigation', key: 'externalLinks', label: 'External Links', addButtonText: '+ Add Link' },
  
  // Features
  { type: 'checkbox', key: 'showSearch', label: 'Show Search', group: 'Features', defaultValue: true },
  { type: 'checkbox', key: 'showCart', label: 'Show Cart', group: 'Features', defaultValue: true },
  { type: 'checkbox', key: 'isSticky', label: 'Sticky Header', group: 'Features', defaultValue: true },
  
  // Note: This component uses system colors and standard styling - no color customization available
];

export interface HeaderProps {
  logo?: {
    src: string;
    alt: string;
    width?: number;
    height?: number;
  };
  categories?: Array<{
    name: string;
    slug: string;
    count?: number;
  }>;
  showSearch?: boolean;
  // showWishlist?: boolean;
  showCart?: boolean;
  externalLinks?: Array<{
    name: string;
    href: string;
    external?: boolean;
  }>;
  isSticky?: boolean;
  isPreview?: boolean;
  siteId?: string;
  siteSubdomain?: string;
  primaryColor?: string;
  secondaryColor?: string;
}

export default function Header({
  logo = {
    src: "/next.svg",
    alt: "Logo",
    width: 110,
    height: 40,
  },
  categories = [],
  showSearch = true,
  // showWishlist = true,
  showCart = true,
  externalLinks = [],
  isSticky = true,
  isPreview = false,
  siteId,
  siteSubdomain,
}: // primaryColor,
// secondaryColor,
HeaderProps) {
  // Get subdomain from current URL as fallback for cart functionality
  const urlSubdomain =
    typeof window !== "undefined"
      ? (() => {
          // Check if we're in development (ngrok) or production
          const hostname = window.location.hostname;
          const pathname = window.location.pathname;

          // If hostname contains ngrok or we're in development mode
          if (
            hostname.includes("ngrok") ||
            process.env.NODE_ENV === "development"
          ) {
            // Development: extract from path /sites/[subdomain]/...
            return pathname.split("/")[2];
          } else {
            // Production: extract from hostname [subdomain].auren.co
            return hostname.split(".")[0];
          }
        })()
      : undefined;

  // Use the secure cart hook for cart functionality
  // Use same pattern as checkout: undefined siteId, subdomain only
  const { isCartOpen, cartCount, openCart, closeCart } = useSecureCart(
    undefined,
    siteSubdomain || urlSubdomain
  );

  // Cart functions are provided by useSecureCart hook

  // Filter out categories with 0 count for display
  const displayCategories = categories.filter(
    (cat) => !cat.count || cat.count > 0
  );

  return (
    <header
      className={`bg-white border-b border-gray-200 ${
        isSticky ? "sticky top-0 z-50" : ""
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href={isPreview ? "#" : "/"}>
              {logo.src ? (
                <div
                  className="flex items-center justify-center"
                  style={{
                    width: logo.width || 110,
                    height: logo.height || 40,
                  }}
                >
                  <Image
                    src={logo.src}
                    alt={logo.alt}
                    width={logo.width || 110}
                    height={logo.height || 48}
                    style={{
                      maxHeight: "48px",
                      maxWidth: "160px",
                      objectFit: "contain",
                    }}
                  />
                </div>
              ) : (
                <div
                  className="flex items-center justify-center bg-gray-100 rounded"
                  style={{
                    width: logo.width || 110,
                    height: logo.height || 40,
                  }}
                >
                  <span className="text-sm font-medium text-gray-500">
                    Logo
                  </span>
                </div>
              )}
            </Link>
          </div>

          <nav className="hidden lg:flex items-center gap-6">
            {displayCategories.map((category, index) => (
              <Link
                key={index}
                href={isPreview ? "#" : `/categories/${category.slug}`}
                className="text-sm font-medium text-muted-foreground"
              >
                {category.name}
              </Link>
            ))}
            {externalLinks.map((link, index) => (
              <Link
                key={index}
                href={isPreview ? "#" : link.href}
                target={link.external && !isPreview ? "_blank" : undefined}
                className="text-sm font-medium text-muted-foreground flex items-center gap-1.5"
              >
                {link.name}{" "}
                {link.external && <ExternalLink className="size-3.5" />}
              </Link>
            ))}
          </nav>

          {showSearch && (
            <div className="hidden md:flex flex-1 max-w-md mx-8">
              <SearchComponent
                siteId={siteId}
                subdomain={siteSubdomain || urlSubdomain}
                placeholder="Search products..."
                showResults={true}
                maxResults={5}
              />
            </div>
          )}

          <div className="flex items-center gap-2 ml-auto">
            {/* {showWishlist && (
            <Button variant="ghost" size="icon">
              <Heart className="h-5 w-5" />
            </Button>
          )} */}
            {showCart && (
              <Button
                variant="ghost"
                size="icon"
                className="relative"
                onClick={openCart}
              >
                <ShoppingCart className="h-5 w-5" />
                {/* Cart badge */}
                {(isPreview || cartCount > 0) && (
                  <span className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs bg-primary text-primary-foreground rounded-full">
                    {isPreview ? 2 : cartCount}
                  </span>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Cart Sidebar */}
      <SecureCartSidebar
        isOpen={isCartOpen}
        onClose={closeCart}
        subdomain={siteSubdomain || urlSubdomain}
        siteId={undefined}
      />
    </header>
  );
}
