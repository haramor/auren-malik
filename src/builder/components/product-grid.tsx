"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { formatPriceRange } from "@/lib/utils";

export interface ProductGridProps {
  title?: string;
  description?: string;
  products: Array<{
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
  }>;
  showTitle?: boolean;
  showDescription?: boolean;
  showViewAllButton?: boolean;
  viewAllLink?: string;
  viewAllText?: string;
  gridCols?: 1 | 2 | 3 | 4 | 5 | 6;
  showCategory?: boolean;
  showWishlistButton?: boolean;
  emptyStateMessage?: string;
  maxProducts?: number;
  className?: string;
}

export default function ProductGrid({
  title = "Products",
  description,
  products = [],
  showTitle = true,
  showDescription = true,
  showViewAllButton = true,
  viewAllLink = "/categories/all",
  viewAllText = "View all",
  gridCols = 4,
  showCategory = true,
  showWishlistButton = true,
  emptyStateMessage = "No products available yet.",
  maxProducts,
  className = "",
}: ProductGridProps) {
  const displayProducts = maxProducts 
    ? products.slice(0, maxProducts) 
    : products;

  const getGridColsClass = () => {
    const colsMap = {
      1: "grid-cols-1",
      2: "grid-cols-1 sm:grid-cols-2",
      3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
      4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
      5: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5",
      6: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6",
    };
    return colsMap[gridCols];
  };

  return (
    <section className={`py-16 ${className}`}>
      <div className="w-full max-w-[1500px] mx-auto px-8 md:px-16 lg:px-24 xl:px-32">
        {(showTitle || showViewAllButton) && (
          <div className="flex justify-between items-center mb-8">
            <div>
              {showTitle && (
                <h2 className="text-3xl font-semibold tracking-tight">
                  {title}
                </h2>
              )}
              {showDescription && description && (
                <p className="text-muted-foreground mt-2">{description}</p>
              )}
            </div>
            {showViewAllButton && (
              <Button variant="outline" size="lg" asChild>
                <Link href={viewAllLink}>
                  {viewAllText} <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            )}
          </div>
        )}

        <div className={`grid ${getGridColsClass()} gap-6`}>
          {displayProducts.length > 0 ? (
            displayProducts.map((product) => (
              <Link key={product.id} href={`/products/${product.id}`}>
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
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-lg text-muted-foreground">
                {emptyStateMessage}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
} 