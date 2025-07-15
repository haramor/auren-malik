"use client";

import { useState, useEffect, useCallback } from "react";
import { builderAPI, Product } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, Package, X, Plus } from "lucide-react";
import Image from "next/image";

interface ProductSelectorProps {
  siteId: string;
  selectedProductIds: string[];
  onProductsChange: (productIds: string[]) => void;
  maxProducts?: number;
  label?: string;
}

// Add local type that extends Product to include _id
type ProductWithLegacyId = Product & {
  _id?: string;
};

export function ProductSelector({
  siteId,
  selectedProductIds,
  onProductsChange,
  maxProducts,
  label = "Select Products",
}: ProductSelectorProps) {
  const [allProducts, setAllProducts] = useState<ProductWithLegacyId[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showProductList, setShowProductList] = useState(false);

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      const products = await builderAPI.getProducts(siteId);
      setAllProducts(products);
    } catch (error) {
      console.error("Error loading products:", error);
      setAllProducts([]);
    } finally {
      setLoading(false);
    }
  }, [siteId]);

  useEffect(() => {
    loadProducts();
  }, [siteId, loadProducts]);

  const selectedProducts = allProducts.filter((product) =>
    selectedProductIds.includes(product._id || product.id)
  );

  const filteredProducts = allProducts.filter((product) => {
    const matchesSearch =
      product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category?.toLowerCase().includes(searchQuery.toLowerCase());
    const notSelected = !selectedProductIds.includes(product._id || product.id);
    return matchesSearch && notSelected;
  });

  const handleProductToggle = (productId: string, selected: boolean) => {
    if (selected) {
      // Add product
      if (maxProducts && selectedProductIds.length >= maxProducts) {
        alert(`Maximum ${maxProducts} products allowed`);
        return;
      }
      onProductsChange([...selectedProductIds, productId]);
    } else {
      // Remove product
      onProductsChange(selectedProductIds.filter((id) => id !== productId));
    }
  };

  const removeProduct = (productId: string) => {
    onProductsChange(selectedProductIds.filter((id) => id !== productId));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700">
          {label}{" "}
          {maxProducts && `(${selectedProductIds.length}/${maxProducts})`}
        </label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setShowProductList(!showProductList)}
        >
          <Plus className="w-4 h-4 mr-1" />
          Add Products
        </Button>
      </div>

      {/* Selected Products */}
      {selectedProducts.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-gray-500">Selected Products:</p>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {selectedProducts.map((product) => (
              <div
                key={product._id || product.id}
                className="flex items-center gap-3 p-2 bg-gray-50 rounded-md"
              >
                <div className="w-8 h-8 bg-gray-200 rounded overflow-hidden flex-shrink-0">
                  {product.images && product.images.length > 0 ? (
                    <Image
                      src={product.images[0].src || "/api/placeholder/32/32"}
                      alt={product.title}
                      width={32}
                      height={32}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-4 h-4 text-gray-400" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {product.title}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">
                    {product.category}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeProduct(product._id || product.id)}
                  className="p-1 h-6 w-6"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Product Selection Modal */}
      {showProductList && (
        <div className="border rounded-md p-4 space-y-4 bg-gray-50">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">Available Products</h4>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowProductList(false)}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {loading ? (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-600 mx-auto"></div>
              <p className="mt-2 text-sm text-gray-600">Loading products...</p>
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="max-h-60 overflow-y-auto space-y-2">
              {filteredProducts.map((product) => (
                <div
                  key={product._id || product.id}
                  className="flex items-center gap-3 p-2 bg-white rounded border hover:bg-gray-50"
                >
                  <Checkbox
                    checked={selectedProductIds.includes(
                      product._id || product.id
                    )}
                    onCheckedChange={(checked) =>
                      handleProductToggle(
                        product._id || product.id,
                        checked as boolean
                      )
                    }
                    disabled={
                      maxProducts
                        ? selectedProductIds.length >= maxProducts &&
                          !selectedProductIds.includes(
                            product._id || product.id
                          )
                        : false
                    }
                  />

                  <div className="w-10 h-10 bg-gray-200 rounded overflow-hidden flex-shrink-0">
                    {product.images && product.images.length > 0 ? (
                      <Image
                        src={product.images[0].src || "/api/placeholder/40/40"}
                        alt={product.title}
                        width={40}
                        height={40}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-5 h-5 text-gray-400" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {product.title}
                    </p>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {product.category}
                      </Badge>
                      <div className="text-sm text-gray-500">
                        ${((product.basePrice || 0) / 100).toFixed(2)}
                      </div>
                      {product.featured && (
                        <Badge variant="default" className="text-xs">
                          Featured
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <Package className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600">
                {searchQuery
                  ? "No products found matching your search"
                  : "No more products available"}
              </p>
              {!searchQuery && allProducts.length === 0 && (
                <p className="text-xs text-gray-500 mt-1">
                  Create some products first to use them in your sections
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
