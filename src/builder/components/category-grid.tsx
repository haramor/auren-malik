"use client";

import { Button } from "@/components/ui/button";
// import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
// import Image from "next/image";
import Link from "next/link";
// import { formatPriceRange } from "@/lib/utils";
import ProductCard from "./product-card";

export interface CategoryGridProps {
  category: {
    name: string;
    slug: string;
    description?: string;
  };
  products: Array<{
    id: string;
    name: string;
    description?: string | null;
    priceInCents?: number | null;
    sku?: string | null;
    images?: Array<{ src: string; alt?: string; caption?: string }>;
    category?: string | null;
    hasVariants?: boolean;
    variants?: Array<{
      id: string;
      option: string;
      priceInCents?: number | null;
    }>;
  }>;
  availableCategories?: Array<{
    name: string;
    slug: string;
    count?: number;
  }>;
  showBreadcrumb?: boolean;
  showCategoryNavigation?: boolean;
  gridCols?: 1 | 2 | 3 | 4 | 5 | 6;
  currentCategorySlug?: string;
  className?: string;
}

export default function CategoryGrid({
  category,
  products = [],
  availableCategories = [],
  showBreadcrumb = true,
  showCategoryNavigation = true,
  gridCols = 4,
  currentCategorySlug,
  className = "",
}: CategoryGridProps) {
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
    <div className={`py-16 ${className}`}>
      <div className="w-full max-w-[1500px] mx-auto px-8 md:px-16 lg:px-24 xl:px-32">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight mb-2">
            {category?.name || "Category"}
          </h1>
          <p className="text-muted-foreground">
            {products.length} {products.length === 1 ? "product" : "products"}{" "}
            found
          </p>
          {category?.description && (
            <p className="text-muted-foreground mt-2">{category.description}</p>
          )}
        </div>

        {/* Category navigation breadcrumb */}
        {showBreadcrumb && (
          <div className="mb-6">
            <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
              <Link href="/" className="hover:text-foreground">
                Home
              </Link>
              <span>/</span>
              <span className="font-medium text-foreground">
                {category?.name || "Category"}
              </span>
            </nav>
          </div>
        )}

        {/* Products grid */}
        <div className={`grid ${getGridColsClass()} gap-6`}>
          {products.length > 0 ? (
            products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                currentCategorySlug={currentCategorySlug}
              />
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <h3 className="text-xl font-semibold mb-2">No products found</h3>
              <p className="text-muted-foreground mb-4">
                We couldn't find any products in the{" "}
                {(category?.name || "this").toLowerCase()} category.
              </p>
              <Link href="/">
                <Button variant="outline">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Home
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Available categories section */}
        {showCategoryNavigation && availableCategories.length > 0 && (
          <div className="mt-16">
            <h3 className="text-xl font-semibold mb-4">
              Browse other categories
            </h3>
            <div className="flex flex-wrap gap-2">
              <Link href="/categories/all">
                <Button
                  variant={
                    currentCategorySlug === "all" ? "default" : "outline"
                  }
                  size="sm"
                >
                  All products
                </Button>
              </Link>
              {availableCategories.map((cat) => (
                <Link key={cat.slug} href={`/categories/${cat.slug}`}>
                  <Button
                    variant={
                      currentCategorySlug === cat.slug ? "default" : "outline"
                    }
                    size="sm"
                    className="capitalize"
                  >
                    {cat.name}
                    {cat.count && ` (${cat.count})`}
                  </Button>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
