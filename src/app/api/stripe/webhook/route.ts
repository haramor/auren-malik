import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import sgMail from '@sendgrid/mail';

sgMail.setApiKey(process.env.SENDGRID_API_KEY!)

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const rawBody = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      rawBody,
      signature!,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: unknown) {
    if (err instanceof Error) {
      console.error("Error verifying webhook signature:", err.message);
      return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
    }
    console.error("Error verifying webhook signature:", err);
    return new NextResponse("Webhook Error", { status: 400 });
  }

  const data = event.data.object;

  // https://docs.stripe.com/api/checkout/sessions

  switch (event.type) {
    case "account.updated": {
      const account = data as Stripe.Account;
      if (account.details_submitted && account.metadata?.userId) {
        await db.user.update({
          where: {
            id: account.metadata.userId,
          },
          data: {
            stripeConnectAccountId: account.id,
          },
        });
      }
      break;
    }

    case "checkout.session.completed": {
      const session = data as Stripe.Checkout.Session
      
      // Extract connected account ID from metadata (set during checkout session creation)
      const connectedAccountId = session.metadata?.stripeAccountId;
      if (connectedAccountId) {
        console.log(`Connected account for this session: ${connectedAccountId}`);
        // Use connectedAccountId for any business logic that needs to know the destination account
      } else {
        console.warn("No connected account ID found in session metadata");
      }
      
      console.log("Checkout session completed:", session.id)
      
      // Get the order confirmation from metadata
      const orderConfirmation = session.metadata?.orderConfirmation
      const orderId = session.metadata?.orderId
      
      if (!orderConfirmation && !orderId) {
        console.error("No order confirmation or order ID found in session metadata")
        break
      }

      // Find the order
      const order = await db.order.findFirst({
        where: orderConfirmation 
          ? { orderConfirmation }
          : { id: orderId! }
      })

      if (!order) {
        console.error(`Order not found for confirmation: ${orderConfirmation || orderId}`)
        break
      }

      // Get payment intent details to capture tax amount
      let taxAmount = 0
      let totalAmount = order.subtotalAmount

      // Stripe Tax is now handled on the platform account level
      if (session.total_details && session.total_details.amount_tax) {
        taxAmount = session.total_details.amount_tax
        totalAmount = session.amount_total || (order.subtotalAmount + taxAmount)
        console.log(`Platform Stripe Tax used - Tax: ${taxAmount}, Total: ${totalAmount}`)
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
          console.log(`Platform Stripe Tax (from payment intent) - Tax: ${taxAmount}, Total: ${totalAmount}`)
        } catch (error) {
          console.error("Error retrieving payment intent:", error)
        }
      } else if (session.amount_total) {
        // Fallback: calculate tax from total amount
        totalAmount = session.amount_total
        taxAmount = totalAmount - order.subtotalAmount
        console.log(`Platform tax calculated from total - Tax: ${taxAmount}, Total: ${totalAmount}`)
      }

      // Update order status to PAID
      await db.order.update({
        where: { id: order.id },
        data: {
          status: "PAID",
          paidAt: new Date(),
          stripePaymentIntentId: session.payment_intent as string,
          taxAmount,
          totalAmount,
        }
      })

      console.log(`Order ${order.orderConfirmation} marked as PAID`)

      // Send confirmation email to the customer after successful payment
      try {
        const formatCurrency = (amount: number) => `$${(amount / 100).toFixed(2)}`;
        const orderDate = new Date().toLocaleDateString('en-US');

        // Get order items for email
        const orderItems = await db.orderItem.findMany({
          where: { orderId: order.id }
        });

        const productRowsHtml = orderItems
          .map((item) => {
            const eachPrice = formatCurrency(item.unitAmount);
            const lineTotal = formatCurrency(item.totalAmount);
            return `<tr>
                      <td style="padding:8px 0;">${item.productName}<br/><small>Qty: ${item.quantity}</small></td>
                      <td style="text-align:right;padding:8px 0;">${lineTotal}<br/><small>${eachPrice} each</small></td>
                    </tr>`;
          })
          .join('');

        const htmlContent = `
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
                <td style="text-align:right;padding:8px 0;">${formatCurrency(taxAmount)}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;"><strong>Total</strong></td>
                <td style="text-align:right;padding:8px 0;"><strong>${formatCurrency(totalAmount)}</strong></td>
              </tr>
            </table>

            <p style="margin-top:24px;">If you have any questions, simply reply to this email.</p>
          </div>
        `;

        const msg = {
          to: order.customerEmail,
          from: process.env.SENDGRID_FROM_EMAIL || 'no-reply@yourdomain.com',
          subject: `Order Confirmation - ${order.orderConfirmation}`,
          html: htmlContent,
        };

        await sgMail.send(msg);
        console.log('Order confirmation email sent to', order.customerEmail);
      } catch (emailError) {
        console.error('Error sending order confirmation email:', emailError);
      }
      break
    }

    case "payment_intent.succeeded": {
      const paymentIntent = data as Stripe.PaymentIntent
      
      // Extract connected account ID from on_behalf_of or transfer_data.destination
      const connectedAccountId = paymentIntent.on_behalf_of || paymentIntent.transfer_data?.destination;
      if (connectedAccountId) {
        console.log(`Connected account for this payment intent: ${connectedAccountId}`);
        // Use connectedAccountId for any business logic that needs to know the destination account
      } else {
        console.warn("No connected account ID found in payment intent");
      }
      
      console.log("Payment intent succeeded:", paymentIntent.id)
      
      // Update order if it exists (backup to checkout.session.completed)
      const order = await db.order.findFirst({
        where: { stripePaymentIntentId: paymentIntent.id }
      })

      if (order && order.status === "PENDING") {
        await db.order.update({
          where: { id: order.id },
          data: {
            status: "PAID",
            paidAt: new Date(),
          }
        })
        console.log(`Order ${order.orderConfirmation} marked as PAID via payment_intent.succeeded`)
      }
      break
    }

    case "payment_intent.payment_failed": {
      const paymentIntent = data as Stripe.PaymentIntent
      
      console.log("Payment intent failed:", paymentIntent.id)
      
      // Log failed payment for order
      const order = await db.order.findFirst({
        where: { stripePaymentIntentId: paymentIntent.id }
      })

      if (order) {
        console.log(`Payment failed for order ${order.orderConfirmation}`)
        // You might want to add a FAILED status to your OrderStatus enum in the future
      }
      break
    }

    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  return NextResponse.json({ received: true });
}
