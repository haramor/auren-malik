"use client";

import React from "react";
import Image from "next/image";
import { ShoppingBag, Eye, Trash2 } from "lucide-react";
import {
  PrintifyVariant,
  PrintifyImage,
  PrintifyProduct,
  PrintifyProductDetails,
} from "./types";

interface ProductsTabProps {
  products: PrintifyProduct[];
  selectedShop: number | null;
  selectedProduct: PrintifyProduct | null;
  productDetails: PrintifyProductDetails | null;
  _loading: boolean;
  onRefresh: () => void;
  onProductSelect: (product: PrintifyProduct) => void;
  onProductDetailsClose: () => void;
  onFetchProductDetails: (productId: string, shopId: number) => void;
}

export default function ProductsTab({
  products,
  selectedShop,
  selectedProduct,
  productDetails,
  _loading,
  onRefresh,
  onProductSelect,
  onProductDetailsClose,
  onFetchProductDetails,
}: ProductsTabProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">Products</h2>
        <div className="flex gap-2">
          {selectedShop && (
            <button
              onClick={onRefresh}
              className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
            >
              Refresh
            </button>
          )}
        </div>
      </div>

      {!selectedShop ? (
        <div className="text-center py-12 text-gray-500">
          <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>Please select a shop first to view products.</p>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>No products found in this shop.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(Array.isArray(products) ? products : []).map((product) => (
            <div
              key={product.id}
              className="border border-gray-200 rounded-lg p-4"
            >
              <h3 className="font-semibold text-gray-900">{product.title}</h3>
              <p className="text-sm text-gray-600 line-clamp-2">
                {product.description}
              </p>
              <div className="mt-2 space-y-1">
                <p className="text-xs text-gray-500">
                  Blueprint ID: {product.blueprint_id}
                </p>
                <p className="text-xs text-gray-500">
                  Provider ID: {product.print_provider_id}
                </p>
                <p className="text-xs text-gray-500">
                  Variants: {product.variants.length}
                </p>
                <p className="text-xs text-gray-500">
                  Created: {new Date(product.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => {
                    onProductSelect(product);
                    onFetchProductDetails(product.id, selectedShop!);
                  }}
                  className="flex items-center gap-1 text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200"
                >
                  <Eye className="w-3 h-3" />
                  View
                </button>
                <button className="flex items-center gap-1 text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200">
                  <Trash2 className="w-3 h-3" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Product Details Modal */}
      {selectedProduct && productDetails && (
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
                      <strong>Blueprint ID:</strong>{" "}
                      {selectedProduct.blueprint_id}
                    </p>
                    <p>
                      <strong>Print Provider ID:</strong>{" "}
                      {selectedProduct.print_provider_id}
                    </p>
                    <p>
                      <strong>Created:</strong>{" "}
                      {new Date(
                        selectedProduct.created_at
                      ).toLocaleDateString()}
                    </p>
                    <p>
                      <strong>Updated:</strong>{" "}
                      {new Date(
                        selectedProduct.updated_at
                      ).toLocaleDateString()}
                    </p>
                    <p>
                      <strong>Visible:</strong>{" "}
                      {selectedProduct.visible ? "Yes" : "No"}
                    </p>
                  </div>

                  <div className="mt-4">
                    <h5 className="font-semibold text-gray-900 mb-2">
                      Description
                    </h5>
                    <p className="text-sm text-gray-600">
                      {selectedProduct.description}
                    </p>
                  </div>

                  <div className="mt-4">
                    <h5 className="font-semibold text-gray-900 mb-2">
                      Variants
                    </h5>
                    <div className="space-y-1">
                      {selectedProduct.variants.map(
                        (variant: PrintifyVariant, index: number) => (
                          <div key={index} className="text-sm text-gray-600">
                            <span className="font-medium">
                              Variant {index + 1}:
                            </span>{" "}
                            {variant.title || `ID: ${variant.id}`}
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>

                {/* Product Mockups */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">
                    Product Mockups
                  </h4>
                  {productDetails.images && productDetails.images.length > 0 ? (
                    <div className="grid grid-cols-2 gap-4">
                      {productDetails.images.map(
                        (image: PrintifyImage, index: number) => (
                          <div
                            key={index}
                            className="border border-gray-200 rounded-lg p-2"
                          >
                            <Image
                              src={image.src}
                              alt={`Mockup ${index + 1}`}
                              width={300}
                              height={128}
                              className="w-full h-32 object-cover rounded mb-2"
                            />
                            <div className="text-xs text-gray-600">
                              <p>
                                <strong>Position:</strong> {image.position}
                              </p>
                              <p>
                                <strong>Default:</strong>{" "}
                                {image.is_default ? "Yes" : "No"}
                              </p>
                              {image.variant_ids && (
                                <p>
                                  <strong>Variants:</strong>{" "}
                                  {image.variant_ids.length}
                                </p>
                              )}
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <p>No mockup images available</p>
                      <p className="text-xs mt-1">
                        Mockups are generated after product creation
                      </p>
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
