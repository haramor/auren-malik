"use client";

import { loadStripe } from "@stripe/stripe-js";
import type { Stripe } from "@stripe/stripe-js";
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout,
} from "@stripe/react-stripe-js";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CheckoutFormData } from "@/schemas/checkout";
import type { CartItemWithDetails, SecureCartItem } from "@/types/cart";

interface StripePaymentProps {
  customerInfo: CheckoutFormData;
  cartItems?: CartItemWithDetails[]; // Add validated cart items
}

export function StripePayment({
  customerInfo,
  cartItems = [],
}: StripePaymentProps) {
  const params = useParams();
  const subdomain = params.subdomain as string;
  const [stripePromise, setStripePromise] =
    useState<Promise<Stripe | null> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load Stripe with the correct account ID for this subdomain
  useEffect(() => {
    const loadStripeForSite = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch the site owner's Stripe Connect account ID
        const response = await fetch(`/api/site-owner?subdomain=${subdomain}`);

        if (!response.ok) {
          throw new Error("Failed to get site owner information");
        }

        const { stripeConnectAccountId } = await response.json();

        if (!stripeConnectAccountId) {
          throw new Error("Site owner has not set up payment processing");
        }

        // console.log(
        //   "Loading Stripe with account:",
        //   stripeConnectAccountId,
        //   "for subdomain:",
        //   subdomain
        // );

        // Load Stripe with the correct account ID
        const stripe = loadStripe(
          process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY as string,
          {
            stripeAccount: stripeConnectAccountId,
          }
        );

        setStripePromise(stripe);
      } catch (err) {
        // console.error("Error loading Stripe:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load payment system"
        );
      } finally {
        setIsLoading(false);
      }
    };

    if (subdomain) {
      loadStripeForSite();
    }
  }, [subdomain]);

  const fetchClientSecret = useCallback(async () => {
    // Convert validated cart items to secure format for checkout API
    const secureCartItems: SecureCartItem[] = cartItems.map((item) => ({
      productId: item.productId,
      variantId: item.variantId,
      selectedOptions: item.selectedOptions,
      quantity: item.quantity,
      timestamp: item.timestamp,
    }));

    // console.log(
    //   "Sending validated cart items to checkout API:",
    //   secureCartItems
    // );

    const response = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        customerInfo,
        cartItems: secureCartItems, // Send validated cart items, not localStorage data
        subdomain,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to create checkout session");
    }

    return data.client_secret;
  }, [customerInfo, subdomain, cartItems]);

  const options = { fetchClientSecret };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-medium mb-3">Customer Information</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-gray-600">Name:</span>{" "}
              {customerInfo.firstName} {customerInfo.lastName}
            </div>
            <div>
              <span className="text-gray-600">Email:</span> {customerInfo.email}
            </div>
            {customerInfo.phone && (
              <div>
                <span className="text-gray-600">Phone:</span>{" "}
                {customerInfo.phone}
              </div>
            )}
            <div className="col-span-2">
              <span className="text-gray-600">Address:</span>{" "}
              {customerInfo.addressLine1}
              {customerInfo.addressLine2 &&
                `, ${customerInfo.addressLine2}`}, {customerInfo.city},{" "}
              {customerInfo.state} {customerInfo.zipCode}
            </div>
          </div>
        </div>

        <div className="bg-white border rounded-lg p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            <span className="ml-2">Loading payment system...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-medium mb-3">Customer Information</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-gray-600">Name:</span>{" "}
              {customerInfo.firstName} {customerInfo.lastName}
            </div>
            <div>
              <span className="text-gray-600">Email:</span> {customerInfo.email}
            </div>
            {customerInfo.phone && (
              <div>
                <span className="text-gray-600">Phone:</span>{" "}
                {customerInfo.phone}
              </div>
            )}
            <div className="col-span-2">
              <span className="text-gray-600">Address:</span>{" "}
              {customerInfo.addressLine1}
              {customerInfo.addressLine2 &&
                `, ${customerInfo.addressLine2}`}, {customerInfo.city},{" "}
              {customerInfo.state} {customerInfo.zipCode}
            </div>
          </div>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="font-medium text-red-800 mb-2">
            Payment System Error
          </h3>
          <p className="text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  if (!stripePromise) {
    return (
      <div className="space-y-6">
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-medium mb-3">Customer Information</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-gray-600">Name:</span>{" "}
              {customerInfo.firstName} {customerInfo.lastName}
            </div>
            <div>
              <span className="text-gray-600">Email:</span> {customerInfo.email}
            </div>
            {customerInfo.phone && (
              <div>
                <span className="text-gray-600">Phone:</span>{" "}
                {customerInfo.phone}
              </div>
            )}
            <div className="col-span-2">
              <span className="text-gray-600">Address:</span>{" "}
              {customerInfo.addressLine1}
              {customerInfo.addressLine2 &&
                `, ${customerInfo.addressLine2}`}, {customerInfo.city},{" "}
              {customerInfo.state} {customerInfo.zipCode}
            </div>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-medium text-yellow-800 mb-2">
            Payment Not Available
          </h3>
          <p className="text-yellow-700">
            Payment processing is not available for this site.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Customer Info Summary */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="font-medium mb-3">Customer Information</h3>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <span className="text-gray-600">Name:</span>{" "}
            {customerInfo.firstName} {customerInfo.lastName}
          </div>
          <div>
            <span className="text-gray-600">Email:</span> {customerInfo.email}
          </div>
          {customerInfo.phone && (
            <div>
              <span className="text-gray-600">Phone:</span> {customerInfo.phone}
            </div>
          )}
          <div className="col-span-2">
            <span className="text-gray-600">Address:</span>{" "}
            {customerInfo.addressLine1}
            {customerInfo.addressLine2 &&
              `, ${customerInfo.addressLine2}`}, {customerInfo.city},{" "}
            {customerInfo.state} {customerInfo.zipCode}
          </div>
        </div>
      </div>

      {/* Embedded Stripe Checkout */}
      <div className="bg-white border rounded-lg p-4">
        <EmbeddedCheckoutProvider stripe={stripePromise} options={options}>
          <EmbeddedCheckout />
        </EmbeddedCheckoutProvider>
      </div>
    </div>
  );
}
