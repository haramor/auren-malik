"use client";

import { ShoppingCart, X, Plus, Minus } from "lucide-react";
import { useSecureCart } from "@/hooks/useSecureCart";

// Remove the mock function and CartItem interface - use the ones from useSecureCart

export function CartSummary() {
  const { cartItems, updateQuantity, removeItem } = useSecureCart();

  const formatPrice = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount / 100); // Amount is consistently in cents
  };

  const getSubtotal = () => {
    return cartItems.reduce((total, item) => {
      return total + item.effectivePrice * item.quantity;
    }, 0);
  };

  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  return (
    <div className="bg-white border rounded-lg p-6 h-fit sticky top-8">
      {/* Header */}
      <div className="flex items-center gap-2 mb-6">
        <ShoppingCart className="w-5 h-5" />
        <h2 className="text-lg font-semibold">Order Summary</h2>
        {cartItems.length > 0 && (
          <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
            {getTotalItems()}
          </span>
        )}
      </div>

      {/* Cart Items */}
      <div className="space-y-4 mb-6">
        {cartItems.length === 0 ? (
          <div className="text-center py-8">
            <ShoppingCart className="w-8 h-8 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500 text-sm mb-1">Your cart is empty</p>
            <p className="text-xs text-gray-400">
              Add some items to get started!
            </p>
          </div>
        ) : (
          cartItems.map((item) => (
            <div
              key={`${item.productId}-${
                item.selectedOptions
                  ? Object.values(item.selectedOptions).join("-")
                  : item.variantId
              }`}
              className="border-b border-gray-100 pb-4 last:border-b-0 last:pb-0"
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1 pr-2">
                  <h3 className="font-medium text-sm">{item.product.title}</h3>
                  {item.variantDisplayName && (
                    <p className="text-xs text-gray-500 mt-1">
                      {item.variantDisplayName}
                    </p>
                  )}
                </div>
                <button
                  onClick={() =>
                    removeItem(
                      item.productId,
                      item.selectedOptions,
                      item.variantId
                    )
                  }
                  className="text-gray-400 hover:text-red-500 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      updateQuantity(
                        item.productId,
                        item.quantity - 1,
                        item.selectedOptions,
                        item.variantId
                      )
                    }
                    className="w-6 h-6 rounded-full border flex items-center justify-center hover:bg-gray-50"
                  >
                    <Minus className="w-2 h-2" />
                  </button>
                  <span className="text-sm font-medium w-6 text-center">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => {
                      // Let the backend handle inventory validation
                      updateQuantity(
                        item.productId,
                        item.quantity + 1,
                        item.selectedOptions,
                        item.variantId
                      );
                    }}
                    className="w-6 h-6 rounded-full border flex items-center justify-center hover:bg-gray-50"
                  >
                    <Plus className="w-2 h-2" />
                  </button>
                </div>

                <div className="text-right">
                  <div className="text-sm font-medium">
                    {formatPrice(
                      item.effectivePrice * item.quantity,
                      "usd" // Assuming USD for now
                    )}
                  </div>
                  <div className="text-xs text-gray-500">
                    {formatPrice(item.effectivePrice, "usd")} each
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer with totals */}
      {cartItems.length > 0 && (
        <div className="border-t pt-4 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">
              Subtotal ({getTotalItems()} items)
            </span>
            <span className="text-sm font-medium">
              {formatPrice(getSubtotal(), "usd")}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
