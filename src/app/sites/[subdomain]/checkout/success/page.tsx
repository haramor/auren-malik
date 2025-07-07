import { Suspense } from "react";
import { CheckCircle, Package, User, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import ClearCartEffect from "./clearCartEffect";

type Order = {
  id: string;
  orderConfirmation: string;
  status: string;
  fulfillmentStatus: string;
  subtotalAmount: number;
  taxAmount: number | null;
  totalAmount: number;
  applicationFeeAmount: number;
  customerFirstName: string;
  customerLastName: string;
  customerEmail: string;
  customerPhone: string | null;
  shippingAddress: {
    line1: string;
    line2: string | null;
    city: string;
    state: string;
    zipCode: string;
  };
  items: Array<{
    id: string;
    productName: string;
    productDescription: string | null;
    productImages: string[];
    unitAmount: number;
    quantity: number;
    totalAmount: number;
  }>;
  createdAt: string;
  paidAt: string | null;
};

async function fetchOrder(sessionId: string): Promise<Order | null> {
  console.log(`[SuccessPage] fetchOrder called with sessionId: ${sessionId}`);
  if (!sessionId) {
    console.error("[SuccessPage] No session_id provided to fetchOrder.");
    return null;
  }

  // Use a relative path for server-side fetching to avoid DNS/network issues.
  // The base URL is only needed for client-side calls, but this component is server-only.
  const apiUrl = `/api/orders?session_id=${sessionId}`;

  console.log(
    `[SuccessPage] Attempting to fetch order from relative path: ${apiUrl}`
  );

  try {
    // We need the full URL for the fetch to work on the server.
    // We can get it from the request headers or use the env var.
    const fullApiUrl = `${process.env.NEXT_PUBLIC_APP_URL}${apiUrl}`;
    console.log(
      `[SuccessPage] Attempting to fetch order from absolute path: ${fullApiUrl}`
    );

    const response = await fetch(fullApiUrl, { cache: "no-store" });

    console.log(`[SuccessPage] API response status: ${response.status}`);

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(
        `[SuccessPage] Failed to fetch order. Status: ${response.status}, Body: ${errorBody}`
      );
      console.error(
        `[SuccessPage] The value of NEXT_PUBLIC_APP_URL is: '${process.env.NEXT_PUBLIC_APP_URL}'`
      );
      return null;
    }

    const order = await response.json();
    console.log(
      `[SuccessPage] Successfully fetched order data for order ID: ${order.id}`
    );
    return order;
  } catch (error) {
    console.error(
      "[SuccessPage] A critical network or fetch error occurred:",
      error
    );
    console.error(
      `[SuccessPage] This might be a DNS or network issue, or the NEXT_PUBLIC_APP_URL ('${process.env.NEXT_PUBLIC_APP_URL}') might be incorrect or inaccessible from the server.`
    );
    return null;
  }
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount / 100);
}

function OrderDetails({ order }: { order: Order }) {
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
              <p className="font-medium">{order.orderConfirmation}</p>
            </div>
            <div>
              <p className="text-gray-500">Status</p>
              <p className="font-medium capitalize">
                {order.status.toLowerCase()}
              </p>
            </div>
            <div>
              <p className="text-gray-500">Order Date</p>
              <p className="font-medium">
                {new Date(order.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="text-gray-500">Payment</p>
              <p className="font-medium text-green-600">
                {order.paidAt ? "Paid" : "Pending"}
              </p>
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
              {order.customerFirstName} {order.customerLastName}
            </p>
          </div>
          <div>
            <p className="text-gray-500">Email</p>
            <p className="font-medium">{order.customerEmail}</p>
          </div>
          {order.customerPhone && (
            <div>
              <p className="text-gray-500">Phone</p>
              <p className="font-medium">{order.customerPhone}</p>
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
            <p className="font-medium">{order.shippingAddress.line1}</p>
            {order.shippingAddress.line2 && (
              <p>{order.shippingAddress.line2}</p>
            )}
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.zipCode}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="pt-4">Order Items</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pb-4">
          {order.items
            .filter(
              (item) =>
                // Hide automatically-inserted tax line items
                !(item.productName || "").toLowerCase().startsWith("sales tax")
            )
            .map((item) => (
              <div key={item.id} className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-medium">{item.productName}</p>
                  {item.productDescription && (
                    <p className="text-sm text-gray-500">
                      {item.productDescription}
                    </p>
                  )}
                  <p className="text-sm text-gray-500">
                    Quantity: {item.quantity}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">
                    {formatCurrency(item.totalAmount)}
                  </p>
                  <p className="text-sm text-gray-500">
                    {formatCurrency(item.unitAmount)} each
                  </p>
                </div>
              </div>
            ))}

          <Separator />

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotalAmount)}</span>
            </div>
            {order.taxAmount && (
              <div className="flex justify-between text-sm">
                <span>Tax</span>
                <span>{formatCurrency(order.taxAmount)}</span>
              </div>
            )}
            <div className="flex justify-between font-medium">
              <span>Total</span>
              <span>{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

async function SuccessContent({
  searchParams,
  subdomain,
}: {
  searchParams: { session_id?: string };
  subdomain: string;
}) {
  const sessionId = searchParams.session_id;
  const order = sessionId ? await fetchOrder(sessionId) : null;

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
            the way.
          </p>
        </div>

        {order ? (
          <OrderDetails order={order} />
        ) : (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-gray-500">
                {sessionId
                  ? "Loading order details..."
                  : "Order information not available."}
              </p>
            </CardContent>
          </Card>
        )}

        <div className="flex gap-3 justify-center mt-8">
          <Button asChild>
            <Link href={`/sites/${subdomain}`}>Continue Shopping</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

interface SuccessPageProps {
  params: Promise<{ subdomain: string }>;
  searchParams: Promise<{ session_id?: string }>;
}

export default async function SuccessPage({
  params,
  searchParams,
}: SuccessPageProps) {
  const { subdomain } = await params;
  const searchParamsData = await searchParams;

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SuccessContent searchParams={searchParamsData} subdomain={subdomain} />
    </Suspense>
  );
}
