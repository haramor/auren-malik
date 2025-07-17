"use client";

import { useEffect } from "react";
import { ShoppingCart, X, Plus, Minus, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { createPortal } from "react-dom";
import { useSecureCart } from "@/hooks/useSecureCart";

interface SecureCartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  subdomain?: string;
  siteId?: string;
}

// Helper function to generate cart item key for multi-variant system
const getCartItemKey = (
  productId: string,
  selectedOptions?: Record<string, string>,
  variantId?: string
) => {
  if (selectedOptions && Object.keys(selectedOptions).length > 0) {
    const optionsString = Object.entries(selectedOptions)
      .sort(([a], [b]) => a.localeCompare(b)) // Sort for consistent keys
      .map(([key, value]) => `${key}:${value}`)
      .join(",");
    return `${productId}-${optionsString}`;
  }
  return `${productId}-${variantId || "no-variant"}`;
};

// Helper function to display variant selection
const getVariantDisplayName = (
  selectedOptions?: Record<string, string>,
  variantId?: string
) => {
  if (selectedOptions && Object.keys(selectedOptions).length > 0) {
    return Object.values(selectedOptions).join(" - ");
  }
  return variantId || "";
};

export default function SecureCartSidebar({
  isOpen,
  onClose,
  subdomain,
  siteId,
}: SecureCartSidebarProps) {
  const {
    cartItems,
    isLoading,
    error,
    updateQuantity,
    removeItem,
    cartCount,
    rawCartItems,
  } = useSecureCart(siteId, subdomain);

  // Debug logging
  useEffect(() => {
    // console.log("SecureCartSidebar Props:", {
    //   isOpen,
    //   subdomain,
    //   siteId,
    // });

    if (isOpen) {
      // console.log("Cart Sidebar Debug:", {
      //   cartCount,
      //   cartItemsLength: cartItems.length,
      //   rawCartItemsLength: rawCartItems.length,
      //   isLoading,
      //   error,
      //   siteId,
      //   subdomain,
      //   cartItems: cartItems,
      //   rawCartItems: rawCartItems,
      // });
    }
  }, [
    isOpen,
    cartCount,
    cartItems.length,
    rawCartItems.length,
    isLoading,
    error,
    siteId,
    subdomain,
    cartItems,
    rawCartItems,
  ]);

  // Close sidebar when clicking outside
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const formatPrice = (amount: number, currency: string = "usd") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount / 100);
  };

  const getSubtotal = () => {
    return cartItems.reduce((total, item) => {
      return total + item.effectivePrice * item.quantity;
    }, 0);
  };

  const getCheckoutUrl = () => {
    return "/checkout";
  };

  if (!isOpen || typeof window === "undefined") return null;

  return createPortal(
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 z-[9999]"
        style={{ pointerEvents: "auto" }}
        onClick={onClose}
      />
      {/* Sidebar */}
      <div className="fixed right-0 top-0 min-h-screen h-full w-[400px] max-w-full bg-white z-[10000] shadow-xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <ShoppingCart className="w-6 h-6" />
            <h2 className="text-xl font-bold">Your Cart</h2>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              onClick={onClose}
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
            <span>Loading cart...</span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="p-6 text-red-600 bg-red-50 border-b">
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {!isLoading && cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-6 text-center">
              <ShoppingCart className="w-16 h-16 text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {cartCount > 0 ? "Loading your items..." : "Your bag is empty"}
              </h3>
              <p className="text-gray-500 text-sm">
                {cartCount > 0
                  ? `Found ${cartCount} item${
                      cartCount !== 1 ? "s" : ""
                    } in cart, validating...`
                  : "Add some items to get started!"}
              </p>
              {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600 text-sm">Error: {error}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 space-y-6">
              {cartItems.map((item) => {
                const cartKey = getCartItemKey(
                  item.productId,
                  item.selectedOptions,
                  item.variantId
                );
                const variantDisplay =
                  item.variantDisplayName ||
                  getVariantDisplayName(item.selectedOptions, item.variantId);

                return (
                  <div key={cartKey} className="flex gap-4">
                    {/* Product Image */}
                    <div className="w-20 h-20 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                      {item.selectedImage?.src ||
                      item.product.images?.[0]?.src ? (
                        <Image
                          src={
                            item.selectedImage?.src ||
                            item.product.images?.[0]?.src ||
                            ""
                          }
                          alt={item.selectedImage?.alt || item.product.title}
                          width={80}
                          height={80}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                          <ShoppingCart className="w-8 h-8 text-gray-400" />
                        </div>
                      )}
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 mb-1">
                        {item.product.title}
                      </h3>

                      {/* Variant Selection Display */}
                      {variantDisplay && (
                        <div className="text-sm text-gray-600 mb-2">
                          <span className="font-medium"></span>
                          <span>{variantDisplay}</span>
                        </div>
                      )}

                      {/* Category Info */}
                      {item.product.category && (
                        <div className="text-sm text-gray-500 mb-2">
                          <span className="font-medium">Category: </span>
                          <span className="capitalize">
                            {item.product.category}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <span className="font-medium text-lg">
                            {formatPrice(item.effectivePrice * item.quantity)}
                          </span>
                          {item.variant?.price &&
                            item.variant.price !== item.product.basePrice && (
                              <span className="text-xs text-gray-400 line-through ml-1">
                                {formatPrice(
                                  item.product.basePrice * item.quantity
                                )}
                              </span>
                            )}
                        </div>
                      </div>

                      {/* Quantity and Actions */}
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="rounded-full"
                            onClick={() =>
                              removeItem(
                                item.productId,
                                item.selectedOptions,
                                item.variantId
                              )
                            }
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">Qty:</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="w-6 h-6 rounded-full"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.quantity - 1,
                                item.selectedOptions,
                                item.variantId
                              )
                            }
                          >
                            <Minus className="w-3 h-3" />
                          </Button>
                          <span className="w-8 text-center text-sm font-medium">
                            {item.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="w-6 h-6 rounded-full"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.quantity + 1,
                                item.selectedOptions,
                                item.variantId
                              )
                            }
                          >
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer - Checkout */}
        {!isLoading && cartItems.length > 0 && (
          <div className="border-t p-6 space-y-4">
            {/* Subtotal */}
            <div className="flex justify-between items-center text-lg font-semibold">
              <span>Subtotal</span>
              <span>{formatPrice(getSubtotal())}</span>
            </div>

            {/* Shipping Notice */}
            <p className="text-sm text-gray-600">
              Shipping and taxes calculated at checkout
            </p>

            {/* Checkout Button */}
            <Button asChild className="w-full h-12 text-lg">
              <Link href={getCheckoutUrl()}>
                Checkout ({cartItems.length} item
                {cartItems.length !== 1 ? "s" : ""})
              </Link>
            </Button>

            {/* Continue Shopping */}
            <Button variant="outline" className="w-full" onClick={onClose}>
              Continue Shopping
            </Button>
          </div>
        )}
      </div>
    </>,
    document.body
  );
}
