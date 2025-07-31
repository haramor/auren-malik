"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, Eye, Package, Plus, Star } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { formatPriceRange } from "@/lib/utils";
import { Site, Product } from "@/lib/api";

interface ProductGridProps {
  products: Product[];
  sites: Site[];
  loading: boolean;
  searchQuery: string;
  selectedSite: string;
  selectedCategory: string;
  onDeleteProduct: (productId: string, productName: string) => void;
  onToggleFeatured: (productId: string, currentFeatured: boolean) => void;
  onCreateProduct: () => void;
}

export default function ProductGrid({
  products,
  sites,
  loading,
  searchQuery,
  selectedSite,
  selectedCategory,
  onDeleteProduct,
  onToggleFeatured,
  onCreateProduct,
}: ProductGridProps) {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p>Loading products...</p>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <Package className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">
          No products found
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          {searchQuery || selectedSite !== "all" || selectedCategory !== "all"
            ? "Try adjusting your filters or search query."
            : "Create your first product to get started."}
        </p>
        {sites.length > 0 && (
          <div className="mt-6">
            <Button onClick={onCreateProduct}>
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Product
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => {
        const site = sites.find((s) => s.id === product.siteId);
        return (
          <div
            key={product.id}
            className="bg-white rounded-lg shadow-sm border overflow-hidden transition-shadow duration-300 hover:shadow-lg flex flex-col"
          >
            <div className="relative">
              {product.images && product.images.length > 0 ? (
                <Image
                  src={product.images[0].src}
                  alt={product.title}
                  width={400}
                  height={300}
                  className="w-full h-48 object-cover"
                />
              ) : (
                <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                  <Package className="w-12 h-12 text-gray-400" />
                </div>
              )}
              {product.featured && (
                <button
                  onClick={() => onToggleFeatured(product.id, product.featured)}
                  className="absolute top-2 right-2 bg-yellow-400 text-white p-1 rounded-full hover:bg-yellow-500 transition-colors"
                  title="Featured Product"
                >
                  <Star className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="p-4 flex-grow flex flex-col">
              <div className="mb-2">
                <Link
                  href={`/dashboard/sites/${product.siteId}`}
                  className="text-xs text-blue-600 hover:underline"
                >
                  {site?.title}
                </Link>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 truncate">
                {product.title}
              </h3>
              {product.shortDescription && (
                <p className="text-sm text-gray-500 mt-1 h-10 overflow-hidden">
                  {product.shortDescription}
                </p>
              )}
              <div className="mt-2 flex flex-wrap gap-1">
                <Badge variant="outline">{product.category}</Badge>
                {product.sku && (
                  <Badge variant="secondary" className="text-xs">
                    {product.sku}
                  </Badge>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200 flex-grow flex flex-col justify-end">
                <div className="flex justify-between items-center">
                  <p className="text-lg font-bold text-gray-900">
                    {formatPriceRange(product)}
                  </p>
                  <Badge
                    variant={product.available ? "secondary" : "destructive"}
                  >
                    {product.available ? "Available" : "Unavailable"}
                  </Badge>
                </div>

                <div className="mt-4 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      asChild
                      className="flex-1"
                    >
                      <Link
                        href={`/sites/${site?.subdomain}/products/${product.slug}`}
                        target="_blank"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View
                      </Link>
                    </Button>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" asChild>
                      <Link
                        href={`/dashboard/sites/${product.siteId}/products`}
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDeleteProduct(product.id, product.title)}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
