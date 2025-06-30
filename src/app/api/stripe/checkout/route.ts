import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import { checkoutFormSchema } from "@/schemas/checkout"
import { getSiteOwnerInfo } from "@/lib/data/site"
import { db } from "@/lib/db"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-05-28.basil",
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { customerInfo, cart, subdomain } = body

    // Validate customer info
    const validatedCustomerInfo = checkoutFormSchema.parse(customerInfo)

    // Validate cart items
    if (!cart || !Array.isArray(cart) || cart.length === 0) {
      return NextResponse.json(
        { error: "Cart is empty" },
        { status: 400 }
      )
    }

    // Get the site owner information
    let siteOwnerInfo
    try {
      siteOwnerInfo = await getSiteOwnerInfo(subdomain)
    } catch (error) {
      console.error('Error getting site owner info:', error)
      return NextResponse.json(
        { error: "Site not found or owner not configured. Please check your site setup." },
        { status: 400 }
      )
    }
    
    if (!siteOwnerInfo?.stripeConnectAccountId) {
      return NextResponse.json(
        { error: "Site owner has not set up payment processing" },
        { status: 400 }
      )
    }

    console.log('Using Stripe Connect account:', siteOwnerInfo.stripeConnectAccountId, 'for subdomain:', subdomain)

    // Convert cart items to Stripe line items
    const lineItems = cart.map((item: any) => ({
      price_data: {
        currency: item.price_data.currency,
        product_data: {
          name: item.price_data.product_data.name,
          description: item.price_data.product_data.description || undefined,
          images: item.price_data.product_data.images || [],
        },
        unit_amount: item.unit_amount,
        tax_behavior: 'exclusive' as const, // Required for automatic tax computation
      },
      quantity: item.quantity,
    }))

    // Calculate amounts
    const subtotal = lineItems.reduce((total, item) => total + (item.price_data.unit_amount * item.quantity), 0)
    const applicationFeeAmount = Math.round(subtotal * 0.10) // 10% fee

    // Generate unique order confirmation
    const orderConfirmation = crypto.randomUUID()

    // Create order in database with PENDING status
    const order = await db.order.create({
      data: {
        orderConfirmation,
        subtotalAmount: subtotal,
        applicationFeeAmount,
        totalAmount: subtotal, // Will be updated with tax after payment
        customerEmail: validatedCustomerInfo.email,
        customerFirstName: validatedCustomerInfo.firstName,
        customerLastName: validatedCustomerInfo.lastName,
        customerPhone: validatedCustomerInfo.phone || null,
        shippingAddressLine1: validatedCustomerInfo.addressLine1,
        shippingAddressLine2: validatedCustomerInfo.addressLine2 || null,
        shippingCity: validatedCustomerInfo.city,
        shippingState: validatedCustomerInfo.state,
        shippingZipCode: validatedCustomerInfo.zipCode,
        subdomain,
        siteOwnerId: siteOwnerInfo.userId,
        items: {
          create: cart.map((item: any) => ({
            productName: item.price_data.product_data.name,
            productDescription: item.price_data.product_data.description || null,
            productImages: item.price_data.product_data.images || [],
            unitAmount: item.unit_amount,
            quantity: item.quantity,
            totalAmount: item.unit_amount * item.quantity,
          }))
        }
      }
    })

    // Create checkout session using the site owner's Stripe Connect account
    const isProduction = process.env.NODE_ENV === "production"
    const returnUrl = isProduction 
      ? `${request.headers.get("origin")}/checkout/success?session_id={CHECKOUT_SESSION_ID}`
      : `${request.headers.get("origin")}/sites/${subdomain}/checkout/success?session_id={CHECKOUT_SESSION_ID}`
    
    const session = await stripe.checkout.sessions.create({
      ui_mode: "embedded",
      line_items: lineItems,
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: validatedCustomerInfo.email,
      return_url: returnUrl,
      automatic_tax: { enabled: true },
      payment_intent_data: {
        application_fee_amount: applicationFeeAmount, // 10% platform fee
      },
      metadata: {
        subdomain,
        orderConfirmation,
        orderId: order.id,
        stripeAccountId: siteOwnerInfo.stripeConnectAccountId,
        customerFirstName: validatedCustomerInfo.firstName,
        customerLastName: validatedCustomerInfo.lastName,
        customerPhone: validatedCustomerInfo.phone || "",
      },
    }, {
      stripeAccount: siteOwnerInfo.stripeConnectAccountId, // Use the site owner's Stripe Connect account
    })

    // Update order with Stripe session ID
    await db.order.update({
      where: { id: order.id },
      data: { stripeCheckoutSessionId: session.id }
    })

    return NextResponse.json({ 
      client_secret: session.client_secret,
      orderConfirmation: order.orderConfirmation
    })
  } catch (error) {
    console.error("Error creating checkout session:", error)
    
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
