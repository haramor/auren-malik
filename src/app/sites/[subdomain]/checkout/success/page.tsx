import { Suspense } from "react";
import { CheckCircle, Package, User, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import ClearCartEffect from "./clearCartEffect";
import { db } from "@/lib/db";
import { headers } from "next/headers";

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

// async function fetchEmailMetadata(
//   sessionId: string
// ): Promise<EmailMetadata | null> {
//   console.log(
//     `[SuccessPage] fetchEmailMetadata called with sessionId: ${sessionId}`
//   );
//   if (!sessionId) {
//     console.error(
//       "[SuccessPage] No session_id provided to fetchEmailMetadata."
//     );
//     return null;
//   }

//   try {
//     // When running locally, we need to use the full URL
//     const baseUrl =
//       process.env.NODE_ENV === "development"
//         ? "http://localhost:3000"
//         : process.env.NEXTAUTH_URL;

//     const apiUrl = `${baseUrl}/api/orders?session_id=${sessionId}&format=email`;
//     console.log(`[SuccessPage] Making API call to: ${apiUrl}`);

//     const response = await fetch(apiUrl, {
//       cache: "no-store",
//     });

//     console.log(
//       `[SuccessPage] Email metadata API response status: ${response.status}`
//     );

//     if (!response.ok) {
//       const errorBody = await response.text();
//       console.error(
//         `[SuccessPage] Failed to fetch email metadata. Status: ${response.status}, Body: ${errorBody}`
//       );
//       return null;
//     }

//     const emailData = await response.json();
//     console.log(
//       `[SuccessPage] Successfully fetched email metadata for order: ${emailData.orderConfirmation}`
//     );
//     return emailData;
//   } catch (error) {
//     console.error(
//       "[SuccessPage] A critical network or fetch error occurred:",
//       error
//     );
//     return null;
//   }
// }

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

async function SuccessContent({
  searchParams,
}: {
  searchParams: { session_id?: string };
  subdomain: string;
}) {
  let sessionId = searchParams.session_id;
  console.log(`[SuccessPage] SuccessContent received sessionId: ${sessionId}`);
  console.log(`[SuccessPage] Full searchParams:`, searchParams);

  // If session_id is not in searchParams, try to extract from request URL
  if (!sessionId) {
    const headersList = await headers();

    // Try multiple header sources
    const referer = headersList.get("referer");
    const xNextUrl = headersList.get("x-next-url");
    const xOriginalUrl = headersList.get("x-original-url");
    const host = headersList.get("host");

    console.log(
      `[SuccessPage] Headers debug - referer: ${referer}, x-next-url: ${xNextUrl}, x-original-url: ${xOriginalUrl}, host: ${host}`
    );

    // Try to reconstruct the full URL and extract session_id
    const urlSources = [referer, xNextUrl, xOriginalUrl];

    for (const urlSource of urlSources) {
      if (urlSource && !sessionId) {
        try {
          let fullUrl = urlSource;
          // If it's a relative URL, make it absolute
          if (urlSource.startsWith("/")) {
            fullUrl = `https://${host}${urlSource}`;
          }

          const urlObj = new URL(fullUrl);
          const extractedSessionId = urlObj.searchParams.get("session_id");
          if (extractedSessionId) {
            sessionId = extractedSessionId;
            console.log(
              `[SuccessPage] Extracted sessionId from ${urlSource}: ${sessionId}`
            );
            break;
          }
        } catch (error) {
          console.error(
            `[SuccessPage] Failed to parse URL ${urlSource}:`,
            error
          );
        }
      }
    }

    // Final fallback: try to extract from any header that might contain the session_id
    if (!sessionId) {
      const allHeaders = Object.fromEntries(headersList.entries());
      console.log(`[SuccessPage] All headers:`, allHeaders);

      // Look for session_id in any header value
      for (const [key, value] of Object.entries(allHeaders)) {
        if (value && value.includes("session_id=")) {
          const match = value.match(/session_id=([^&\s]+)/);
          if (match) {
            sessionId = match[1];
            console.log(
              `[SuccessPage] Found sessionId in header ${key}: ${sessionId}`
            );
            break;
          }
        }
      }
    }
  }

  let emailData: EmailMetadata | null = null;

  if (sessionId) {
    try {
      // Extract subdomain from host header
      const headersList = await headers();
      const host = headersList.get("host");
      let subdomain: string | undefined = undefined;
      if (host && host.endsWith("tryelevyn.com")) {
        const parts = host.split(".");
        if (parts.length >= 3) {
          subdomain = parts[0]; // e.g., "abcde"
        }
      }

      console.log(
        `[SuccessPage] Looking for order with sessionId: ${sessionId}, subdomain: ${subdomain}`
      );

      // Fetch order directly from database (same way as email logic)
      const order = await db.order.findFirst({
        where: {
          stripeCheckoutSessionId: sessionId,
          subdomain,
        },
        include: {
          items: true,
          siteOwner: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      });

      if (order) {
        console.log(`[SuccessPage] Found order ${order.id} in database`);

        // Helper function to format currency (same as in API route)
        const formatCurrency = (amount: number) =>
          `$${(amount / 100).toFixed(2)}`;

        const orderDate = new Date(order.createdAt).toLocaleDateString("en-US");

        // Filter out tax line items for products display
        const productItems = order.items.filter(
          (item) =>
            !(item.productName || "").toLowerCase().startsWith("sales tax")
        );

        // Build product rows HTML (same structure as email)
        const productRowsHtml = productItems
          .map((item) => {
            const eachPrice = formatCurrency(item.unitAmount);
            const lineTotal = formatCurrency(item.totalAmount);
            return `<tr>
                    <td style="padding:8px 0;">${item.productName}<br/><small>Qty: ${item.quantity}</small></td>
                    <td style="text-align:right;padding:8px 0;">${lineTotal}<br/><small>${eachPrice} each</small></td>
                  </tr>`;
          })
          .join("");

        emailData = {
          // Order details
          orderConfirmation: order.orderConfirmation,
          orderDate,
          status: "Paid",

          // Customer information
          customerInfo: {
            firstName: order.customerFirstName,
            lastName: order.customerLastName,
            email: order.customerEmail,
            phone: order.customerPhone,
          },

          // Shipping address
          shippingAddress: {
            line1: order.shippingAddressLine1,
            line2: order.shippingAddressLine2,
            city: order.shippingCity,
            state: order.shippingState,
            zipCode: order.shippingZipCode,
          },

          // Financial details (formatted)
          amounts: {
            subtotal: formatCurrency(order.subtotalAmount),
            tax: formatCurrency(order.taxAmount || 0),
            total: formatCurrency(order.totalAmount),
            subtotalRaw: order.subtotalAmount,
            taxRaw: order.taxAmount || 0,
            totalRaw: order.totalAmount,
          },

          // Product items
          items: productItems.map((item) => ({
            id: item.id,
            name: item.productName,
            description: item.productDescription,
            images: item.productImages,
            quantity: item.quantity,
            unitPrice: formatCurrency(item.unitAmount),
            lineTotal: formatCurrency(item.totalAmount),
            unitPriceRaw: item.unitAmount,
            lineTotalRaw: item.totalAmount,
          })),

          // HTML for email template
          productRowsHtml,

          // Full HTML content (same as checkout route)
          htmlContent: `
            <div style="font-family: Arial, sans-serif; max-width:600px; margin:0 auto;">
              <h2 style="color:#333;">Order Confirmation</h2>
              <p>Thanks for your purchase! Here are your order details.</p>

              <h3>Order Details</h3>
              <p><strong>Order Number:</strong> ${order.orderConfirmation}<br/>
                 <strong>Status:</strong> Paid<br/>
                 <strong>Order Date:</strong> ${orderDate}<br/>
                 <strong>Payment:</strong> Paid</p>

              <h3>Customer Information</h3>
              <p><strong>Name:</strong> ${order.customerFirstName} ${
            order.customerLastName
          }<br/>
                 <strong>Email:</strong> ${order.customerEmail}</p>

              <h3>Shipping Address</h3>
              <p>${order.shippingAddressLine1}${
            order.shippingAddressLine2 ? ", " + order.shippingAddressLine2 : ""
          }<br/>
                 ${order.shippingCity}, ${order.shippingState} ${
            order.shippingZipCode
          }</p>

              <h3>Order Items</h3>
              <table style="width:100%; border-collapse:collapse;">
                ${productRowsHtml}
              </table>

              <h3>Order Summary</h3>
              <p><strong>Subtotal:</strong> ${formatCurrency(
                order.subtotalAmount
              )}<br/>
                 <strong>Tax:</strong> ${formatCurrency(
                   order.taxAmount || 0
                 )}<br/>
                 <strong>Total:</strong> ${formatCurrency(
                   order.totalAmount
                 )}</p>
            </div>
          `,
        };

        console.log(
          `[SuccessPage] Successfully built email metadata for order: ${order.orderConfirmation}`
        );
      } else {
        console.error(
          `[SuccessPage] Order not found in database for sessionId: ${sessionId}, subdomain: ${subdomain}`
        );
      }
    } catch (error) {
      console.error(`[SuccessPage] Error fetching order from database:`, error);
    }
  }

  console.log(
    `[SuccessPage] Email data result:`,
    emailData ? "Success" : "Failed"
  );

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

        {emailData ? (
          <EmailMetadataDetails emailData={emailData} />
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
            <Link href="/">Continue Shopping</Link>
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
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen w-full">
          <div>Loading...</div>
        </div>
      }
    >
      <SuccessContent searchParams={searchParamsData} subdomain={subdomain} />
    </Suspense>
  );
}
