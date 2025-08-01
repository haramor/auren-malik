"use client";

import React from "react";
import { Plus } from "lucide-react";

interface CreateTabProps {
  selectedShop: number | null;
  loading: boolean;
  onCreateTestProduct: () => void;
}

export default function CreateTab({
  selectedShop,
  loading,
  onCreateTestProduct,
}: CreateTabProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">Create Product</h2>
      </div>

      {!selectedShop ? (
        <div className="text-center py-12 text-gray-500">
          <Plus className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>Please select a shop first to create products.</p>
        </div>
      ) : (
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Create a Simple T-Shirt Product
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            This will create a basic t-shirt product in your selected shop.
          </p>
          <button
            onClick={onCreateTestProduct}
            disabled={loading}
            className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Test Product"}
          </button>
        </div>
      )}
    </div>
  );
}
