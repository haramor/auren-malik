"use client";

import React from "react";
import Image from "next/image";
import { ShoppingBag, Eye, Trash2, DollarSign, Tag } from "lucide-react";

// Database Product types (matching the Prisma schema)
interface DatabaseProduct {
  id: string;
  siteId: string;
  title: string;
  slug: string;
  shortDescription?: string;
  description?: string;
  basePrice: number; // in cents
  images: Array<{
    src: string;
    alt?: string;
    caption?: string;
  }>;
  category: string;
  sku?: string;
  available: boolean;
  inventory?: {
    trackQuantity: boolean;
    quantity?: number;
    lowStockAlert?: number;
  };
  hasVariants: boolean;
  variantDimensions?: Array<{
    name: string;
    options: string[];
  }>;
  variants?: Array<{
    id?: string;
    name: string;
    dimensions?: Record<string, string>;
    price?: number; // in cents
    sku?: string;
    available?: boolean;
    images?: Array<{
      src: string;
      alt?: string;
    }>;
    inventory?: {
      quantity: number;
    };
  }>;
  specifications?: Array<{
    name: string;
    value: string;
  }>;
  featured: boolean;
  tags?: string[];
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
  updatedAt: string;
  site?: {
    subdomain: string;
    title: string;
  };
}

type ProductsTabProps = {
  products: DatabaseProduct[];
  selectedSite: string | null;
  selectedProduct: DatabaseProduct | null;
  loading: boolean;
  onRefresh: () => void;
  onProductSelect: (product: DatabaseProduct) => void;
  onProductDetailsClose: () => void;
  onDeleteProduct?: (productId: string) => void;
};

export default function ProductsTab({
  products,
  selectedSite,
  selectedProduct,
  loading,
  onRefresh,
  onProductSelect,
  onProductDetailsClose,
  onDeleteProduct,
}: ProductsTabProps) {
  const toProxiedUrl = (url: string | null) => {
    if (!url) return null;
    if (url.startsWith("/")) return url;
    try {
      const u = new URL(url);
      // Always proxy remote images to avoid upstream timeouts
      return `/api/proxy-image?url=${encodeURIComponent(u.toString())}`;
    } catch {
      return url;
    }
  };
  const formatPrice = (priceInCents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(priceInCents / 100);
  };

  const getVariantCount = (product: DatabaseProduct) => {
    if (!product.hasVariants || !product.variants) return 0;
    return product.variants.length;
  };

  const getMainImage = (product: DatabaseProduct) => {
    if (product.images && product.images.length > 0) {
      return product.images[0].src;
    }
    return null;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">Your Products</h2>
        <div className="flex gap-2">
          {selectedSite && (
            <button
              onClick={onRefresh}
              disabled={loading}
              className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          )}
        </div>
      </div>

      {!selectedSite ? (
        <div className="text-center py-12 text-gray-500">
          <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>Please select a site first to view products.</p>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>No products found in this site.</p>
          <p className="text-sm mt-2">
            Create your first product to get started!
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <div
              key={product.id}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              {/* Product Image */}
              {toProxiedUrl(getMainImage(product)) && (
                <div className="mb-3">
                  <Image
                    src={toProxiedUrl(getMainImage(product))!}
                    alt={product.title}
                    width={300}
                    height={200}
                    className="w-full h-32 object-cover rounded-lg"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "/api/placeholder/300/128";
                    }}
                  />
                </div>
              )}

              {/* Product Info */}
              <h3 className="font-semibold text-gray-900 mb-1">
                {product.title}
              </h3>
              <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                {product.shortDescription || product.description}
              </p>

              {/* Price */}
              <div className="flex items-center gap-1 mb-2">
                <DollarSign className="w-4 h-4 text-green-600" />
                <span className="font-medium text-green-600">
                  {formatPrice(product.basePrice)}
                </span>
                {product.hasVariants && (
                  <span className="text-xs text-gray-500">+ variants</span>
                )}
              </div>

              {/* Product Details */}
              <div className="space-y-1 mb-3">
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Tag className="w-3 h-3" />
                  <span className="capitalize">{product.category}</span>
                </div>
                {product.sku && (
                  <p className="text-xs text-gray-500">SKU: {product.sku}</p>
                )}
                <p className="text-xs text-gray-500">
                  Variants: {getVariantCount(product)}
                </p>
                <p className="text-xs text-gray-500">
                  Created: {new Date(product.createdAt).toLocaleDateString()}
                </p>
                <p className="text-xs text-gray-500">
                  Status: {product.available ? "Available" : "Unavailable"}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={() => onProductSelect(product)}
                  className="flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                >
                  <Eye className="w-3 h-3" />
                  View
                </button>
                {onDeleteProduct && (
                  <button
                    onClick={() => onDeleteProduct(product.id)}
                    className="flex items-center gap-1 text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Product Details Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-900">
                  {selectedProduct.title}
                </h3>
                <button
                  onClick={onProductDetailsClose}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Product Info */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">
                    Product Details
                  </h4>
                  <div className="space-y-2 text-sm">
                    <p>
                      <strong>ID:</strong> {selectedProduct.id}
                    </p>
                    <p>
                      <strong>Slug:</strong> {selectedProduct.slug}
                    </p>
                    <p>
                      <strong>Category:</strong> {selectedProduct.category}
                    </p>
                    <p>
                      <strong>Base Price:</strong>{" "}
                      {formatPrice(selectedProduct.basePrice)}
                    </p>
                    <p>
                      <strong>SKU:</strong> {selectedProduct.sku || "Not set"}
                    </p>
                    <p>
                      <strong>Available:</strong>{" "}
                      {selectedProduct.available ? "Yes" : "No"}
                    </p>
                    <p>
                      <strong>Featured:</strong>{" "}
                      {selectedProduct.featured ? "Yes" : "No"}
                    </p>
                    <p>
                      <strong>Has Variants:</strong>{" "}
                      {selectedProduct.hasVariants ? "Yes" : "No"}
                    </p>
                    <p>
                      <strong>Created:</strong>{" "}
                      {new Date(selectedProduct.createdAt).toLocaleDateString()}
                    </p>
                    <p>
                      <strong>Updated:</strong>{" "}
                      {new Date(selectedProduct.updatedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="mt-4">
                    <h5 className="font-semibold text-gray-900 mb-2">
                      Description
                    </h5>
                    <p className="text-sm text-gray-600">
                      {selectedProduct.description ||
                        "No description available"}
                    </p>
                  </div>

                  {selectedProduct.hasVariants && selectedProduct.variants && (
                    <div className="mt-4">
                      <h5 className="font-semibold text-gray-900 mb-2">
                        Variants ({selectedProduct.variants.length})
                      </h5>
                      <div className="space-y-2">
                        {selectedProduct.variants.map((variant, index) => (
                          <div
                            key={index}
                            className="text-sm border border-gray-200 rounded p-2"
                          >
                            <div className="font-medium">{variant.name}</div>
                            <div className="text-gray-600">
                              {Object.entries(variant.dimensions || {}).map(
                                ([key, value]) => (
                                  <span key={key} className="mr-2">
                                    {key}: {value}
                                  </span>
                                )
                              )}
                            </div>
                            {variant.price && (
                              <div className="text-green-600 font-medium">
                                {formatPrice(variant.price)}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedProduct.tags && selectedProduct.tags.length > 0 && (
                    <div className="mt-4">
                      <h5 className="font-semibold text-gray-900 mb-2">Tags</h5>
                      <div className="flex flex-wrap gap-1">
                        {selectedProduct.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Product Images */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">
                    Product Images ({selectedProduct.images.length})
                  </h4>
                  {selectedProduct.images &&
                  selectedProduct.images.length > 0 ? (
                    <div className="grid grid-cols-2 gap-4">
                      {selectedProduct.images.map((image, index) => (
                        <div
                          key={index}
                          className="border border-gray-200 rounded-lg p-2"
                        >
                          <Image
                            src={toProxiedUrl(image.src) || image.src}
                            alt={image.alt || `Product image ${index + 1}`}
                            width={300}
                            height={200}
                            className="w-full h-32 object-cover rounded mb-2"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                "/api/placeholder/300/128";
                            }}
                          />
                          <div className="text-xs text-gray-600">
                            {image.caption && (
                              <p className="font-medium">{image.caption}</p>
                            )}
                            <p>Image {index + 1}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <p>No images available</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 flex gap-2">
                <button
                  onClick={onProductDetailsClose}
                  className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    // TODO: Add edit functionality
                    alert("Edit functionality coming soon!");
                  }}
                  className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
                >
                  Edit Product
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
