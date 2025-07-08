import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: NextRequest) {
  console.log(`[API /orders] GET request received for URL: ${request.url}`);
  try {
    const { searchParams } = new URL(request.url)
    const orderConfirmation = searchParams.get("orderConfirmation")
    const sessionId = searchParams.get("session_id")
    const format = searchParams.get("format") // New parameter for email-style formatting
    console.log(`[API /orders] Searching with params:`, { orderConfirmation, sessionId, format });

    if (!orderConfirmation && !sessionId) {
      console.error("[API /orders] Request is missing required 'orderConfirmation' or 'session_id' query parameter.");
      return NextResponse.json(
        { error: "Order confirmation or session ID is required" },
        { status: 400 }
      )
    }

    // Find the order by confirmation number or session ID
    const where = orderConfirmation 
      ? { orderConfirmation }
      : { stripeCheckoutSessionId: sessionId! };

    console.log(`[API /orders] Querying database with criteria:`, where);
    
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

    console.log(`[API /orders] Found order ${order.id}. Preparing and returning success response.`);

    // Helper function to format currency (same as in checkout route)
    const formatCurrency = (amount: number) => `$${(amount / 100).toFixed(2)}`;

    // If email format is requested, return data structure matching the email template
    if (format === "email") {
      const orderDate = new Date(order.createdAt).toLocaleDateString('en-US');
      
      // Filter out tax line items for products display
      const productItems = order.items.filter(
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
        orderConfirmation: order.orderConfirmation,
        orderDate,
        status: "Paid",
        
        // Customer information
        customerInfo: {
          firstName: order.customerFirstName,
          lastName: order.customerLastName,
          email: order.customerEmail,
          phone: order.customerPhone
        },
        
        // Shipping address
        shippingAddress: {
          line1: order.shippingAddressLine1,
          line2: order.shippingAddressLine2,
          city: order.shippingCity,
          state: order.shippingState,
          zipCode: order.shippingZipCode
        },
        
        // Financial details (formatted)
        amounts: {
          subtotal: formatCurrency(order.subtotalAmount),
          tax: formatCurrency(order.taxAmount || 0),
          total: formatCurrency(order.totalAmount),
          subtotalRaw: order.subtotalAmount,
          taxRaw: order.taxAmount || 0,
          totalRaw: order.totalAmount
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
            <p><strong>Order Number:</strong> ${order.orderConfirmation}<br/>
               <strong>Status:</strong> Paid<br/>
               <strong>Order Date:</strong> ${orderDate}<br/>
               <strong>Payment:</strong> Paid</p>

            <h3>Customer Information</h3>
            <p><strong>Name:</strong> ${order.customerFirstName} ${order.customerLastName}<br/>
               <strong>Email:</strong> ${order.customerEmail}</p>

            <h3>Shipping Address</h3>
            <p>${order.shippingAddressLine1}${order.shippingAddressLine2 ? ', ' + order.shippingAddressLine2 : ''}<br/>
               ${order.shippingCity}, ${order.shippingState} ${order.shippingZipCode}</p>

            <h3>Order Items</h3>
            <table width="100%" style="border-collapse:collapse;">
              ${productRowsHtml}
              <tr><td colspan="2" style="border-top:1px solid #e5e5e5;"></td></tr>
              <tr>
                <td style="padding:8px 0;"><strong>Subtotal</strong></td>
                <td style="text-align:right;padding:8px 0;">${formatCurrency(order.subtotalAmount)}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;"><strong>Tax</strong></td>
                <td style="text-align:right;padding:8px 0;">${formatCurrency(order.taxAmount || 0)}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;"><strong>Total</strong></td>
                <td style="text-align:right;padding:8px 0;"><strong>${formatCurrency(order.totalAmount)}</strong></td>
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
      id: order.id,
      orderConfirmation: order.orderConfirmation,
      status: order.status,
      fulfillmentStatus: order.fulfillmentStatus,
      subtotalAmount: order.subtotalAmount,
      taxAmount: order.taxAmount,
      totalAmount: order.totalAmount,
      applicationFeeAmount: order.applicationFeeAmount,
      customerEmail: order.customerEmail,
      customerFirstName: order.customerFirstName,
      customerLastName: order.customerLastName,
      customerPhone: order.customerPhone,
      shippingAddress: {
        line1: order.shippingAddressLine1,
        line2: order.shippingAddressLine2,
        city: order.shippingCity,
        state: order.shippingState,
        zipCode: order.shippingZipCode,
      },
      items: order.items.map(item => ({
        id: item.id,
        productName: item.productName,
        productDescription: item.productDescription,
        productImages: item.productImages,
        unitAmount: item.unitAmount,
        quantity: item.quantity,
        totalAmount: item.totalAmount,
      })),
      siteOwner: order.siteOwner,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      paidAt: order.paidAt,
      shippedAt: order.shippedAt,
      deliveredAt: order.deliveredAt,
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
