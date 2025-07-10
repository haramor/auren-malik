import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import { checkoutFormSchema } from "@/schemas/checkout"
import { getSiteOwnerInfo } from "@/lib/data/site"
import { db } from "@/lib/db"
import { serverSanityClient } from '@/lib/sanity'
import type { SecureCartItem } from '@/types/cart'
import sgMail from '@sendgrid/mail'

// Local line item type reflecting the structure we build for Stripe
type LocalLineItem = {
  price_data: {
    currency: string
    product_data: {
      name: string
      description?: string
      images?: string[]
    }
    unit_amount: number
    tax_behavior: 'exclusive'
  }
  quantity: number
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-05-28.basil",
})

sgMail.setApiKey(process.env.SENDGRID_API_KEY!)

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { customerInfo, cartItems, subdomain } = body

    // Validate customer info
    const validatedCustomerInfo = checkoutFormSchema.parse(customerInfo)

    // Validate cart items structure
    if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
      return NextResponse.json(
        { error: "Cart is empty" },
        { status: 400 }
      )
    }

    // Validate that cart items have the expected structure (SecureCartItem)
    const validCartItems: SecureCartItem[] = cartItems.map((item: Record<string, unknown>) => {
      if (!item.productId || typeof item.quantity !== 'number' || item.quantity <= 0) {
        throw new Error(`Invalid cart item: ${JSON.stringify(item)}`)
      }
      return {
        productId: item.productId as string,
        variantId: (item.variantId as string | undefined) || undefined,
        quantity: item.quantity as number,
        timestamp: (item.timestamp as string | undefined) || new Date().toISOString(),
      }
    })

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

    // Check if Stripe Tax is enabled for this connected account
    let isStripeTaxEnabled = false
    try {
      const account = await stripe.accounts.retrieve(siteOwnerInfo.stripeConnectAccountId)
      // Check if tax capability is available (indicates Stripe Tax is set up)
      isStripeTaxEnabled = account.capabilities?.tax_reporting_us_1099_k === 'active' || 
                          account.capabilities?.tax_reporting_us_1099_misc === 'active' ||
                          Boolean(account.settings?.dashboard?.display_name && account.country === 'US')
      
      // More reliable check: try to retrieve tax settings
      try {
        const taxSettings = await stripe.tax.settings.retrieve({
          stripeAccount: siteOwnerInfo.stripeConnectAccountId
        })
        isStripeTaxEnabled = taxSettings.status === 'active'
      } catch (_taxError) {
        // If tax settings can't be retrieved, Stripe Tax is not enabled
        isStripeTaxEnabled = false
      }
    } catch (error) {
      console.warn('Could not check Stripe Tax status, defaulting to manual tax:', error)
      isStripeTaxEnabled = false
    }

    console.log(`Stripe Tax enabled for ${subdomain}: ${isStripeTaxEnabled}`)

    // Fetch and validate products from database
    const productIds = [...new Set(validCartItems.map(item => item.productId))]
    
    const query = `*[_type == "product" && _id in $productIds && siteId->subdomain == $subdomain] {
      _id,
      title,
      description,
      basePrice,
      "images": images[]{
        src,
        alt,
        caption
      },
      category,
      sku,
      available,
      hasVariants,
      variants,
      variantName,
      "siteId": siteId._ref,
      "subdomain": siteId->subdomain,
      _createdAt,
      _updatedAt
    }`

    const products = await serverSanityClient.fetch(query, { productIds, subdomain })

    console.log(`Checkout API: Requested ${productIds.length} products, found ${products.length} valid products for subdomain ${subdomain}`)

    if (products.length === 0) {
      return NextResponse.json(
        { error: "No valid products found for this site" },
        { status: 400 }
      )
    }

    // Build validated line items using server-side product data
    const lineItems: LocalLineItem[] = []
    let validatedCartTotal = 0

    for (const cartItem of validCartItems) {
      const product = products.find((p: { _id: string }) => p._id === cartItem.productId)
      
      if (!product) {
        console.warn(`Product ${cartItem.productId} not found or doesn't belong to site ${subdomain}`)
        continue // Skip invalid products
      }

      if (!product.available) {
        console.warn(`Product ${cartItem.productId} is not available`)
        continue // Skip unavailable products
      }

      // Determine the correct price (variant price or base price)
      let effectivePrice = product.basePrice
      let variantName = ''

      if (cartItem.variantId && product.variants) {
        console.log(`Looking for variant ${cartItem.variantId} in product ${cartItem.productId}:`, {
          productVariants: product.variants.map((v: { _key?: string; name?: string; price?: number }) => ({ 
            _key: v._key, 
            name: v.name, 
            price: v.price 
          })),
          searchingFor: cartItem.variantId,
          variantType: typeof cartItem.variantId
        });
        
        // Try matching by _key first, then by name if _key is undefined
        const variant = product.variants.find((v: { _key?: string; name?: string; price?: number }) => 
          v._key === cartItem.variantId || v.name === cartItem.variantId
        )
        if (variant) {
          if (variant.price) {
            effectivePrice = variant.price
          }
          variantName = variant.name || ''
          console.log(`Variant found: ${variant.name} with price ${variant.price}`);
        } else {
          console.warn(`Variant ${cartItem.variantId} not found for product ${cartItem.productId}`)
          continue // Skip if variant doesn't exist
        }
      }

      // Build Stripe line item using server-validated data
      const lineItem = {
        price_data: {
          currency: 'usd',
          product_data: {
            name: product.title + (variantName ? ` - ${variantName}` : ''),
            description: product.description || undefined,
            images: product.images?.map((img: { src?: string }) => img.src as string).filter(Boolean) || [],
          },
          unit_amount: effectivePrice, // Use server-side price
          tax_behavior: 'exclusive' as const,
        },
        quantity: cartItem.quantity,
      }

      lineItems.push(lineItem)
      validatedCartTotal += effectivePrice * cartItem.quantity
    }

    if (lineItems.length === 0) {
      return NextResponse.json(
        { error: "No valid cart items found" },
        { status: 400 }
      )
    }

    // Add manual tax if Stripe Tax is not enabled
    let taxAmount = 0
    if (!isStripeTaxEnabled) {
      taxAmount = Math.round(validatedCartTotal * 0.08) // 8% tax
      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: 'Sales Tax (8%)',
            description: 'State and local sales tax',
          },
          unit_amount: taxAmount,
          tax_behavior: 'exclusive',
        },
        quantity: 1,
      } as LocalLineItem)
      console.log(`Added manual 8% tax: $${taxAmount/100}`)
    }

    const totalWithTax = validatedCartTotal + taxAmount

    // Calculate application fee
    const applicationFeeRate = siteOwnerInfo.hasPrepaid ? 0.15 : 0.65;
    const applicationFeeAmount = Math.round(totalWithTax * applicationFeeRate); // 15% or 65% fee

    console.log(`User ${siteOwnerInfo.userId} (${subdomain}) hasPrepaid: ${siteOwnerInfo.hasPrepaid}, fee rate: ${applicationFeeRate * 100}%, fee amount: $${applicationFeeAmount/100}`);

    // Generate unique order confirmation
    const orderConfirmation = crypto.randomUUID()

    // Create order in database with PENDING status using validated data
    const order = await db.order.create({
      data: {
        orderConfirmation,
        subtotalAmount: validatedCartTotal,
        applicationFeeAmount,
        totalAmount: totalWithTax,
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
          create: lineItems.map((item) => ({
            productName: item.price_data.product_data.name,
            productDescription: item.price_data.product_data.description || null,
            productImages: item.price_data.product_data.images || [],
            unitAmount: item.price_data.unit_amount,
            quantity: item.quantity,
            totalAmount: item.price_data.unit_amount * item.quantity,
          }))
        }
      }
    })

    // Send confirmation email to the customer
    const formatCurrency = (amount: number) => `$${(amount / 100).toFixed(2)}`;

    const orderDate = new Date().toLocaleDateString('en-US');

    const productRowsHtml = lineItems
      .filter((li) => li.price_data.product_data.name !== 'Sales Tax (8%)')
      .map((li) => {
        const eachPrice = formatCurrency(li.price_data.unit_amount);
        const lineTotal = formatCurrency(li.price_data.unit_amount * li.quantity);
        return `<tr>
                  <td style="padding:8px 0;">${li.price_data.product_data.name}<br/><small>Qty: ${li.quantity}</small></td>
                  <td style="text-align:right;padding:8px 0;">${lineTotal}<br/><small>${eachPrice} each</small></td>
                </tr>`;
      })
      .join('');

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width:600px; margin:0 auto;">
        <h2 style="color:#333;">Order Confirmation</h2>
        <p>Thanks for your purchase! Here are your order details.</p>

        <h3>Order Details</h3>
        <p><strong>Order Number:</strong> ${orderConfirmation}<br/>
           <strong>Status:</strong> Paid<br/>
           <strong>Order Date:</strong> ${orderDate}<br/>
           <strong>Payment:</strong> Paid</p>

        <h3>Customer Information</h3>
        <p><strong>Name:</strong> ${validatedCustomerInfo.firstName} ${validatedCustomerInfo.lastName}<br/>
           <strong>Email:</strong> ${validatedCustomerInfo.email}</p>

        <h3>Shipping Address</h3>
        <p>${validatedCustomerInfo.addressLine1}${validatedCustomerInfo.addressLine2 ? ', ' + validatedCustomerInfo.addressLine2 : ''}<br/>
           ${validatedCustomerInfo.city}, ${validatedCustomerInfo.state} ${validatedCustomerInfo.zipCode}</p>

        <h3>Order Items</h3>
        <table width="100%" style="border-collapse:collapse;">
          ${productRowsHtml}
          <tr><td colspan="2" style="border-top:1px solid #e5e5e5;"></td></tr>
          <tr>
            <td style="padding:8px 0;"><strong>Subtotal</strong></td>
            <td style="text-align:right;padding:8px 0;">${formatCurrency(validatedCartTotal)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;"><strong>Tax</strong></td>
            <td style="text-align:right;padding:8px 0;">${formatCurrency(taxAmount)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;"><strong>Total</strong></td>
            <td style="text-align:right;padding:8px 0;"><strong>${formatCurrency(totalWithTax)}</strong></td>
          </tr>
        </table>

        <p style="margin-top:24px;">If you have any questions, simply reply to this email.</p>
      </div>
    `;

    const msg = {
      to: validatedCustomerInfo.email, // Customer's email
      from: process.env.SENDGRID_FROM_EMAIL || 'no-reply@yourdomain.com', // Verified sender
      subject: `Order Confirmation - ${orderConfirmation}`,
      html: htmlContent,
    };
    try {
      await sgMail.send(msg);
      console.log('Order confirmation email sent to', validatedCustomerInfo.email);
    } catch (emailError) {
      console.error('Error sending order confirmation email:', emailError);
    }

    // Create checkout session using the site owner's Stripe Connect account
    const returnUrl = `${request.headers.get("origin")}/sites/${subdomain}/checkout/success?session_id={CHECKOUT_SESSION_ID}`
    
    const sessionConfig: Record<string, unknown> = {
      ui_mode: "embedded",
      line_items: lineItems,
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: validatedCustomerInfo.email,
      return_url: returnUrl,
      payment_intent_data: {
        application_fee_amount: applicationFeeAmount, // 15% or 65% platform fee
      },
      metadata: {
        subdomain,
        orderConfirmation,
        orderId: order.id,
        stripeAccountId: siteOwnerInfo.stripeConnectAccountId,
        customerFirstName: validatedCustomerInfo.firstName,
        customerLastName: validatedCustomerInfo.lastName,
        customerPhone: validatedCustomerInfo.phone || "",
        isStripeTaxEnabled: isStripeTaxEnabled.toString(),
      },
    }

    // Only enable automatic tax if Stripe Tax is available
    if (isStripeTaxEnabled) {
      sessionConfig.automatic_tax = { enabled: true }
      console.log('Using Stripe automatic tax calculation')
    } else {
      console.log('Using manual 8% tax calculation')
    }
    
    const session = await stripe.checkout.sessions.create(sessionConfig, {
      stripeAccount: siteOwnerInfo.stripeConnectAccountId, // Use the site owner's Stripe Connect account
    })

    // Update order with Stripe session ID
    await db.order.update({
      where: { id: order.id },
      data: { stripeCheckoutSessionId: session.id }
    })

    console.log(`Created secure checkout session for ${lineItems.length} validated items, total: $${totalWithTax/100}`)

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
