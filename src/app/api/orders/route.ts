import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: NextRequest) {
  console.log(`[API /orders] GET request received for URL: ${request.url}`);
  try {
    const { searchParams } = new URL(request.url)
    const orderConfirmation = searchParams.get("orderConfirmation")
    const sessionId = searchParams.get("session_id")
    console.log(`[API /orders] Searching with params:`, { orderConfirmation, sessionId });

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

    // Format the response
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
