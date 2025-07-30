"use client";

import { useState } from "react";
import BasaltSidebar from "./components/sidebar";
import BasaltProductGrid from "./components/product-grid";
import { BasaltProductsProps } from "./types";
import { useProducts, SimplifiedProduct } from "@/hooks/useProducts";
import type { Product } from "@/lib/api";

// Union type for products that can come from different sources
type DisplayProduct = Product | SimplifiedProduct;

// Helper function to get product ID consistently
const getProductId = (product: DisplayProduct): string => {
  if ("id" in product && product.id) {
    return product.id;
  }
  return "";
};

// Helper function to get product price consistently
const getProductPrice = (product: DisplayProduct): number => {
  if ("priceInCents" in product && product.priceInCents) {
    return product.priceInCents / 100;
  }
  if ("basePrice" in product && product.basePrice) {
    return product.basePrice / 100;
  }
  return 0;
};

// Helper function to get product name consistently
const getProductName = (product: DisplayProduct): string => {
  if ("name" in product && product.name) {
    return product.name;
  }
  if ("title" in product && product.title) {
    return product.title;
  }
  return "";
};

// Helper function to get product image consistently
const getProductImage = (product: DisplayProduct): string => {
  if ("images" in product && product.images && product.images.length > 0) {
    return product.images[0].src;
  }
  if (
    "image" in product &&
    typeof product.image === "string" &&
    product.image
  ) {
    return product.image;
  }
  return "/api/placeholder/300/400";
};

export default function BasaltProducts({
  products: passedProducts = [],
  categories = [
    { id: "all", label: "All" },
    { id: "face", label: "Face" },
    { id: "body", label: "Body" },
  ],
  sidebar = {},
  gridCols = 3,
  isPreview = false,
  className = "",
  siteId,
  selectedProducts = [],
  maxProducts = 6,
}: BasaltProductsProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const { products: rawFetchedProducts } = useProducts(
    siteId,
    selectedProducts,
    isPreview
  );

  // Use fetched products directly since they're already SimplifiedProduct format
  const fetchedProducts: DisplayProduct[] = rawFetchedProducts || [];

  // Use passed products in preview mode, fetched products otherwise
  const products = isPreview ? passedProducts || [] : fetchedProducts;

  // Filter products based on selection and max products
  const displayProducts = products.slice(0, maxProducts);

  return (
    <div className={`min-h-screen bg-white ${className}`}>
      <main className="container mx-auto px-6 py-12">
        <div className="flex gap-12">
          <BasaltSidebar
            categories={sidebar.categories || categories}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            title={sidebar.title}
          />

          <div className="flex-1">
            <BasaltProductGrid
              products={displayProducts}
              selectedCategory={selectedCategory}
              gridCols={gridCols}
              isPreview={isPreview}
              getProductId={getProductId}
              getProductPrice={getProductPrice}
              getProductName={getProductName}
              getProductImage={getProductImage}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
