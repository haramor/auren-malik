import { Suspense } from "react";
import { CheckCircle, Package, User, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import ClearCartEffect from "./clearCartEffect";

// type Order = {
//   id: string;
//   orderConfirmation: string;
//   status: string;
//   fulfillmentStatus: string;
//   subtotalAmount: number;
//   taxAmount: number | null;
//   totalAmount: number;
//   applicationFeeAmount: number;
//   customerFirstName: string;
//   customerLastName: string;
//   customerEmail: string;
//   customerPhone: string | null;
//   shippingAddress: {
//     line1: string;
//     line2: string | null;
//     city: string;
//     state: string;
//     zipCode: string;
//   };
//   items: Array<{
//     id: string;
//     productName: string;
//     productDescription: string | null;
//     productImages: string[];
//     unitAmount: number;
//     quantity: number;
//     totalAmount: number;
//   }>;
//   createdAt: string;
//   paidAt: string | null;
// };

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

// async function fetchOrder(sessionId: string): Promise<Order | null> {
//   console.log(`[SuccessPage] fetchOrder called with sessionId: ${sessionId}`);
//   if (!sessionId) {
//     console.error("[SuccessPage] No session_id provided to fetchOrder.");
//     return null;
//   }

//   try {
//     // When running locally, we need to use the full URL
//     const baseUrl =
//       process.env.NODE_ENV === "development"
//         ? "http://localhost:3000"
//         : process.env.NEXTAUTH_URL;

//     const response = await fetch(
//       `${baseUrl}/api/orders?session_id=${sessionId}`,
//       {
//         cache: "no-store",
//       }
//     );

//     console.log(`[SuccessPage] API response status: ${response.status}`);

//     if (!response.ok) {
//       const errorBody = await response.text();
//       console.error(
//         `[SuccessPage] Failed to fetch order. Status: ${response.status}, Body: ${errorBody}`
//       );
//       return null;
//     }

//     const order = await response.json();
//     console.log(
//       `[SuccessPage] Successfully fetched order data for order ID: ${order.id}`
//     );
//     return order;
//   } catch (error) {
//     console.error(
//       "[SuccessPage] A critical network or fetch error occurred:",
//       error
//     );
//     return null;
//   }
// }

async function fetchEmailMetadata(
  sessionId: string
): Promise<EmailMetadata | null> {
  console.log(
    `[SuccessPage] fetchEmailMetadata called with sessionId: ${sessionId}`
  );
  if (!sessionId) {
    console.error(
      "[SuccessPage] No session_id provided to fetchEmailMetadata."
    );
    return null;
  }

  try {
    // When running locally, we need to use the full URL
    const baseUrl =
      process.env.NODE_ENV === "development"
        ? "http://localhost:3000"
        : process.env.NEXTAUTH_URL;

    const apiUrl = `${baseUrl}/api/orders?session_id=${sessionId}&format=email`;
    console.log(`[SuccessPage] Making API call to: ${apiUrl}`);

    const response = await fetch(apiUrl, {
      cache: "no-store",
    });

    console.log(
      `[SuccessPage] Email metadata API response status: ${response.status}`
    );

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(
        `[SuccessPage] Failed to fetch email metadata. Status: ${response.status}, Body: ${errorBody}`
      );
      return null;
    }

    const emailData = await response.json();
    console.log(
      `[SuccessPage] Successfully fetched email metadata for order: ${emailData.orderConfirmation}`
    );
    return emailData;
  } catch (error) {
    console.error(
      "[SuccessPage] A critical network or fetch error occurred:",
      error
    );
    return null;
  }
}

// function formatCurrency(amount: number) {
//   return new Intl.NumberFormat("en-US", {
//     style: "currency",
//     currency: "USD",
//   }).format(amount / 100);
// }

// function OrderDetails({ order }: { order: Order }) {
//   return (
//     <div className="space-y-6">
//       <Card>
//         <CardHeader className="pt-4">
//           <CardTitle className="flex items-center gap-2">
//             <Package className="w-5 h-5" />
//             Order Details
//           </CardTitle>
//         </CardHeader>
//         <CardContent className="space-y-4 pb-4">
//           <div className="grid grid-cols-2 gap-4 text-sm">
//             <div>
//               <p className="text-gray-500">Order Number</p>
//               <p className="font-medium">{order.orderConfirmation}</p>
//             </div>
//             <div>
//               <p className="text-gray-500">Status</p>
//               <p className="font-medium capitalize">
//                 {order.status.toLowerCase()}
//               </p>
//             </div>
//             <div>
//               <p className="text-gray-500">Order Date</p>
//               <p className="font-medium">
//                 {new Date(order.createdAt).toLocaleDateString()}
//               </p>
//             </div>
//             <div>
//               <p className="text-gray-500">Payment</p>
//               <p className="font-medium text-green-600">
//                 {order.paidAt ? "Paid" : "Pending"}
//               </p>
//             </div>
//           </div>
//         </CardContent>
//       </Card>

//       <Card>
//         <CardHeader>
//           <CardTitle className="flex items-center gap-2 pt-4">
//             <User className="w-5 h-5" />
//             Customer Information
//           </CardTitle>
//         </CardHeader>
//         <CardContent className="space-y-3 text-sm pb-4">
//           <div>
//             <p className="text-gray-500">Name</p>
//             <p className="font-medium">
//               {order.customerFirstName} {order.customerLastName}
//             </p>
//           </div>
//           <div>
//             <p className="text-gray-500">Email</p>
//             <p className="font-medium">{order.customerEmail}</p>
//           </div>
//           {order.customerPhone && (
//             <div>
//               <p className="text-gray-500">Phone</p>
//               <p className="font-medium">{order.customerPhone}</p>
//             </div>
//           )}
//         </CardContent>
//       </Card>

//       <Card>
//         <CardHeader>
//           <CardTitle className="flex items-center gap-2 pt-4">
//             <MapPin className="w-5 h-5" />
//             Shipping Address
//           </CardTitle>
//         </CardHeader>
//         <CardContent className="text-sm pb-4">
//           <div className="space-y-1">
//             <p className="font-medium">{order.shippingAddress.line1}</p>
//             {order.shippingAddress.line2 && (
//               <p>{order.shippingAddress.line2}</p>
//             )}
//             <p>
//               {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
//               {order.shippingAddress.zipCode}
//             </p>
//           </div>
//         </CardContent>
//       </Card>

//       <Card>
//         <CardHeader>
//           <CardTitle className="pt-4">Order Items</CardTitle>
//         </CardHeader>
//         <CardContent className="space-y-4 pb-4">
//           {order.items
//             .filter(
//               (item) =>
//                 // Hide automatically-inserted tax line items
//                 !(item.productName || "").toLowerCase().startsWith("sales tax")
//             )
//             .map((item) => (
//               <div key={item.id} className="flex justify-between items-start">
//                 <div className="flex-1">
//                   <p className="font-medium">{item.productName}</p>
//                   {item.productDescription && (
//                     <p className="text-sm text-gray-500">
//                       {item.productDescription}
//                     </p>
//                   )}
//                   <p className="text-sm text-gray-500">
//                     Quantity: {item.quantity}
//                   </p>
//                 </div>
//                 <div className="text-right">
//                   <p className="font-medium">
//                     {formatCurrency(item.totalAmount)}
//                   </p>
//                   <p className="text-sm text-gray-500">
//                     {formatCurrency(item.unitAmount)} each
//                   </p>
//                 </div>
//               </div>
//             ))}

//           <Separator />

//           <div className="space-y-2">
//             <div className="flex justify-between text-sm">
//               <span>Subtotal</span>
//               <span>{formatCurrency(order.subtotalAmount)}</span>
//             </div>
//             {order.taxAmount && (
//               <div className="flex justify-between text-sm">
//                 <span>Tax</span>
//                 <span>{formatCurrency(order.taxAmount)}</span>
//               </div>
//             )}
//             <div className="flex justify-between font-medium">
//               <span>Total</span>
//               <span>{formatCurrency(order.totalAmount)}</span>
//             </div>
//           </div>
//         </CardContent>
//       </Card>
//     </div>
//   );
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
  subdomain,
}: {
  searchParams: { session_id?: string };
  subdomain: string;
}) {
  const sessionId = searchParams.session_id;
  console.log(`[SuccessPage] SuccessContent received sessionId: ${sessionId}`);
  console.log(`[SuccessPage] Full searchParams:`, searchParams);

  // Fetch email metadata which contains all the metadata used in the email
  const emailData = sessionId ? await fetchEmailMetadata(sessionId) : null;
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
