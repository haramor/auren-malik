"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Search, Menu, ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { builderAPI } from "@/lib/api";
import { useSecureCart } from "@/hooks/useSecureCart";
import SecureCartSidebar from "@/components/ui/secure-cart-sidebar";
import { useParams } from "next/navigation";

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
}: // primaryColor,
// secondaryColor,
HeaderProps) {
  const params = useParams();
  const subdomain = params?.subdomain as string;
  const { isCartOpen, cartCount, openCart, closeCart } = useSecureCart(
    siteId,
    subdomain
  );
  const [dynamicCategories, setDynamicCategories] = useState<
    Array<{
      name: string;
      slug: string;
      count?: number;
    }>
  >([]);

  // Fetch categories from API when not in preview mode
  const loadCategories = useCallback(async () => {
    try {
      if (!siteId) return;
      const apiCategories = await builderAPI.getProductCategories(siteId);
      setDynamicCategories(apiCategories);
    } catch (error) {
      console.error("Error loading categories:", error);
      // Fallback to default categories on error
      setDynamicCategories([]);
    }
  }, [siteId]);

  useEffect(() => {
    if (!isPreview && siteId) {
      loadCategories();
    }
  }, [isPreview, siteId, loadCategories]);

  const handleOpenCart = () => {
    if (isPreview) {
      // console.log("Cart clicked in preview mode");
      return;
    }
    openCart();
  };

  // Use dynamic categories if available, otherwise use default categories
  const displayCategories =
    !isPreview && dynamicCategories.length > 0 ? dynamicCategories : categories;

  return (
    <header
      className={`${
        isSticky ? "sticky top-0" : ""
      } z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/95`}
    >
      <div className="w-full max-w-[1500px] mx-auto px-8 md:px-16 lg:px-24 xl:px-32 flex h-18 items-center gap-9">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="h-5 w-5" />
          </Button>
          <Link href="/" className="pt-1.5">
            {logo.src && /^https?:\/\//.test(logo.src.trim()) ? (
              <div
                style={{
                  maxHeight: 48,
                  maxWidth: 160,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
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
                <span className="text-sm font-medium text-gray-500">Logo</span>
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
          <div className="hidden md:flex flex-1">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search products..."
                className="pl-10 pr-4"
                disabled={isPreview}
              />
            </div>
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
              onClick={handleOpenCart}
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

      {/* Cart Sidebar */}
      <SecureCartSidebar
        isOpen={isCartOpen}
        onClose={closeCart}
        subdomain={subdomain}
        siteId={siteId}
      />
    </header>
  );
}
