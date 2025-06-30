"use client";

import { useState, useEffect } from "react";
import { ShoppingCart, X, Plus, Minus, Heart, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import Link from "next/link";
import { createPortal } from "react-dom";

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
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [discountCode, setDiscountCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<{
    code: string;
    amount: number;
  } | null>(null);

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

    // Listen for cart updates
    const handleCartUpdate = () => {
      loadCartItems();
    };

    window.addEventListener("cartUpdated", handleCartUpdate);
    return () => window.removeEventListener("cartUpdated", handleCartUpdate);
  }, []);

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

  const updateQuantity = (
    productId: string,
    variantId: string | undefined,
    newQuantity: number
  ) => {
    if (newQuantity <= 0) {
      removeItem(productId, variantId);
      return;
    }

    const updatedItems = cartItems.map((item) =>
      item.productId === productId && item.variantId === variantId
        ? { ...item, quantity: newQuantity }
        : item
    );

    setCartItems(updatedItems);
    localStorage.setItem("cart_items", JSON.stringify(updatedItems));
    window.dispatchEvent(new CustomEvent("cartUpdated"));
  };

  const removeItem = (productId: string, variantId: string | undefined) => {
    const updatedItems = cartItems.filter(
      (item) => !(item.productId === productId && item.variantId === variantId)
    );
    setCartItems(updatedItems);
    localStorage.setItem("cart_items", JSON.stringify(updatedItems));
    window.dispatchEvent(new CustomEvent("cartUpdated"));
  };

  const formatPrice = (amount: number, currency: string = "usd") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount / 100);
  };

  const getSubtotal = () => {
    return cartItems.reduce((total, item) => {
      return total + item.unit_amount * item.quantity;
    }, 0);
  };

  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const getShippingThreshold = () => 7500; // $75 in cents
  const getEstimatedShipping = () => 500; // $5 in cents

  const subtotal = getSubtotal();
  const shippingThreshold = getShippingThreshold();
  const remainingForFreeShipping = Math.max(0, shippingThreshold - subtotal);
  const shippingProgress = Math.min(100, (subtotal / shippingThreshold) * 100);
  const estimatedShipping =
    remainingForFreeShipping > 0 ? getEstimatedShipping() : 0;
  const discountAmount = appliedDiscount ? appliedDiscount.amount : 0;
  const total = subtotal + estimatedShipping - discountAmount;

  const applyDiscountCode = () => {
    // Mock discount logic - in real app, this would call an API
    if (discountCode.toLowerCase() === "save10") {
      setAppliedDiscount({
        code: discountCode,
        amount: Math.round(subtotal * 0.1),
      });
    } else if (discountCode.toLowerCase() === "welcome20") {
      setAppliedDiscount({
        code: discountCode,
        amount: Math.round(subtotal * 0.2),
      });
    } else {
      alert("Invalid discount code");
    }
    setDiscountCode("");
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
        className="fixed inset-0 bg-black bg-opacity-50 z-[9999]"
        style={{ pointerEvents: "auto" }}
        onClick={onClose}
      />
      {/* Sidebar */}
      <div className="fixed right-0 top-0 min-h-screen h-full w-[400px] max-w-full bg-white z-[10000] shadow-xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <ShoppingCart className="w-6 h-6" />
            <h2 className="text-xl font-bold">YOUR BAG</h2>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="rounded-full">
              <Heart className="w-5 h-5" />
            </Button>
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

        {/* Progress Bar for Free Shipping */}
        {remainingForFreeShipping > 0 && (
          <div className="p-6 bg-gray-50 border-b">
            <div className="flex items-center justify-between text-sm mb-2">
              <span>
                You're {formatPrice(remainingForFreeShipping)} away from Free
                Standard Shipping
              </span>
              <div className="w-4 h-4 rounded-full border border-gray-400 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-gray-400"></div>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${shippingProgress}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>$0</span>
              <span>${(shippingThreshold / 100).toFixed(0)}</span>
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {cartItems.length === 0 ? (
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
            <>
              {/* Items Not Reserved Warning */}
              <div className="p-4 bg-gray-50 mx-6 mt-6 rounded-lg flex items-start gap-3">
                <div className="w-5 h-5 rounded-full border border-gray-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Your items aren't reserved,{" "}
                    <span className="text-black">
                      checkout quickly to make sure you don't miss out.
                    </span>
                  </p>
                </div>
              </div>

              {/* Cart Items List */}
              <div className="p-6 space-y-6">
                {cartItems.map((item, index) => (
                  <div
                    key={`${item.productId}-${item.variantId || index}`}
                    className="flex gap-4"
                  >
                    {/* Product Image */}
                    <div className="w-20 h-20 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                      {item.price_data.product_data.images?.[0] ? (
                        <Image
                          src={item.price_data.product_data.images[0]}
                          alt={item.price_data.product_data.name}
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
                      {/* Discount Badge */}
                      {index === 0 && (
                        <div className="text-xs font-medium text-red-600 mb-1">
                          20% OFF | SAVE{" "}
                          {formatPrice(Math.round(item.unit_amount * 0.2))}
                        </div>
                      )}

                      <h3 className="font-medium text-gray-900 mb-1">
                        {item.price_data.product_data.name}
                      </h3>
                      <p className="text-sm text-gray-500 mb-2">
                        {item.variantName && `${item.variantName} | `}One Size
                      </p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <span className="font-medium text-lg">
                            {formatPrice(
                              item.unit_amount * item.quantity,
                              item.price_data.currency
                            )}
                          </span>
                          {index === 0 && (
                            <span className="text-sm text-gray-500 line-through ml-2">
                              {formatPrice(
                                Math.round(item.unit_amount * 1.25),
                                item.price_data.currency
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
                          >
                            <Heart className="w-4 h-4" />
                          </Button>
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
            </>
          )}
        </div>

        {/* Footer - Discount and Checkout */}
        {cartItems.length > 0 && (
          <div className="border-t bg-white p-6 space-y-4">
            {/* Discount Code */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Discount code?
              </label>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter code"
                  value={discountCode}
                  onChange={(e) => setDiscountCode(e.target.value)}
                  className="flex-1"
                />
                <Button
                  onClick={applyDiscountCode}
                  className="bg-black text-white hover:bg-gray-800 px-6 rounded-full"
                  disabled={!discountCode.trim()}
                >
                  APPLY
                </Button>
              </div>
              {appliedDiscount && (
                <div className="text-sm text-green-600 mt-1">
                  Discount "{appliedDiscount.code}" applied: -
                  {formatPrice(appliedDiscount.amount)}
                </div>
              )}
            </div>

            {/* Totals */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Sub Total</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {estimatedShipping > 0 && (
                <div className="flex justify-between text-sm">
                  <span>Estimated Shipping</span>
                  <span>{formatPrice(estimatedShipping)}</span>
                </div>
              )}
              {appliedDiscount && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Discount</span>
                  <span>-{formatPrice(appliedDiscount.amount)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold border-t pt-2">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            {/* Checkout Button */}
            <Link href={getCheckoutUrl()} onClick={onClose}>
              <Button className="w-full bg-black text-white hover:bg-gray-800 py-4 text-base font-medium">
                🔒 CHECKOUT SECURELY
              </Button>
            </Link>

            {/* Payment Methods */}
            <div className="flex items-center justify-center gap-2 pt-2">
              <div className="text-xs text-gray-500 flex items-center gap-1">
                <div className="w-8 h-5 bg-blue-800 text-white text-xs flex items-center justify-center rounded">
                  VISA
                </div>
                <div className="w-8 h-5 bg-red-600 text-white text-xs flex items-center justify-center rounded">
                  MC
                </div>
                <div className="w-8 h-5 bg-blue-600 text-white text-xs flex items-center justify-center rounded">
                  PP
                </div>
                <div className="w-8 h-5 bg-black text-white text-xs flex items-center justify-center rounded">
                  AP
                </div>
                <div className="w-8 h-5 bg-pink-500 text-white text-xs flex items-center justify-center rounded">
                  KL
                </div>
                <div className="w-8 h-5 bg-blue-500 text-white text-xs flex items-center justify-center rounded">
                  AE
                </div>
                <div className="w-8 h-5 bg-green-500 text-white text-xs flex items-center justify-center rounded">
                  AP
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>,
    document.body
  );
}
