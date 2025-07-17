"use client";

import { useState, useEffect, useCallback } from "react";
import type { SecureCartItem, CartItemWithDetails } from "@/types/cart";
import { toast } from "sonner";

const CART_STORAGE_KEY = "secure_cart_items";

// Generate site-specific storage key
const getSiteCartKey = (siteId?: string, subdomain?: string) => {
  if (siteId) return `${CART_STORAGE_KEY}_${siteId}`;
  if (subdomain) return `${CART_STORAGE_KEY}_${subdomain}`;
  return CART_STORAGE_KEY; // Fallback for global cart
};

export function useSecureCart(siteId?: string, subdomain?: string) {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<SecureCartItem[]>([]);
  const [cartItemsWithDetails, setCartItemsWithDetails] = useState<CartItemWithDetails[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get site-specific storage key
  const siteCartKey = getSiteCartKey(siteId, subdomain);

  // Load secure cart items from localStorage
  const loadCartItems = useCallback(() => {
    try {
      const storedCart = localStorage.getItem(siteCartKey);
      if (storedCart) {
        const items = JSON.parse(storedCart);
        const validItems = Array.isArray(items) ? items : [];
        setCartItems(validItems);
        
        // Set initial count from localStorage, but it will be validated when cart details are fetched
        const totalCount = validItems.reduce(
          (total: number, item: SecureCartItem) => total + item.quantity, 
          0
        );
        setCartCount(totalCount);
      } else {
        // No cart yet
        setCartItems([]);
        setCartCount(0);
      }
    } catch (error) {
      console.error("Error loading cart items:", error);
      setCartItems([]);
      setCartCount(0);
    }
  }, [siteCartKey]);

  // Fetch product details for cart items and sync cart count
  const fetchCartDetails = useCallback(async (items: SecureCartItem[] = cartItems) => {
    if (items.length === 0) {
      setCartItemsWithDetails([]);
      setCartCount(0);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // console.log('Fetching cart details for items:', items.map(item => item.productId));
      
      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cartItems: items,
          siteId,
          subdomain,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        if (errorData.error) {
          toast.error(errorData.error);
          return; // Don't update cart state on error
        }
        throw new Error('Failed to fetch cart details');
      }

      const detailedItems: CartItemWithDetails[] = await response.json();
      // console.log('Cart API response:', detailedItems);
      
      setCartItemsWithDetails(detailedItems);
      
      // Always sync cart count with valid items returned from server
      const validItemCount = detailedItems.reduce((total, item) => total + item.quantity, 0);
      setCartCount(validItemCount);
      
      // console.log('Updated cart details:', {
      //   detailedItemsCount: detailedItems.length,
      //   validItemCount,
      //   detailedItems: detailedItems
      // });
      
      // Remove any items that no longer exist or don't belong to this site
      const validProductIds = new Set(detailedItems.map(item => item.productId));
      const filteredItems = items.filter(item => validProductIds.has(item.productId));
      
      if (filteredItems.length !== items.length) {
        // Some products were removed, update cart and storage
        setCartItems(filteredItems);
        localStorage.setItem(siteCartKey, JSON.stringify(filteredItems));
        
        // const removedCount = items.length - filteredItems.length;
        // console.log(`Removed ${removedCount} invalid/cross-site items from cart`);
      }
      
    } catch (err) {
      console.error("Error fetching cart details:", err);
      setError(err instanceof Error ? err.message : "Failed to load cart");
      // On error, reset cart count to avoid showing invalid count
      setCartCount(0);
    } finally {
      setIsLoading(false);
    }
  }, [siteId, subdomain, siteCartKey, cartItems]);

  // Add item to cart
  const addToCart = useCallback((productId: string, selectedOptions?: Record<string, string>, variantId?: string, quantity: number = 1) => {
    // Helper function to match cart items
    const matchesCartItem = (item: SecureCartItem) => {
      if (selectedOptions && Object.keys(selectedOptions).length > 0) {
        // New multi-variant system - match by selectedOptions
        if (!item.selectedOptions) return false;
        const itemOptionsKeys = Object.keys(item.selectedOptions).sort();
        const newOptionsKeys = Object.keys(selectedOptions).sort();
        if (itemOptionsKeys.length !== newOptionsKeys.length) return false;
        return itemOptionsKeys.every(key => item.selectedOptions![key] === selectedOptions[key]);
      } else {
        // Legacy system - match by variantId
        return item.productId === productId && item.variantId === variantId;
      }
    };

    const existingItemIndex = cartItems.findIndex(
      item => item.productId === productId && matchesCartItem(item)
    );

    let updatedItems: SecureCartItem[];
    
    if (existingItemIndex !== -1) {
      // Update existing item
      updatedItems = cartItems.map((item, index) =>
        index === existingItemIndex
          ? { ...item, quantity: item.quantity + quantity, timestamp: new Date().toISOString() }
          : item
      );
    } else {
      // Add new item
      const newItem: SecureCartItem = {
        productId,
        selectedOptions: selectedOptions && Object.keys(selectedOptions).length > 0 ? selectedOptions : undefined,
        variantId: !selectedOptions || Object.keys(selectedOptions).length === 0 ? variantId : undefined,
        quantity,
        timestamp: new Date().toISOString(),
      };
      updatedItems = [...cartItems, newItem];
    }

    setCartItems(updatedItems);
    localStorage.setItem(siteCartKey, JSON.stringify(updatedItems));
    
    const newCount = updatedItems.reduce((total, item) => total + item.quantity, 0);
    setCartCount(newCount);

    // Also update cartItemsWithDetails immediately if we have detailed items
    if (cartItemsWithDetails.length > 0) {
      const existingDetailedItemIndex = cartItemsWithDetails.findIndex(
        item => item.productId === productId && matchesCartItem(item)
      );
      
      if (existingDetailedItemIndex !== -1) {
        // Update existing detailed item
        const updatedDetailedItems = cartItemsWithDetails.map((item, index) =>
          index === existingDetailedItemIndex
            ? { ...item, quantity: item.quantity + quantity, timestamp: new Date().toISOString() }
            : item
        );
        setCartItemsWithDetails(updatedDetailedItems);
      }
    }

    // Fetch fresh cart details to ensure accuracy
    fetchCartDetails(updatedItems);

    // Dispatch custom event for other components
    window.dispatchEvent(new CustomEvent("cartUpdated", {
      detail: {
        action: "add",
        productId,
        selectedOptions,
        variantId,
        quantity,
        totalItems: newCount,
        siteId,
        subdomain,
      },
    }));

    return true;
  }, [cartItems, cartItemsWithDetails, siteCartKey, siteId, subdomain, fetchCartDetails]);

  // Remove item from cart
  const removeItem = useCallback((productId: string, selectedOptions?: Record<string, string>, variantId?: string) => {
    // Helper function to match cart items for removal
    const shouldRemove = (item: SecureCartItem) => {
      if (item.productId !== productId) return false;
      
      if (selectedOptions && Object.keys(selectedOptions).length > 0) {
        // New multi-variant system - match by selectedOptions
        if (!item.selectedOptions) return false;
        const itemOptionsKeys = Object.keys(item.selectedOptions).sort();
        const removeOptionsKeys = Object.keys(selectedOptions).sort();
        if (itemOptionsKeys.length !== removeOptionsKeys.length) return false;
        return itemOptionsKeys.every(key => item.selectedOptions![key] === selectedOptions[key]);
      } else {
        // Legacy system - match by variantId
        return item.variantId === variantId;
      }
    };

    const updatedItems = cartItems.filter(item => !shouldRemove(item));

    // Also update the detailed cart items immediately for UI reactivity
    const updatedDetailedItems = cartItemsWithDetails.filter(item => !shouldRemove(item));

    setCartItems(updatedItems);
    setCartItemsWithDetails(updatedDetailedItems);
    localStorage.setItem(siteCartKey, JSON.stringify(updatedItems));
    
    const newCount = updatedItems.reduce((total, item) => total + item.quantity, 0);
    setCartCount(newCount);

    window.dispatchEvent(new CustomEvent("cartUpdated", {
      detail: { siteId, subdomain }
    }));
  }, [cartItems, cartItemsWithDetails, siteCartKey, siteId, subdomain]);

  // Update item quantity
  const updateQuantity = useCallback((productId: string, newQuantity: number, selectedOptions?: Record<string, string>, variantId?: string) => {
    if (newQuantity <= 0) {
      removeItem(productId, selectedOptions, variantId);
      return;
    }

    // Helper function to match cart items for update
    const shouldUpdate = (item: SecureCartItem) => {
      if (item.productId !== productId) return false;
      
      if (selectedOptions && Object.keys(selectedOptions).length > 0) {
        // New multi-variant system - match by selectedOptions
        if (!item.selectedOptions) return false;
        const itemOptionsKeys = Object.keys(item.selectedOptions).sort();
        const updateOptionsKeys = Object.keys(selectedOptions).sort();
        if (itemOptionsKeys.length !== updateOptionsKeys.length) return false;
        return itemOptionsKeys.every(key => item.selectedOptions![key] === selectedOptions[key]);
      } else {
        // Legacy system - match by variantId
        return item.variantId === variantId;
      }
    };

    const updatedItems = cartItems.map(item =>
      shouldUpdate(item)
        ? { ...item, quantity: newQuantity, timestamp: new Date().toISOString() }
        : item
    );

    // Also update the detailed cart items immediately for UI reactivity
    const updatedDetailedItems = cartItemsWithDetails.map(item =>
      shouldUpdate(item)
        ? { ...item, quantity: newQuantity }
        : item
    );

    setCartItems(updatedItems);
    setCartItemsWithDetails(updatedDetailedItems);
    localStorage.setItem(siteCartKey, JSON.stringify(updatedItems));
    
    const newCount = updatedItems.reduce((total, item) => total + item.quantity, 0);
    setCartCount(newCount);

    window.dispatchEvent(new CustomEvent("cartUpdated", {
      detail: { siteId, subdomain }
    }));
  }, [cartItems, cartItemsWithDetails, siteCartKey, siteId, subdomain, removeItem]);

  // Clear entire cart
  const clearCart = useCallback(() => {
    setCartItems([]);
    setCartItemsWithDetails([]);
    setCartCount(0);
    localStorage.removeItem(siteCartKey);
    window.dispatchEvent(new CustomEvent("cartUpdated", {
      detail: { siteId, subdomain }
    }));
  }, [siteCartKey, siteId, subdomain]);

  // Cart controls
  const openCart = useCallback(() => {
    // console.log('openCart called with:', { cartItemsLength: cartItems.length, siteId, subdomain });
    setIsCartOpen(true);
    // Always fetch details when cart is opened to ensure sync
    if (cartItems.length > 0) {
      // console.log('Opening cart, fetching details for items:', cartItems.map(item => item.productId));
      fetchCartDetails(cartItems);
    } else {
      // Even if no items, ensure count is correct
      setCartCount(0);
      // console.log('Opening cart with no items');
    }
  }, [cartItems, fetchCartDetails, siteId, subdomain]);

  const closeCart = useCallback(() => {
    setIsCartOpen(false);
  }, []);

  const toggleCart = useCallback(() => {
    if (!isCartOpen) {
      openCart();
    } else {
      closeCart();
    }
  }, [isCartOpen, openCart, closeCart]);

  // Load cart items on mount
  useEffect(() => {
    loadCartItems();

    // Listen for cart updates from other tabs/components
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === siteCartKey) {
        loadCartItems();
      }
    };

    const handleCartUpdate = (e: CustomEvent) => {
      // Only reload if the update is for this site or global
      const eventSiteId = e.detail?.siteId;
      const eventSubdomain = e.detail?.subdomain;
      
      if (!eventSiteId && !eventSubdomain) {
        // Global update, reload
        loadCartItems();
      } else if (eventSiteId === siteId || eventSubdomain === subdomain) {
        // Update for this specific site
        loadCartItems();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("cartUpdated", handleCartUpdate as EventListener);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("cartUpdated", handleCartUpdate as EventListener);
    };
  }, [loadCartItems, siteCartKey, siteId, subdomain]);

  // Validate cart items when they change to ensure count is accurate
  useEffect(() => {
    if (cartItems.length > 0) {
      // Validate cart items to sync count with server
      // console.log('Cart items changed, validating:', cartItems.length, 'items');
      fetchCartDetails(cartItems);
    } else {
      // Clear cart details when no items
      setCartItemsWithDetails([]);
      // console.log('No cart items, clearing cart details');
    }
  }, [cartItems, fetchCartDetails]); // Watch cartItems array and fetchCartDetails

  return {
    // Cart state
    isCartOpen,
    cartItems: cartItemsWithDetails, // Return detailed items
    rawCartItems: cartItems, // Raw items for checkout
    cartCount,
    isLoading,
    error,
    
    // Cart actions
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    fetchCartDetails,
    
    // Cart controls
    openCart,
    closeCart,
    toggleCart,
  };
} 