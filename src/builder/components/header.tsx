"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Search, Menu, Heart, ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { builderAPI } from "@/lib/api";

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
  categories = [
    { name: "Apparel", slug: "apparel", count: 24 },
    { name: "Accessories", slug: "accessories", count: 18 },
  ],
  showSearch = true,
  // showWishlist = true,
  showCart = true,
  externalLinks = [
    { name: "What's Cluely?", href: "https://cluely.com/", external: true },
  ],
  isSticky = true,
  isPreview = false,
  siteId,
}: // primaryColor,
// secondaryColor,
HeaderProps) {
  // const [cartOpen, setCartOpen] = useState(false);
  const [dynamicCategories, setDynamicCategories] = useState<
    Array<{
      name: string;
      slug: string;
      count?: number;
    }>
  >([]);

  useEffect(() => {
    if (!isPreview && siteId) {
      loadCategories();
    }
  }, [isPreview, siteId]);

  const loadCategories = async () => {
    try {
      if (!siteId) return;
      const apiCategories = await builderAPI.getProductCategories(siteId);
      setDynamicCategories(apiCategories);
    } catch (error) {
      console.error("Error loading categories:", error);
      // Fallback to default categories on error
      setDynamicCategories([]);
    }
  };

  const handleOpenCart = () => {
    if (isPreview) {
      console.log("Cart clicked in preview mode");
      return;
    }
    // setCartOpen(true);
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
            {logo.src && logo.src.trim() ? (
              <Image
                src={logo.src}
                alt={logo.alt}
                width={logo.width || 110}
                height={logo.height || 110}
              />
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
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {category.name}
            </Link>
          ))}
          {externalLinks.map((link, index) => (
            <Link
              key={index}
              href={isPreview ? "#" : link.href}
              target={link.external && !isPreview ? "_blank" : undefined}
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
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

        <div className="flex items-center gap-2">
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
              {/* Mock cart badge for preview */}
              {isPreview && (
                <span className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs bg-primary text-primary-foreground rounded-full">
                  2
                </span>
              )}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
