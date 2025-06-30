"use client";

import { useState, useEffect } from "react";
import { ShoppingCart, X, Plus, Minus } from "lucide-react";

interface CartItem {
  price_data: {
    currency: string;
    product_data: {
      name: string;
      description: string;
      images?: string[];
    };
  };
  unit_amount: number;
  tax_behavior: string;
  quantity: number;
  productId: string;
  timestamp: string;
}

export function CartSummary() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    // Load cart items from localStorage
    const loadCartItems = () => {
      try {
        const storedCart = localStorage.getItem("cart_items");
        if (storedCart) {
          const items = JSON.parse(storedCart);
          setCartItems(Array.isArray(items) ? items : []);
        }
      } catch (error) {
        console.error("Error loading cart items:", error);
        setCartItems([]);
      }
    };

    loadCartItems();

    // Listen for storage changes (in case cart is updated in another tab)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "cart_items") {
        loadCartItems();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(productId);
      return;
    }

    const updatedItems = cartItems.map((item) =>
      item.productId === productId ? { ...item, quantity: newQuantity } : item
    );

    setCartItems(updatedItems);
    localStorage.setItem("cart_items", JSON.stringify(updatedItems));
  };

  const removeItem = (productId: string) => {
    const updatedItems = cartItems.filter(
      (item) => item.productId !== productId
    );
    setCartItems(updatedItems);
    localStorage.setItem("cart_items", JSON.stringify(updatedItems));
  };

  const formatPrice = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount / 100); // Assuming amount is in cents
  };

  const getSubtotal = () => {
    return cartItems.reduce((total, item) => {
      return total + item.unit_amount * item.quantity;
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
              key={item.productId}
              className="border-b border-gray-100 pb-4 last:border-b-0 last:pb-0"
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1 pr-2">
                  <h3 className="font-medium text-sm">
                    {item.price_data.product_data.name}
                  </h3>
                  {item.price_data.product_data.description && (
                    <p className="text-xs text-gray-500 mt-1">
                      {item.price_data.product_data.description}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => removeItem(item.productId)}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      updateQuantity(item.productId, item.quantity - 1)
                    }
                    className="w-6 h-6 rounded-full border flex items-center justify-center hover:bg-gray-50"
                  >
                    <Minus className="w-2 h-2" />
                  </button>
                  <span className="text-sm font-medium w-6 text-center">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() =>
                      updateQuantity(item.productId, item.quantity + 1)
                    }
                    className="w-6 h-6 rounded-full border flex items-center justify-center hover:bg-gray-50"
                  >
                    <Plus className="w-2 h-2" />
                  </button>
                </div>

                <div className="text-right">
                  <div className="text-sm font-medium">
                    {formatPrice(
                      item.unit_amount * item.quantity,
                      item.price_data.currency
                    )}
                  </div>
                  <div className="text-xs text-gray-500">
                    {formatPrice(
                      item.unit_amount,
                      item.price_data.currency
                    )}{" "}
                    each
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
            <span className="font-semibold">
              {formatPrice(
                getSubtotal(),
                cartItems[0]?.price_data.currency || "usd"
              )}
            </span>
          </div>
          <div className="text-xs text-gray-500">
            Taxes and shipping will be calculated at checkout
          </div>
        </div>
      )}
    </div>
  );
}
