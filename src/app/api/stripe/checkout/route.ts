import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import { checkoutFormSchema } from "@/schemas/checkout"
import { getSiteOwnerInfo } from "@/lib/data/site"
import { db } from "@/lib/db"
import type { SecureCartItem } from '@/types/cart'
import sgMail from '@sendgrid/mail'
import { selectVariantImage } from "@/lib/variant-image-selector"

// Types for product data
interface ProductVariant {
  _key?: string;
  name?: string;
  dimensions?: Record<string, string>;
  price?: number;
  sku?: string;
}

interface ProductImage {
  src?: string;
  alt?: string;
  caption?: string;
}

interface ProductInventory {
  trackQuantity?: boolean;
  quantity?: number;
  variants?: Record<string, number>;
}

// Type for the product as returned from the database query
type DbProductWithSite = {
  id: string;
  title: string;
  description: string | null;
  basePrice: number;
  images: unknown;
  category: string;
  sku: string | null;
  available: boolean;
  variants?: unknown;
  site: {
    subdomain: string;
  };
}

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

const CATEGORY_TAX_CODE_MAP: Record<string, string> = {
  apparel: 'txcd_30011000',        // Clothing - General apparel (e.g. hoodie, shirt, jeans)
  accessories: 'txcd_30090000',    // Clothing - Accessories (e.g. jewelry, bags, hats)
  electronics: 'txcd_20030000',    // Electronics - General
  'home-garden': 'txcd_35010000',  // Home & Garden - General
  'sports-fitness': 'txcd_20080000', // Sporting Goods - General
  'books-media': 'txcd_10000000',  // Books - General
  'art-crafts': 'txcd_21010000',   // Art & Craft Supplies - General
  'beauty-health': 'txcd_31010000',// Health & Beauty - General
  'toys-games': 'txcd_40010000',   // Toys & Games - General
  other: 'txcd_99999999',          // General - Tangible Goods (Fallback)
};

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-06-30.basil",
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
        selectedOptions: (item.selectedOptions as Record<string, string> | undefined) || undefined,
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

    // console.log('Using Stripe Connect account:', siteOwnerInfo.stripeConnectAccountId, 'for subdomain:', subdomain)

    // Stripe Tax is now enabled on the platform account level
    const isStripeTaxEnabled = true
    // console.log(`Stripe Tax enabled on platform account for ${subdomain}: ${isStripeTaxEnabled}`)

    // Fetch and validate products from database
    const productIds = [...new Set(validCartItems.map(item => item.productId))]
    
    const products = await db.product.findMany({
      where: {
        id: { in: productIds },
        site: {
          subdomain: subdomain
        }
      },
      include: {
        site: {
          select: { subdomain: true }
        }
      }
    })

    // console.log(`Checkout API: Requested ${productIds.length} products, found ${products.length} valid products for subdomain ${subdomain}`)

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
      const product = products.find((p: DbProductWithSite) => p.id === cartItem.productId)
      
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

      // Handle both new multi-variant system and legacy single variant system
      if (cartItem.selectedOptions && Object.keys(cartItem.selectedOptions).length > 0) {
        // New multi-variant system - validate selected options and generate display name
        // console.log(`Processing selectedOptions for product ${cartItem.productId}:`, {
        //   selectedOptions: cartItem.selectedOptions,
        //   productVariants: (product.variants as ProductVariant[])?.map((v: ProductVariant) => ({ 
        //     _key: v._key, 
        //     name: v.name, 
        //     dimensions: v.dimensions 
        //   }))
        // });

        // Validate that all selected options exist as variants
        const isValid = cartItem.selectedOptions && product.variants ? 
          Object.entries(cartItem.selectedOptions).every(([dimensionName, selectedValue]) => 
            (product.variants as ProductVariant[])!.some((variant: ProductVariant) => 
              variant.dimensions && variant.dimensions[dimensionName] === selectedValue
            )
          ) : false;

        if (isValid) {
          // Generate display name from selected options
          variantName = Object.values(cartItem.selectedOptions).join(' - ');
          // For now, use base price since all variants have the same price in the simplified system
          effectivePrice = product.basePrice;
          
          // console.log(`Valid selectedOptions for ${cartItem.productId}:`, {
          //   selectedOptions: cartItem.selectedOptions,
          //   variantName,
          //   effectivePrice
          // });
        } else {
          console.warn(`Invalid selectedOptions for product ${cartItem.productId}:`, {
            selectedOptions: cartItem.selectedOptions,
            availableVariants: (product.variants as ProductVariant[])?.map((v: ProductVariant) => v.dimensions)
          });
          continue // Skip if options are invalid
        }
      } else if (cartItem.variantId && product.variants) {
        // Legacy system - find variant by variantId
        // console.log(`Looking for legacy variant ${cartItem.variantId} in product ${cartItem.productId}:`, {
        //   productVariants: (product.variants as ProductVariant[]).map((v: ProductVariant) => ({ 
        //     _key: v._key, 
        //     name: v.name, 
        //     price: v.price 
        //   })),
        //   searchingFor: cartItem.variantId,
        //   variantType: typeof cartItem.variantId
        // });
        
        // Try matching by _key first, then by name if _key is undefined
        const variant = (product.variants as ProductVariant[]).find((v: ProductVariant) => 
          v._key === cartItem.variantId || v.name === cartItem.variantId
        )
        if (variant) {
          if (variant.price) {
            effectivePrice = variant.price
          }
          variantName = variant.name || ''
          // console.log(`Legacy variant found: ${variant.name} with price ${variant.price}`);
        } else {
          console.warn(`Legacy variant ${cartItem.variantId} not found for product ${cartItem.productId}`)
          continue // Skip if variant doesn't exist
        }
      }

      // Select variant-specific image for Stripe
      const productImages = (product.images as ProductImage[]) || [];
      const selectedImage = selectVariantImage(
        productImages,
        cartItem.selectedOptions
      );
      
      // Use selected image if available, otherwise fall back to all product images
      const stripeImages = selectedImage?.src 
        ? [selectedImage.src]
        : productImages.map((img: ProductImage) => img.src as string).filter(Boolean);

      // Build Stripe line item using server-validated data
      const taxCode = CATEGORY_TAX_CODE_MAP[product.category] || 'txcd_99999999';
      console.log(`Stripe Tax Code for product '${product.title}' (category: '${product.category}'): ${taxCode}`);
      const lineItem = {
        price_data: {
          currency: 'usd',
          product_data: {
            name: product.title + (variantName ? ` - ${variantName}` : ''),
            description: product.description || undefined,
            images: stripeImages,
            tax_code: taxCode,
          },
          unit_amount: effectivePrice, // Use server-side price
          tax_behavior: 'exclusive' as const,
        },
        quantity: cartItem.quantity,
      }

      lineItems.push(lineItem)
      validatedCartTotal += effectivePrice * cartItem.quantity
    }

    // Log the line items being sent to Stripe
    // console.log('Line items for Stripe Checkout:', JSON.stringify(lineItems, null, 2));

    if (lineItems.length === 0) {
      return NextResponse.json(
        { error: "No valid cart items found" },
        { status: 400 }
      )
    }

    // Stripe Tax is handled automatically by the platform account
    // const taxAmount = 0 // Will be calculated by Stripe Tax
    const totalWithTax = validatedCartTotal // Will be updated by Stripe Tax

    // Validate total cart item quantities against inventory before creating the order
    const productVariantTotals: Record<string, number> = {};
    for (const cartItem of validCartItems) {
      const key = cartItem.productId + '__' + (cartItem.selectedOptions ? Object.values(cartItem.selectedOptions).join('-') : '');
      productVariantTotals[key] = (productVariantTotals[key] || 0) + cartItem.quantity;
    }
    for (const cartItem of validCartItems) {
      const product = products.find((p: DbProductWithSite) => p.id === cartItem.productId);
      if (!product) continue;
      let inventory: unknown = product.inventory;
      if (typeof inventory === "string") {
        try {
          inventory = JSON.parse(inventory) as ProductInventory;
        } catch {
          continue;
        }
      }
      const typedInventory = inventory as ProductInventory;
      if (!typedInventory || typedInventory.trackQuantity === false) continue;
      let available = 0;
      if (product.hasVariants && typedInventory.variants && cartItem.selectedOptions) {
        const variantKey = Object.values(cartItem.selectedOptions).join("-");
        available = typedInventory.variants[variantKey] ?? 0;
      } else {
        available = typedInventory.quantity ?? 0;
      }
      const key = cartItem.productId + '__' + (cartItem.selectedOptions ? Object.values(cartItem.selectedOptions).join('-') : '');
      if (productVariantTotals[key] > available) {
        return NextResponse.json({
          error: `Requested quantity for ${product.title} exceeds available stock (${available})`,
          productId: product.id,
        }, { status: 400 });
      }
    }

    // Calculate application fee
    const defaultFeeRate = siteOwnerInfo.hasPrepaid ? 0.15 : 0.65;
    const applicationFeeRate =
      typeof siteOwnerInfo.transactionFeePercent === "number"
        ? siteOwnerInfo.transactionFeePercent / 100
        : defaultFeeRate;
    const applicationFeeAmount = Math.round(totalWithTax * applicationFeeRate);

    // console.log(
    //   `User ${siteOwnerInfo.userId} (${subdomain}) hasPrepaid: ${
    //     siteOwnerInfo.hasPrepaid
    //   }, custom fee: ${
    //     siteOwnerInfo.transactionFeePercent
    //   }%, final fee rate: ${
    //     applicationFeeRate * 100
    //   }%, fee amount: $${applicationFeeAmount / 100}`
    // );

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
          create: lineItems.map((item: LocalLineItem, idx: number) => {
            // Find the cart item and product for this line item
            const cartItem = validCartItems[idx];
            const product = products.find((p: DbProductWithSite) => p.id === cartItem.productId);
            let sku = product?.sku || null;
            // If variant, try to get variant SKU
            if (product?.variants && (cartItem.variantId || cartItem.selectedOptions)) {
              let variant = null;
              if (cartItem.variantId) {
                variant = (product.variants as ProductVariant[]).find((v: ProductVariant) => v._key === cartItem.variantId || v.name === cartItem.variantId);
              } else if (cartItem.selectedOptions) {
                const selectedOptions = cartItem.selectedOptions || {};
                variant = (product.variants as ProductVariant[]).find((v: ProductVariant) => {
                  return v.dimensions && Object.entries(selectedOptions).every(([k, vOpt]) => v.dimensions![k] === vOpt);
                });
              }
              if (variant && variant.sku) sku = variant.sku;
            }
            return {
              productName: item.price_data.product_data.name,
              productDescription: item.price_data.product_data.description || null,
              productImages: item.price_data.product_data.images || [],
              unitAmount: item.price_data.unit_amount,
              quantity: item.quantity,
              totalAmount: item.price_data.unit_amount * item.quantity,
              sku,
              status: 'PENDING', // Set status to PENDING on creation
            };
          })
        }
      }
    })

    // --- INVENTORY UPDATE LOGIC ---
    // (Removed: Inventory will now be decremented in the webhook after payment is confirmed)

    // Create the customer **on the platform account** (no stripeAccount param)
    const customer = await stripe.customers.create({
      email: validatedCustomerInfo.email,
      name: `${validatedCustomerInfo.firstName} ${validatedCustomerInfo.lastName}`,
      phone: validatedCustomerInfo.phone || undefined,
      shipping: {
        name: `${validatedCustomerInfo.firstName} ${validatedCustomerInfo.lastName}`,
        address: {
          line1: validatedCustomerInfo.addressLine1,
          line2: validatedCustomerInfo.addressLine2 || undefined,
          city: validatedCustomerInfo.city,
          state: validatedCustomerInfo.state,
          postal_code: validatedCustomerInfo.zipCode,
          country: 'US', // TODO: Make dynamic if multi-country shipping is supported
        },
      },
      metadata: {
        orderId: order.id,
        subdomain,
      },
    })

    // Create checkout session using the site owner's Stripe Connect account
    const returnUrl = `${request.headers.get("origin")}/checkout/success?session_id={CHECKOUT_SESSION_ID}`
    
    const sessionConfig: Record<string, unknown> = {
      ui_mode: "embedded",
      line_items: lineItems,
      mode: "payment",
      payment_method_types: ["card"],
      return_url: returnUrl,
      payment_intent_data: {
        // Run the charge on behalf of the seller but keep it on the platform account
        on_behalf_of: siteOwnerInfo.stripeConnectAccountId,
        application_fee_amount: applicationFeeAmount,
        // Transfer net proceeds to the seller's connected account
        transfer_data: {
          destination: siteOwnerInfo.stripeConnectAccountId,
        },
        // Remove shipping from here to allow automatic tax
      },
      // Use the created customer with pre-filled shipping
      customer: customer.id,
      customer_update: {
        shipping: 'auto',
      },
      // Keep billing address collection so users can still choose "billing same as shipping"
      billing_address_collection: 'required',
      // Add shipping options but don't collect shipping address since it's pre-populated in customer
      shipping_options: [
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            fixed_amount: {
              amount: 0, // Free shipping
              currency: 'usd',
            },
            display_name: 'Free shipping',
            tax_behavior: 'exclusive',
            // delivery_estimate: {
            //   minimum: {
            //     unit: 'business_day',
            //     value: 5,
            //   },
            //   maximum: {
            //     unit: 'business_day',
            //     value: 7,
            //   },
            // },
          },
        },
      ],
      metadata: {
        subdomain,
        orderConfirmation,
        orderId: order.id,
        stripeAccountId: siteOwnerInfo.stripeConnectAccountId,
        customerFirstName: validatedCustomerInfo.firstName,
        customerLastName: validatedCustomerInfo.lastName,
        customerPhone: validatedCustomerInfo.phone || "",
        isStripeTaxEnabled: isStripeTaxEnabled.toString(),
        customerId: customer.id, // Store customer ID for reference
      },
      shipping_address_collection: {
        allowed_countries: ['US'],
      },
    }

    // Enable automatic tax on platform account
    sessionConfig.automatic_tax = { enabled: true, liability: { type: 'self' } }
    // console.log('Using Stripe automatic tax calculation on platform account')
    
    // After sessionConfig is built, log it:
    // console.log('Stripe Checkout Session Config:', JSON.stringify(sessionConfig, null, 2));

    // Create the Checkout Session on the PLATFORM account; no stripeAccount param is passed.
    const session = await stripe.checkout.sessions.create(sessionConfig)

    // Update order with Stripe session ID
    await db.order.update({
      where: { id: order.id },
      data: { stripeCheckoutSessionId: session.id }
    })

    // console.log(`Created secure checkout session for ${lineItems.length} validated items, total: $${totalWithTax/100}`)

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
