"use client";

import { useEffect } from "react";
import { ShoppingCart, X, Plus, Minus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { createPortal } from "react-dom";
import { useSecureCart } from "@/hooks/useSecureCart";

// interface CartItem {
//   price_data: {
//     currency: string;
//     product_data: {
//       name: string;
//       description: string;
//       images?: string[];
//     };
//   };
//   unit_amount: number;
//   tax_behavior: string;
//   quantity: number;
//   productId: string;
//   variantId?: string;
//   variantName?: string;
//   timestamp: string;
// }

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  subdomain?: string;
}

export default function CartSidebar({
  isOpen,
  onClose,
  subdomain,
}: CartSidebarProps) {
  const { cartItems, updateQuantity, removeItem, isLoading, error } =
    useSecureCart(undefined, subdomain);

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
    if (subdomain) {
      return `/sites/${subdomain}/checkout`;
    }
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
                Your bag is empty
              </h3>
              <p className="text-gray-500 text-sm">
                Add some items to get started!
              </p>
            </div>
          ) : (
            <div className="p-6 space-y-6">
              {cartItems.map((item, index) => (
                <div
                  key={`${item.productId}-${item.variantId || index}`}
                  className="flex gap-4"
                >
                  {/* Product Image */}
                  <div className="w-20 h-20 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                    {item.product?.images?.[0]?.src ? (
                      <Image
                        src={item.product.images[0].src}
                        alt={item.product.title}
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
                      {item.product?.title}
                    </h3>
                    <p className="text-sm text-gray-500 mb-2">
                      {item.variant?.name && `${item.variant.name} | `}
                      {item.product?.category && `${item.product.category}`}
                    </p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <span className="font-medium text-lg">
                          {formatPrice(item.effectivePrice * item.quantity)}
                        </span>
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
                            removeItem(item.productId, item.variantId)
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
                              item.variantId,
                              item.quantity - 1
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
                              item.variantId,
                              item.quantity + 1
                            )
                          }
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer - Checkout */}
        {cartItems.length > 0 && (
          <div className="border-t bg-white p-6 space-y-4">
            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>{formatPrice(getSubtotal())}</span>
            </div>
            <Link href={getCheckoutUrl()} onClick={onClose}>
              <Button className="w-full bg-black text-white hover:bg-gray-800 py-4 text-base font-medium">
                Checkout Now
              </Button>
            </Link>
          </div>
        )}
      </div>
    </>,
    document.body
  );
}
