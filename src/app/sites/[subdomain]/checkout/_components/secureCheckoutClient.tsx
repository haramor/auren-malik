"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useSecureCart } from "@/hooks/useSecureCart";
import CheckoutForm from "./checkoutForm";
import { CartItemWithDetails } from "@/types/cart";
import Link from "next/link";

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

interface SecureCheckoutClientProps {
  siteId?: string;
}

export default function SecureCheckoutClient({}: // siteId,
SecureCheckoutClientProps) {
  const params = useParams();
  const subdomain = params?.subdomain as string;
  const [cartItemsWithDetails, setCartItemsWithDetails] = useState<
    CartItemWithDetails[]
  >([]);
  // Track which checkout tab is active (info or payment)
  const [activeTab, setActiveTab] = useState<"info" | "payment">("info");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // console.log("SecureCheckoutClient Debug:", {
  //   siteId,
  //   subdomain,
  //   params,
  // });

  const { rawCartItems } = useSecureCart(undefined, subdomain);

  // console.log("SecureCheckoutClient useSecureCart result:", {
  //   rawCartItemsLength: rawCartItems.length,
  //   rawCartItems,
  // });

  // Fetch cart details when component mounts or cart changes
  useEffect(() => {
    const loadCartDetails = async () => {
      // console.log("loadCartDetails called with:", {
      //   rawCartItemsLength: rawCartItems.length,
      //   rawCartItems,
      // });

      if (rawCartItems.length === 0) {
        // console.log("No raw cart items, setting empty cart");
        // setCartItemsWithDetails([]);
        // setIsLoading(false);
        // return;
      }

      try {
        setIsLoading(true);
        setError(null);

        // console.log("Making API call to /api/cart with:", {
        //   cartItems: rawCartItems,
        //   subdomain,
        // });

        const response = await fetch("/api/cart", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            cartItems: rawCartItems,
            subdomain,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to fetch cart details");
        }

        const detailedItems: CartItemWithDetails[] = await response.json();
        // console.log("Checkout API response:", detailedItems);
        setCartItemsWithDetails(detailedItems);
      } catch (err) {
        console.error("Error fetching cart details:", err);
        setError(err instanceof Error ? err.message : "Failed to load cart");
      } finally {
        setIsLoading(false);
      }
    };

    loadCartDetails();
  }, [rawCartItems, subdomain]);

  const formatPrice = (amount: number, currency: string = "usd") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount / 100);
  };

  const getSubtotal = () => {
    return cartItemsWithDetails.reduce((total, item) => {
      return total + item.effectivePrice * item.quantity;
    }, 0);
  };

  const getTax = (subtotal: number) => {
    // 8% manual tax (will be used if Stripe Tax is not enabled)
    return Math.round(subtotal * 0.08);
  };

  const subtotal = getSubtotal();
  const manualTax = getTax(subtotal);
  const totalWithManualTax = subtotal + manualTax;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading checkout...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12">
            <div className="text-red-600 mb-4">
              <svg
                className="w-12 h-12 mx-auto"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 15.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Error Loading Checkout
            </h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cartItemsWithDetails.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg
                className="w-16 h-16 mx-auto"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.1 5H19"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Your cart is empty
            </h2>
            <p className="text-gray-600 mb-6">
              Add some items to your cart before checking out.
            </p>
            <Link
              href="/"
              className="bg-primary text-primary-foreground px-6 py-3 rounded-md hover:bg-primary/90 inline-block"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div
            className={
              activeTab === "payment" ? "lg:col-span-3" : "lg:col-span-2"
            }
          >
            <CheckoutForm
              cartItems={cartItemsWithDetails}
              onTabChange={setActiveTab}
            />
          </div>

          {/* Order Summary (hidden on payment tab) */}
          {activeTab !== "payment" && (
            <div className="lg:col-span-1">
              <div className="bg-white border rounded-lg p-6 sticky top-8">
                <h2 className="text-lg font-semibold mb-4">Order Summary</h2>

                {/* Cart Items */}
                <div className="space-y-4 mb-6">
                  {cartItemsWithDetails.map((item) => {
                    const cartKey = getCartItemKey(
                      item.productId,
                      item.selectedOptions,
                      item.variantId
                    );
                    const variantDisplay =
                      item.variantDisplayName ||
                      getVariantDisplayName(
                        item.selectedOptions,
                        item.variantId
                      );

                    return (
                      <div key={cartKey} className="flex gap-3">
                        <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                          {item.selectedImage?.src ||
                          item.product.images?.[0]?.src ? (
                            <Image
                              src={
                                item.selectedImage?.src ||
                                item.product.images?.[0]?.src ||
                                ""
                              }
                              alt={
                                item.selectedImage?.alt || item.product.title
                              }
                              width={64}
                              height={64}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                              <svg
                                className="w-6 h-6 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.1 5H19"
                                />
                              </svg>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-sm text-gray-900 mb-1">
                            {item.product.title}
                          </h3>
                          {variantDisplay && (
                            <p className="text-xs text-gray-600 mb-1">
                              {variantDisplay}
                            </p>
                          )}
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-gray-500">
                              Qty: {item.quantity}
                            </span>
                            <span className="text-sm font-medium">
                              {formatPrice(item.effectivePrice * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Totals */}
                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Shipping</span>
                    <span>Free</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tax</span>
                    <span>{formatPrice(manualTax)}</span>
                  </div>
                  <div className="text-xs text-gray-500 mb-2">
                    * Final tax amount is calculated by Stripe based on your
                    location
                  </div>
                  <div className="border-t pt-2 mt-2">
                    <div className="flex justify-between font-semibold">
                      <span>Estimated Total</span>
                      <span>{formatPrice(totalWithManualTax)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
