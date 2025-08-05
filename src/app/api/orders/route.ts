import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { stripe } from "@/lib/stripe"

export async function GET(request: NextRequest) {
  // console.log(`[API /orders] GET request received for URL: ${request.url}`);
  try {
    const { searchParams } = new URL(request.url)
    const orderConfirmation = searchParams.get("orderConfirmation")
    const sessionId = searchParams.get("session_id")
    const format = searchParams.get("format") // New parameter for email-style formatting
    // console.log(`[API /orders] Searching with params:`, { orderConfirmation, sessionId, format });

    // Extract subdomain from host header
    const host = request.headers.get("host");
    let subdomain: string | undefined = undefined;
    if (host && host.endsWith("auren.co")) {
      const parts = host.split(".");
      if (parts.length >= 3) {
        subdomain = parts[0]; // e.g., "abcde"
      }
    }

    if (!orderConfirmation && !sessionId) {
      console.error("[API /orders] Request is missing required 'orderConfirmation' or 'session_id' query parameter.");
      return NextResponse.json(
        { error: "Order confirmation or session ID is required" },
        { status: 400 }
      )
    }

    // Always include subdomain in the query if present
    const where = orderConfirmation 
      ? { orderConfirmation, subdomain }
      : { stripeCheckoutSessionId: sessionId!, subdomain };

    // console.log(`[API /orders] Querying database with criteria:`, where);
    
    const order = await db.order.findFirst({
      where,
      include: {
        items: true,
        siteOwner: {
          select: {
            name: true,
            email: true,
          }
        }
      }
    })

    if (!order) {
      console.error(`[API /orders] Order not found in database for query:`, where);
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      )
    }

    // --------------------------------------------------------------------
    // Fallback: If the order has no tax amount recorded yet, attempt to
    // retrieve the Checkout Session directly from Stripe (using the
    // provided session_id) to capture the tax and total amounts. This
    // scenario typically occurs when the success page is loaded before the
    // asynchronous `checkout.session.completed` webhook has finished
    // updating the database. By pulling the details here we can provide an
    // accurate summary immediately without waiting for the webhook.
    // --------------------------------------------------------------------

    let liveOrder = order;

    if ((order.taxAmount === null || order.taxAmount === 0) && sessionId) {
      try {
        const session = await stripe.checkout.sessions.retrieve(sessionId);

        // Strategy: Prefer the explicit tax breakdown, otherwise infer from
        // the difference between `amount_total` and `amount_subtotal`.
        const stripeTaxAmount = session.total_details?.amount_tax ??
          (typeof session.amount_total === "number" && typeof session.amount_subtotal === "number"
            ? session.amount_total - session.amount_subtotal
            : 0);

        if (stripeTaxAmount > 0) {
          const stripeTotalAmount = session.amount_total as number;

          // Persist the newly discovered values so subsequent requests don't
          // need to hit Stripe again.
          liveOrder = await db.order.update({
            where: { id: order.id },
            data: {
              taxAmount: stripeTaxAmount,
              totalAmount: stripeTotalAmount,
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

          // console.log(
          //   `[API /orders] Updated order ${order.id} with tax=${stripeTaxAmount} total=${stripeTotalAmount} from live Stripe session.`
          // );
        }
      } catch (stripeErr) {
        console.error(
          `[API /orders] Failed to retrieve Stripe session ${sessionId} for tax fallback:`,
          stripeErr
        );
      }
    }

    // console.log(`[API /orders] Found order ${order.id}. Preparing and returning success response.`);

    // Helper function to format currency (same as in checkout route)
    const formatCurrency = (amount: number) => `$${(amount / 100).toFixed(2)}`;

    // If email format is requested, return data structure matching the email template
    if (format === "email") {
      const orderDate = new Date(liveOrder.createdAt).toLocaleDateString('en-US');
      
      // Filter out tax line items for products display
      const productItems = liveOrder.items.filter(
        item => !(item.productName || "").toLowerCase().startsWith("sales tax")
      );

      // Build product rows HTML (same structure as email)
      const productRowsHtml = productItems.map(item => {
        const eachPrice = formatCurrency(item.unitAmount);
        const lineTotal = formatCurrency(item.totalAmount);
        return `<tr>
                  <td style="padding:8px 0;">${item.productName}<br/><small>Qty: ${item.quantity}</small></td>
                  <td style="text-align:right;padding:8px 0;">${lineTotal}<br/><small>${eachPrice} each</small></td>
                </tr>`;
      }).join('');

      const emailMetadata = {
        // Order details
        orderConfirmation: liveOrder.orderConfirmation,
        orderDate,
        status: "Paid",
        
        // Customer information
        customerInfo: {
          firstName: liveOrder.customerFirstName,
          lastName: liveOrder.customerLastName,
          email: liveOrder.customerEmail,
          phone: liveOrder.customerPhone
        },
        
        // Shipping address
        shippingAddress: {
          line1: liveOrder.shippingAddressLine1,
          line2: liveOrder.shippingAddressLine2,
          city: liveOrder.shippingCity,
          state: liveOrder.shippingState,
          zipCode: liveOrder.shippingZipCode
        },
        
        // Financial details (formatted)
        amounts: {
          subtotal: formatCurrency(liveOrder.subtotalAmount),
          tax: formatCurrency(liveOrder.taxAmount || 0),
          total: formatCurrency(liveOrder.totalAmount),
          subtotalRaw: liveOrder.subtotalAmount,
          taxRaw: liveOrder.taxAmount || 0,
          totalRaw: liveOrder.totalAmount
        },
        
        // Product items
        items: productItems.map(item => ({
          id: item.id,
          name: item.productName,
          description: item.productDescription,
          images: item.productImages,
          quantity: item.quantity,
          unitPrice: formatCurrency(item.unitAmount),
          lineTotal: formatCurrency(item.totalAmount),
          unitPriceRaw: item.unitAmount,
          lineTotalRaw: item.totalAmount
        })),
        
        // HTML for email template
        productRowsHtml,
        
        // Full HTML content (same as checkout route)
        htmlContent: `
          <div style="font-family: Arial, sans-serif; max-width:600px; margin:0 auto;">
            <h2 style="color:#333;">Order Confirmation</h2>
            <p>Thanks for your purchase! Here are your order details.</p>

            <h3>Order Details</h3>
            <p><strong>Order Number:</strong> ${liveOrder.orderConfirmation}<br/>
               <strong>Status:</strong> Paid<br/>
               <strong>Order Date:</strong> ${orderDate}<br/>
               <strong>Payment:</strong> Paid</p>

            <h3>Customer Information</h3>
            <p><strong>Name:</strong> ${liveOrder.customerFirstName} ${liveOrder.customerLastName}<br/>
               <strong>Email:</strong> ${liveOrder.customerEmail}</p>

            <h3>Shipping Address</h3>
            <p>${liveOrder.shippingAddressLine1}${liveOrder.shippingAddressLine2 ? ', ' + liveOrder.shippingAddressLine2 : ''}<br/>
               ${liveOrder.shippingCity}, ${liveOrder.shippingState} ${liveOrder.shippingZipCode}</p>

            <h3>Order Items</h3>
            <table width="100%" style="border-collapse:collapse;">
              ${productRowsHtml}
              <tr><td colspan="2" style="border-top:1px solid #e5e5e5;"></td></tr>
              <tr>
                <td style="padding:8px 0;"><strong>Subtotal</strong></td>
                <td style="text-align:right;padding:8px 0;">${formatCurrency(liveOrder.subtotalAmount)}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;"><strong>Tax</strong></td>
                <td style="text-align:right;padding:8px 0;">${formatCurrency(liveOrder.taxAmount || 0)}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;"><strong>Total</strong></td>
                <td style="text-align:right;padding:8px 0;"><strong>${formatCurrency(liveOrder.totalAmount)}</strong></td>
              </tr>
            </table>

            <p style="margin-top:24px;">If you have any questions, simply reply to this email.</p>
          </div>
        `
      };

      return NextResponse.json(emailMetadata);
    }

    // Default format (existing structure)
    const response = {
      id: liveOrder.id,
      orderConfirmation: liveOrder.orderConfirmation,
      status: liveOrder.status,
      fulfillmentStatus: liveOrder.fulfillmentStatus,
      subtotalAmount: liveOrder.subtotalAmount,
      taxAmount: liveOrder.taxAmount,
      totalAmount: liveOrder.totalAmount,
      applicationFeeAmount: liveOrder.applicationFeeAmount,
      customerEmail: liveOrder.customerEmail,
      customerFirstName: liveOrder.customerFirstName,
      customerLastName: liveOrder.customerLastName,
      customerPhone: liveOrder.customerPhone,
      shippingAddress: {
        line1: liveOrder.shippingAddressLine1,
        line2: liveOrder.shippingAddressLine2,
        city: liveOrder.shippingCity,
        state: liveOrder.shippingState,
        zipCode: liveOrder.shippingZipCode,
      },
      items: liveOrder.items.map(item => ({
        id: item.id,
        productName: item.productName,
        productDescription: item.productDescription,
        productImages: item.productImages,
        unitAmount: item.unitAmount,
        quantity: item.quantity,
        totalAmount: item.totalAmount,
        status: item.status, // Include status in API response
      })),
      siteOwner: liveOrder.siteOwner,
      createdAt: liveOrder.createdAt,
      updatedAt: liveOrder.updatedAt,
      paidAt: liveOrder.paidAt,
      shippedAt: liveOrder.shippedAt,
      deliveredAt: liveOrder.deliveredAt,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("[API /orders] An internal server error occurred:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
