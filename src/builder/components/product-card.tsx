"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { formatPriceRange } from "@/lib/utils";

export interface ProductCardProps {
  product: {
    id: string;
    name: string;
    description?: string | null;
    priceInCents?: number | null;
    sku?: string | null;
    images?: any[];
    category?: string | null;
    hasVariants?: boolean;
    variants?: Array<{
      id: string;
      option: string;
      priceInCents?: number | null;
    }>;
  };
  showWishlistButton?: boolean;
  showCategory?: boolean;
  linkPath?: string;
  onWishlistClick?: (productId: string) => void;
  className?: string;
}

export default function ProductCard({
  product,
  showWishlistButton = true,
  showCategory = true,
  linkPath,
  onWishlistClick,
  className = "",
}: ProductCardProps) {
  const productLink = linkPath || `/products/${product.id}`;

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onWishlistClick) {
      onWishlistClick(product.id);
    }
  };

  return (
    <Link href={productLink} className={className}>
      <Card className="p-0 group shadow-none transition-all duration-300 border-0 cursor-pointer hover:opacity-80">
        <CardContent className="p-0">
          <div className="relative overflow-hidden rounded-t-lg">
            <div className="aspect-square bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center group-hover:scale-[101%] transition-transform duration-300">
              {product.images && product.images.length > 0 ? (
                <Image
                  src={
                    (product.images[0] as any)?.src ||
                    "/api/placeholder/400/400"
                  }
                  alt={
                    (product.images[0] as any)?.altText || product.name
                  }
                  width={400}
                  height={400}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-4xl text-slate-400">📦</span>
              )}
            </div>
            {showWishlistButton && (
              <Button
                size="icon"
                variant="outline"
                className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={handleWishlistClick}
              >
                <Heart className="h-4 w-4" />
              </Button>
            )}
          </div>

          <div className="p-4">
            <h3 className="font-semibold text-lg tracking-tight group-hover:text-primary transition-colors">
              {product.name}
            </h3>
            <div className="flex items-center gap-2">
              <p className="text-lg truncate">
                {formatPriceRange(product)}
              </p>
            </div>
            {showCategory && product.category && (
              <p className="text-sm text-muted-foreground capitalize">
                {product.category}
              </p>
            )}
            {product.description && (
              <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                {product.description}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
} 