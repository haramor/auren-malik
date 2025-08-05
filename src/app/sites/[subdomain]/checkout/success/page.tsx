"use client";

import { Suspense, useEffect, useState } from "react";
import { CheckCircle, Package, User, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import ClearCartEffect from "./clearCartEffect";
import { Skeleton } from "@/components/ui/skeleton";

type EmailMetadata = {
  orderConfirmation: string;
  orderDate: string;
  status: string;
  customerInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
  };
  shippingAddress: {
    line1: string;
    line2: string | null;
    city: string;
    state: string;
    zipCode: string;
  };
  amounts: {
    subtotal: string;
    tax: string;
    total: string;
    subtotalRaw: number;
    taxRaw: number;
    totalRaw: number;
  };
  items: Array<{
    id: string;
    name: string;
    description: string | null;
    images: string[];
    quantity: number;
    unitPrice: string;
    lineTotal: string;
    unitPriceRaw: number;
    lineTotalRaw: number;
  }>;
  productRowsHtml: string;
  htmlContent: string;
};

function EmailMetadataDetails({ emailData }: { emailData: EmailMetadata }) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pt-4">
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Order Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pb-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Order Number</p>
              <p className="font-medium">{emailData.orderConfirmation}</p>
            </div>
            <div>
              <p className="text-gray-500">Status</p>
              <p className="font-medium">{emailData.status}</p>
            </div>
            <div>
              <p className="text-gray-500">Order Date</p>
              <p className="font-medium">{emailData.orderDate}</p>
            </div>
            <div>
              <p className="text-gray-500">Payment</p>
              <p className="font-medium text-green-600">Paid</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 pt-4">
            <User className="w-5 h-5" />
            Customer Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm pb-4">
          <div>
            <p className="text-gray-500">Name</p>
            <p className="font-medium">
              {emailData.customerInfo.firstName}{" "}
              {emailData.customerInfo.lastName}
            </p>
          </div>
          <div>
            <p className="text-gray-500">Email</p>
            <p className="font-medium">{emailData.customerInfo.email}</p>
          </div>
          {emailData.customerInfo.phone && (
            <div>
              <p className="text-gray-500">Phone</p>
              <p className="font-medium">{emailData.customerInfo.phone}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 pt-4">
            <MapPin className="w-5 h-5" />
            Shipping Address
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm pb-4">
          <div className="space-y-1">
            <p className="font-medium">{emailData.shippingAddress.line1}</p>
            {emailData.shippingAddress.line2 && (
              <p>{emailData.shippingAddress.line2}</p>
            )}
            <p>
              {emailData.shippingAddress.city},{" "}
              {emailData.shippingAddress.state}{" "}
              {emailData.shippingAddress.zipCode}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="pt-4">Order Items</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pb-4">
          {emailData.items.map((item) => (
            <div key={item.id} className="flex justify-between items-start">
              <div className="flex-1">
                <p className="font-medium">{item.name}</p>
                {item.description && (
                  <p className="text-sm text-gray-500">{item.description}</p>
                )}
                <p className="text-sm text-gray-500">
                  Quantity: {item.quantity}
                </p>
              </div>
              <div className="text-right">
                <p className="font-medium">{item.lineTotal}</p>
                <p className="text-sm text-gray-500">{item.unitPrice} each</p>
              </div>
            </div>
          ))}

          <Separator />

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span>{emailData.amounts.subtotal}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Tax</span>
              <span>{emailData.amounts.tax}</span>
            </div>
            <div className="flex justify-between font-medium">
              <span>Total</span>
              <span>{emailData.amounts.total}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Client component to handle session ID extraction and data fetching
function SuccessContent() {
  const [emailData, setEmailData] = useState<EmailMetadata | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    // Extract session ID from current URL
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const extractedSessionId = urlParams.get("session_id");
      // console.log(
      //   `[SuccessPage] Client-side extracted sessionId: ${extractedSessionId}`
      // );
      setSessionId(extractedSessionId);
    }
  }, []);

  useEffect(() => {
    if (!sessionId) {
      return;
    }

    // Session ID available – start loading and fetch order data
    setLoading(true);

    const fetchOrderData = async () => {
      try {
        // console.log(
        //   `[SuccessPage] Fetching order data for sessionId: ${sessionId}`
        // );

        const response = await fetch(
          `/api/orders?session_id=${sessionId}&format=email`,
          {
            cache: "no-store",
          }
        );

        if (response.ok) {
          const data = await response.json();
          // console.log(`[SuccessPage] Successfully fetched order data`);
          setEmailData(data);
        } else {
          console.error(
            `[SuccessPage] Failed to fetch order data: ${response.status}`
          );
        }
      } catch (error) {
        console.error(`[SuccessPage] Error fetching order data:`, error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrderData();
  }, [sessionId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <ClearCartEffect />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Payment Successful!
            </h1>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Thank you for your purchase. Your order has been confirmed and is
              on the way. Check your email for an order confirmation (if you
              don&apos;t see it, check your spam folder).
            </p>
          </div>
          <div className="space-y-6">
            {/* Order Details Skeleton */}
            <Card>
              <CardHeader className="pt-4">
                <CardTitle className="flex items-center gap-2">
                  <Skeleton className="w-5 h-5" />
                  <Skeleton className="h-6 w-32" />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pb-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  {[...Array(4)].map((_, i) => (
                    <div key={i}>
                      <Skeleton className="h-4 w-24 mb-1" />
                      <Skeleton className="h-5 w-20" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            {/* Customer Info Skeleton */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 pt-4">
                  <Skeleton className="w-5 h-5" />
                  <Skeleton className="h-6 w-40" />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm pb-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i}>
                    <Skeleton className="h-4 w-16 mb-1" />
                    <Skeleton className="h-5 w-32" />
                  </div>
                ))}
              </CardContent>
            </Card>
            {/* Shipping Address Skeleton */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 pt-4">
                  <Skeleton className="w-5 h-5" />
                  <Skeleton className="h-6 w-40" />
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm pb-4">
                <div className="space-y-1">
                  <Skeleton className="h-5 w-40 mb-1" />
                  <Skeleton className="h-5 w-32 mb-1" />
                  <Skeleton className="h-5 w-48" />
                </div>
              </CardContent>
            </Card>
            {/* Order Items Skeleton */}
            <Card>
              <CardHeader>
                <CardTitle className="pt-4">
                  <Skeleton className="h-6 w-32" />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pb-4">
                {[...Array(2)].map((_, i) => (
                  <div key={i} className="flex justify-between items-start">
                    <div className="flex-1">
                      <Skeleton className="h-5 w-32 mb-1" />
                      <Skeleton className="h-4 w-40 mb-1" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                    <div className="text-right">
                      <Skeleton className="h-5 w-16 mb-1" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                  </div>
                ))}
                <Separator />
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                  <div className="flex justify-between text-sm">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                  <div className="flex justify-between font-medium">
                    <Skeleton className="h-5 w-20" />
                    <Skeleton className="h-5 w-16" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <ClearCartEffect />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Payment Successful!
          </h1>

          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Thank you for your purchase. Your order has been confirmed and is on
            the way. Check your email for an order confirmation (if you
            don&apos;t see it, check your spam folder).
          </p>
        </div>

        {emailData ? (
          <EmailMetadataDetails emailData={emailData} />
        ) : (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-gray-500">
                {sessionId
                  ? "Order information not available."
                  : "No session ID found in URL."}
              </p>
            </CardContent>
          </Card>
        )}

        <div className="flex gap-3 justify-center mt-8">
          <Button asChild>
            <Link href="/">Continue Shopping</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

// interface SuccessPageProps {
//   params: Promise<{ subdomain: string }>;
//   searchParams: Promise<{ session_id?: string }>;
// }

export default function SuccessPage() {
  // const { subdomain } = await params;
  // const searchParamsData = await searchParams;

  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen w-full">
          <div>Loading...</div>
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
