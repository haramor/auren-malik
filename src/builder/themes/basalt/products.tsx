"use client";

import { useState } from "react";
import BasaltSidebar from "./components/sidebar";
import BasaltProductGrid from "./components/product-grid";
import { BasaltProductsProps, Product } from "./types";

export default function BasaltProducts({
  products = [],
  categories = [
    { id: "all", label: "All" },
    { id: "face", label: "Face" },
    { id: "body", label: "Body" },
  ],
  sidebar = {},
  gridCols = 3,
  isPreview = false,
  className = "",
}: BasaltProductsProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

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
              products={products}
              selectedCategory={selectedCategory}
              gridCols={gridCols}
              isPreview={isPreview}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
