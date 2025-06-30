"use client";

import { useState, useEffect, useCallback } from "react";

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
  variantId?: string;
  variantName?: string;
  timestamp: string;
}

export function useCart() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartCount, setCartCount] = useState(0);

  // Load cart items from localStorage
  const loadCartItems = useCallback(() => {
    try {
      const storedCart = localStorage.getItem("cart_items");
      if (storedCart) {
        const items = JSON.parse(storedCart);
        const validItems = Array.isArray(items) ? items : [];
        setCartItems(validItems);
        
        // Calculate total item count
        const totalCount = validItems.reduce((total: number, item: CartItem) => total + item.quantity, 0);
        setCartCount(totalCount);
      } else {
        setCartItems([]);
        setCartCount(0);
      }
    } catch (error) {
      console.error("Error loading cart items:", error);
      setCartItems([]);
      setCartCount(0);
    }
  }, []);

  useEffect(() => {
    // Load cart items on mount
    loadCartItems();

    // Listen for cart updates
    const handleCartUpdate = () => {
      loadCartItems();
    };

    // Listen for storage changes (in case cart is updated in another tab)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "cart_items") {
        loadCartItems();
      }
    };

    window.addEventListener("cartUpdated", handleCartUpdate);
    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("cartUpdated", handleCartUpdate);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [loadCartItems]);

  const openCart = useCallback(() => {
    setIsCartOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setIsCartOpen(false);
  }, []);

  const toggleCart = useCallback(() => {
    setIsCartOpen(prev => !prev);
  }, []);

  return {
    isCartOpen,
    cartItems,
    cartCount,
    openCart,
    closeCart,
    toggleCart,
  };
} 