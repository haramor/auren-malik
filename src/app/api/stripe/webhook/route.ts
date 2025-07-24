import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { appendOrderToSheet } from "@/lib/googleSheets";
import { extractProductAttributesWithVariants } from "@/lib/product-attribute-extractor";
import sgMail from '@sendgrid/mail';
import { OrderStatus, Prisma } from "@prisma/client";

// Types for order and inventory data
interface OrderWithItems {
  id: string;
  orderConfirmation: string;
  status: string;
  paidAt?: Date | null;
  createdAt: Date;
  customerFirstName: string;
  customerLastName: string;
  customerEmail: string;
  shippingAddressLine1: string;
  shippingAddressLine2?: string | null;
  shippingCity: string;
  shippingState: string;
  shippingZipCode: string;
  subtotalAmount: number;
  taxAmount?: number | null;
  totalAmount: number;
  subdomain: string;
  customerPhone?: string | null;
  shippedAt?: Date | null;
  items: OrderItem[];
}

interface ProductInventory {
  trackQuantity?: boolean;
  quantity?: number;
  variants?: Record<string, number>;
}

// Configure SendGrid
sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

/**
 * Stripe Webhook Handler
 * 
 * This webhook handles various Stripe events including payment confirmations.
 * 
 * DUPLICATE PREVENTION STRATEGY:
 * - Uses the order's `paidAt` field as a flag to track if the order has been processed
 * - Checks `order.status ===PAID && order.paidAt` before processing
 * - Order status updates and email sending (with duplicate prevention)
 * - Logs all duplicate attempts for debugging purposes
 * 
 * This prevents duplicate processing when Stripe sends multiple webhook events
 * for the same payment (which can happen due to retries, network issues, etc.)
 */

// Helper function to format currency
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount / 100);
}

// Helper function to send order confirmation email
async function sendOrderConfirmationEmail(order: OrderWithItems) {
  try {
    const orderDate = new Date(order.createdAt).toLocaleDateString('en-US');
    
    // Filter out tax line items for products display
    const productItems = order.items.filter(
      (item: OrderItem) => !(item.productName || "").toLowerCase().startsWith("sales tax")
    );

    // Build product rows HTML
    const productRowsHtml = productItems.map((item: OrderItem) => {
      const eachPrice = formatCurrency(item.unitAmount);
      const lineTotal = formatCurrency(item.totalAmount);
      return `<tr>
                <td style="padding:8px 0">${item.productName}<br/><small>Qty: ${item.quantity}</small></td>
                <td style="text-align:right;padding:8px 0;">${lineTotal}<br/><small>${eachPrice} each</small></td>
              </tr>`;
    }).join('');

    const emailHtml = `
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
        <p>${order.shippingAddressLine1}${order.shippingAddressLine2 ? ', ' + order.shippingAddressLine2 : ''}, ${order.shippingCity}, ${order.shippingState} ${order.shippingZipCode}</p>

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

        <p style="margin-top:24;">If you have any questions, simply reply to this email.</p>
      </div>
    `;

    const msg = {
      to: order.customerEmail,
      from: process.env.SENDGRID_FROM_EMAIL || 'team@auren.co',
      subject: `Order Confirmation - ${order.orderConfirmation}`,
      html: emailHtml,
    };

    await sgMail.send(msg);
    // console.log(`Order confirmation email sent to ${order.customerEmail} for order ${order.orderConfirmation}`);
  } catch (_error) {
    // console.error('Failed to send order confirmation email:', error);
    // Don't throw error - we don't want email failures to break the webhook
  }
}

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const body = await request.text();

  let event: Stripe.Event;

  // Try platform webhook secret first, then Connect webhook secret
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature!,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (_err: unknown) {
    // If platform secret fails, try Connect secret
    try {
      event = stripe.webhooks.constructEvent(
        body,
        signature!,
        process.env.STRIPE_CONNECT_WEBHOOK_SECRET!
      );
      // console.log("Webhook verified with Connect secret - this is a Connect event");
    } catch (_connectErr: unknown) {
      // console.error("Webhook signature verification failed with both secrets:", err, connectErr);
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }
  }

  // console.log(`Processing webhook event: ${event.type} (ID: ${event.id})`);

  const data = event.data.object;

  // https://docs.stripe.com/api/checkout/sessions

  switch (event.type) {
    case "checkout.session.completed": {
      const session = data as Stripe.Checkout.Session
      
      // Extract connected account ID from metadata (set during checkout session creation)
      const connectedAccountId = session.metadata?.stripeAccountId;
      if (connectedAccountId) {
        // console.log(`Connected account for this session: ${connectedAccountId}`);
        // Use connectedAccountId for any business logic that needs to know the destination account
      } else {
        // console.warn("No connected account ID found in session metadata");
      }
      
      // console.log("Checkout session completed:", session.id)
      
      // Get the order confirmation from metadata
      const orderConfirmation = session.metadata?.orderConfirmation
      const orderId = session.metadata?.orderId
      
      if (!orderConfirmation && !orderId) {
        // console.error("No order confirmation or order ID found in session metadata")
        break
      }

      // Find the order
      const order = await db.order.findFirst({
        where: orderConfirmation 
          ? { orderConfirmation }
          : { id: orderId! },
        include: { items: true, siteOwner: true }
      })

      if (!order) {
        // console.error(`Order not found for confirmation: ${orderConfirmation || orderId}`)
        break
      }

      // Check if order was already paid to prevent duplicate processing
      const wasAlreadyPaid = order.status === "PAID" && order.paidAt;
      
      // console.log(`Processing order ${order.orderConfirmation} (Status: ${order.status}, Paid: ${order.paidAt ? 'Yes' : 'No'})`);
      
      if (wasAlreadyPaid) {
        // console.log(`Order ${order.orderConfirmation} was already paid at ${order.paidAt}, skipping duplicate processing for webhook event ${event.id}`);
      }

      // Get payment intent details to capture tax amount
      let taxAmount = 0
      let totalAmount = order.subtotalAmount

      // Stripe Tax is now handled on the platform account level
      if (session.total_details && session.total_details.amount_tax) {
        taxAmount = session.total_details.amount_tax
        totalAmount = session.amount_total || (order.subtotalAmount + taxAmount)
        // console.log(`Platform Stripe Tax used - Tax: ${taxAmount}, Total: ${totalAmount}`)
      } else if (session.payment_intent) {
        // Fallback to payment intent if session doesn't have tax details
        try {
          const paymentIntent = await stripe.paymentIntents.retrieve(
            session.payment_intent as string
          )
          
          if (paymentIntent.amount_received > order.subtotalAmount) {
            taxAmount = paymentIntent.amount_received - order.subtotalAmount
            totalAmount = paymentIntent.amount_received
          }
          // console.log(`Platform Stripe Tax (from payment intent) - Tax: ${taxAmount}, Total: ${totalAmount}`)
        } catch (_error) {
          // console.error("Error retrieving payment intent:", error)
        }
      } else if (session.amount_total) {
        // Fallback: calculate tax from total amount
        totalAmount = session.amount_total
        taxAmount = totalAmount - order.subtotalAmount
        // console.log(`Platform tax calculated from total - Tax: ${taxAmount}, Total: ${totalAmount}`)
      }

      // Update order status to PAID (only if not already paid)
      const existingOrder = await db.order.findFirst({
        where: { id: order.id },
        include: { items: true, siteOwner: true }
      });
      if (!existingOrder) {
        throw new Error(`Order ${order.id} not found`);
      }

      let orderForExport = existingOrder;
      if (!wasAlreadyPaid) {
        orderForExport = await db.order.update({
          where: { id: order.id },
          data: {
            status: OrderStatus.PAID,
            paidAt: new Date(),
            stripePaymentIntentId: session.payment_intent as string,
            taxAmount,
            totalAmount,
          },
          include: { items: true, siteOwner: true },
        });

        // Update order items status separately
        await db.orderItem.updateMany({
          where: { orderId: order.id },
          data: {
            status: OrderStatus.PAID,
          } as Prisma.OrderItemUpdateManyMutationInput,
        });

        // Refresh order with updated items
        const updatedOrder = await db.order.findFirst({
          where: { id: order.id },
          include: { items: true, siteOwner: true }
        });
        if (!updatedOrder) {
          throw new Error(`Order ${order.id} not found after update`);
        }
        orderForExport = updatedOrder;

        // console.log(`Order ${order.orderConfirmation} marked as PAID`)
        
        // --- UPDATE TRANSFER TO EXCLUDE TAX ---
        // Calculate the amount that should go to the influencer (excluding tax)
        const transferAmount = orderForExport.subtotalAmount; // Only product price, no tax
        console.log(`Updating transfer for order ${order.orderConfirmation}: Total: ${totalAmount}, Tax: ${taxAmount}, Transfer to influencer: ${transferAmount}`);
        
        try {
          // Get the payment intent to update the transfer
          const paymentIntent = await stripe.paymentIntents.retrieve(
            session.payment_intent as string
          );
          
          // Calculate platform fee using user settings
          let platformFeeRate = 0.65; // Default
          if (orderForExport.siteOwner && typeof orderForExport.siteOwner.transactionFeePercent === 'number') {
            platformFeeRate = orderForExport.siteOwner.transactionFeePercent / 100;
          } else if (orderForExport.siteOwner && orderForExport.siteOwner.hasPrepaid) {
            platformFeeRate = 0.15;
          }
          const platformFee = Math.round(orderForExport.subtotalAmount * platformFeeRate);
          const influencerAmount = orderForExport.subtotalAmount - platformFee;
          // Get destination from payment intent or session metadata
          const destination = (paymentIntent.transfer_data?.destination && typeof paymentIntent.transfer_data.destination === 'string') 
            ? paymentIntent.transfer_data.destination 
            : session.metadata?.stripeAccountId;
          
          if (destination) {
            // Get the latest charge for this payment intent
            const charges = await stripe.charges.list({
              payment_intent: paymentIntent.id,
              limit: 1
            });
            
            if (charges.data && charges.data.length > 0) {
              // Create transfer to exclude tax
              await stripe.transfers.create({
                amount: influencerAmount, // Only subtotal (product price), no tax
                currency: 'usd',
                destination: destination,
                source_transaction: charges.data[0].id,
                metadata: {
                  orderId: order.id,
                  orderConfirmation: order.orderConfirmation,
                  excludedTax: taxAmount.toString(),
                }
              });
              console.log(`Transfer created successfully for order ${order.orderConfirmation} to ${destination}`);
            }
          } else {
            console.warn(`No transfer destination found for order ${order.orderConfirmation}`);
          }
        } catch (transferError) {
          console.error(`Failed to create transfer for order ${order.orderConfirmation}:`, transferError);
          // Don't throw - order processing should continue even if transfer creation fails
        }

        // --- INVENTORY DECREMENT LOGIC ---
        for (const item of orderForExport.items as OrderItem[]) {
          // Find the product in the database by productId
          if (!item.productId) continue;
          const product = await db.product.findFirst({ where: { id: item.productId } });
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
          if (product.hasVariants && item.variantId && typedInventory.variants) {
            // Variant product: use variantId as key if possible
            const variantKey = item.variantId;
            if (typedInventory.variants[variantKey] !== undefined) {
              typedInventory.variants[variantKey] = Math.max(0, typedInventory.variants[variantKey] - (item.quantity || 1));
              // console.log(`[WEBHOOK INVENTORY] Product ${product.id} Variant ${variantKey}: decremented by ${item.quantity}`);
            }
          } else if (typeof typedInventory.quantity === "number") {
            // Simple product
            typedInventory.quantity = Math.max(0, typedInventory.quantity - (item.quantity || 1));
            // console.log(`[WEBHOOK INVENTORY] Product ${product.id} decremented by ${item.quantity}`);
          }
          // Save updated inventory
          await db.product.update({ where: { id: product.id }, data: { inventory: typedInventory as unknown as any } }); // eslint-disable-line @typescript-eslint/no-explicit-any
        }
        // Email sending removed to prevent duplicates
        // Order status updates only
        // Send order confirmation email (only for newly paid orders)
        await sendOrderConfirmationEmail(orderForExport);
      } else {
        // console.log(`Order ${order.orderConfirmation} was already paid, skipping duplicate processing`)
        // Order already includes items from the initial query
        orderForExport = order
      }

      // --- Google Sheets Integration ---
      const subdomain = orderForExport.subdomain || "default"
      try {
        for (const item of orderForExport.items as OrderItem[]) {
          // Extract the first product image URL from the productImages array
          const firstProductImage = item.productImages && item.productImages.length > 0 
            ? item.productImages[0] 
            : "";
          
          // Extract color and size from product name using our attribute extractor
          const { color, size } = extractProductAttributesWithVariants(
            item.productName || ""
          );
          
          const orderRow = {
            orderNumber: orderForExport.id || orderForExport.orderConfirmation,
            firstName: orderForExport.customerFirstName || "",
            lastName: orderForExport.customerLastName || "",
            productNumber: item.productName || "",
            sku: item.sku || "",
            color: color,
            size: size,
            quantityOrdered: item.quantity || 1,
            shippingAddress: `${orderForExport.shippingAddressLine1}${orderForExport.shippingAddressLine2 ? ", " + orderForExport.shippingAddressLine2 : ""}, ${orderForExport.shippingCity}, ${orderForExport.shippingState}`,
            country: "US",
            postalCode: orderForExport.shippingZipCode || "",
            phoneNumber: orderForExport.customerPhone || "",
            email: orderForExport.customerEmail || "",
            courier: "",
            trackingNumber: "",
            shippingStatus: "",
            estimatedShipDate: orderForExport.shippedAt ? orderForExport.shippedAt.toISOString() : "",
            productImage: firstProductImage,
          };
          await appendOrderToSheet(subdomain, orderRow);
        }
        // console.log(`Order exported to Google Sheet for subdomain: ${subdomain}`)
      } catch (_sheetErr) {
        // console.error("Failed to export order to Google Sheets:", sheetErr)
        
        // Provide specific guidance for common issues
        // if ((sheetErr as any).code === 403) {
        //   console.error("GOOGLE SHEETS PERMISSIONS ERROR: The service account does not have permission to create spreadsheets.")
        //   console.error("SOLUTION: Either set up a shared Google Drive folder or enable domain-wide delegation.")
        //   console.error("1. Create a shared folder in Google Drive")
        //   console.error("2. Share the folder with the service account email")
        //   console.error("3. Set GOOGLE_DRIVE_PARENT_FOLDER_ID environment variable to the folder ID")
        //   console.error("4. Alternatively, enable domain-wide delegation for the service account")
        // }
        
        // Log order details for manual processing as fallback
        // console.log("ORDER DETAILS FOR MANUAL PROCESSING:")
        // console.log(`Subdomain: ${subdomain}`)
        // console.log(`Order: ${orderForExport.orderConfirmation || orderForExport.id}`)
        // console.log(`Customer: ${orderForExport.customerFirstName} ${orderForExport.customerLastName}`)
        // console.log(`Email: ${orderForExport.customerEmail}`)
        // console.log(`Items: ${(orderForExport.items as OrderItem[]).map(item => `${item.productName} (qty: ${item.quantity})`).join(", ")}`)
      }
      // --- End Google Sheets Integration ---

      break
    }

    case "payment_intent.succeeded": {
      const paymentIntent = data as Stripe.PaymentIntent
      
      // Extract connected account ID from on_behalf_of or transfer_data.destination
      const connectedAccountId = paymentIntent.on_behalf_of || paymentIntent.transfer_data?.destination;
      if (connectedAccountId) {
        // console.log(`Connected account for this payment intent: ${connectedAccountId}`);
        // Use connectedAccountId for any business logic that needs to know the destination account
      } else {
        // console.warn("No connected account ID found in payment intent");
      }
      
      // console.log("Payment intent succeeded:", paymentIntent.id)
      
      // Update order if it exists (backup to checkout.session.completed)
      const order = await db.order.findFirst({
        where: { stripePaymentIntentId: paymentIntent.id },
        include: { items: true },
      })

      if (!order) {
        // console.warn(`No order found for payment intent ${paymentIntent.id}`)
        break
      }

      if (order.status === "PENDING") {
        await db.order.update({
          where: { id: order.id },
          data: {
            status: "PAID",
            paidAt: new Date(),
          },
          include: { items: true },
        })
        // console.log(`Order ${order.orderConfirmation} marked as PAID via payment_intent.succeeded`)
      } else {
        // console.log(`Order ${order.orderConfirmation} already marked as PAID`)
      }

      // Google Sheets integration moved to checkout.session.completed for better reliability
 
      break
    }

    case "payment_intent.payment_failed": {
      const paymentIntent = data as Stripe.PaymentIntent
      
      // console.log("Payment intent failed:", paymentIntent.id)
      
      // Log failed payment for order
      const order = await db.order.findFirst({
        where: { stripePaymentIntentId: paymentIntent.id }
      })

      if (order) {
        // console.log(`Payment failed for order ${order.orderConfirmation}`)
        // You might want to add a FAILED status to your OrderStatus enum in the future
      }
      break
    }

    default:
      // console.log(`Unhandled event type ${event.type}`);
  }

  return NextResponse.json({ received: true });
}

type OrderItem = { 
  productName: string; 
  quantity: number; 
  sku?: string | null; 
  productImages: string[];
  productId?: string; // Added productId
  variantId?: string; // Added variantId
  unitAmount: number;
  totalAmount: number;
};
