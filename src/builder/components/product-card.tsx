"use client";

import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import Link from "next/link";
import { formatPriceRange } from "@/lib/utils";

export interface ProductCardProps {
  product: {
    id?: string;
    _id?: string; // Alternative ID field from Sanity
    name?: string;
    title?: string; // Sanity uses 'title' instead of 'name'
    description?: string | null;
    priceInCents?: number | null;
    basePrice?: number; // Now consistently in cents
    sku?: string | null;
    images?: any[];
    category?: string | null;
    hasVariants?: boolean;
    slug?: { current: string } | string; // Product slug for URL
    variants?: Array<{
      id?: string;
      _key?: string; // Sanity uses _key
      option?: string;
      name?: string; // Alternative name field
      priceInCents?: number | null;
      price?: number; // Now consistently in cents
    }>;
  };
  showCategory?: boolean;
  currentCategorySlug?: string;
  className?: string;
  siteSubdomain?: string; // Site subdomain for linking
}

export default function ProductCard({
  product,
  showCategory = true,
  currentCategorySlug,
  className = "",
  siteSubdomain,
}: ProductCardProps) {
  const productId = product.id || product._id;
  const productSlug =
    typeof product.slug === "string" ? product.slug : product.slug?.current;
  const productName = product.name || product.title || "Untitled Product";

  // Determine the correct link based on whether we have a subdomain
  const productLink = siteSubdomain
    ? `/products/${productSlug || productId}`
    : `/products/${productId}`;

  const hasSecondImage = product.images && product.images.length > 1;

  return (
    <Link key={productId} href={productLink} className={className}>
      <Card className="p-0 group bg-white shadow-md hover:shadow-lg transition-all duration-300 border border-gray-200 cursor-pointer hover:opacity-80">
        <CardContent className="p-0">
          <div className="relative overflow-hidden rounded-t-lg">
            <div className="aspect-square bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center group-hover:scale-[101%] transition-transform duration-300">
              {product.images && product.images.length > 0 ? (
                <>
                  {/* First image - always visible */}
                  <Image
                    src={
                      (product.images[0] as any)?.src ||
                      "/api/placeholder/400/400"
                    }
                    alt={(product.images[0] as any)?.altText || productName}
                    width={400}
                    height={400}
                    className={`w-full h-full object-cover transition-opacity duration-300 ${
                      hasSecondImage ? "group-hover:opacity-0" : ""
                    }`}
                  />
                  {/* Second image - only visible on hover if it exists */}
                  {hasSecondImage && (
                    <Image
                      src={
                        (product.images[1] as any)?.src ||
                        "/api/placeholder/400/400"
                      }
                      alt={(product.images[1] as any)?.altText || productName}
                      width={400}
                      height={400}
                      className="w-full h-full object-cover absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    />
                  )}
                </>
              ) : (
                <span className="text-4xl text-slate-400">📦</span>
              )}
            </div>
            {/* {showWishlistButton && (
              <Button
                size="icon"
                variant="outline"
                className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Heart className="h-4 w-4" />
              </Button>
            )} */}
          </div>

          <div className="p-4">
            <h3 className="font-semibold text-lg tracking-tight group-hover:text-primary transition-colors">
              {productName}
            </h3>
            <div className="flex items-center gap-2">
              <p className="text-lg truncate">{formatPriceRange(product)}</p>
            </div>
            {showCategory &&
              product.category &&
              currentCategorySlug !== "all" && (
                <p className="text-sm text-muted-foreground capitalize">
                  {product.category}
                </p>
              )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
