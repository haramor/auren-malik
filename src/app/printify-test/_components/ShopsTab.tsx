"use client";

import React from "react";
import { Store } from "lucide-react";
import { PrintifyShop } from "./types";

interface ShopsTabProps {
  shops: PrintifyShop[];
  selectedShop: number | null;
  _loading: boolean;
  onRefresh: () => void;
  onShopSelect: (shopId: number) => void;
}

export default function ShopsTab({
  shops,
  selectedShop,
  _loading,
  onRefresh,
  onShopSelect,
}: ShopsTabProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">Your Shops</h2>
        <button
          onClick={onRefresh}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
        >
          Refresh
        </button>
      </div>

      {shops.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <Store className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>No shops found. Make sure your Printify API key is configured.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(Array.isArray(shops) ? shops : []).map((shop) => (
            <div
              key={shop.id}
              className={`border rounded-lg p-4 cursor-pointer transition-all ${
                selectedShop === shop.id
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
              onClick={() => onShopSelect(shop.id)}
            >
              <h3 className="font-semibold text-gray-900">{shop.title}</h3>
              <p className="text-sm text-gray-600">ID: {shop.id}</p>
              <p className="text-sm text-gray-600">
                Channel: {shop.sales_channel}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
