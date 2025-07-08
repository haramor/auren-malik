import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { NextResponse } from "next/server";
import Stripe from "stripe";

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

      // Check if this order used Stripe Tax or manual tax
      const isStripeTaxEnabled = session.metadata?.isStripeTaxEnabled === 'true'

      if (isStripeTaxEnabled) {
        // Stripe Tax was used - get tax from session details
        if (session.total_details && session.total_details.amount_tax) {
          taxAmount = session.total_details.amount_tax
          totalAmount = session.amount_total || (order.subtotalAmount + taxAmount)
          console.log(`Stripe Tax used - Tax: ${taxAmount}, Total: ${totalAmount}`)
        } else if (session.payment_intent) {
          // Fallback to payment intent if session doesn't have tax details
          try {
            const paymentIntent = await stripe.paymentIntents.retrieve(
              session.payment_intent as string,
              session.metadata?.stripeAccountId ? { stripeAccount: session.metadata.stripeAccountId } : {}
            )
            
            if (paymentIntent.amount_received > order.subtotalAmount) {
              taxAmount = paymentIntent.amount_received - order.subtotalAmount
              totalAmount = paymentIntent.amount_received
            }
            console.log(`Stripe Tax (from payment intent) - Tax: ${taxAmount}, Total: ${totalAmount}`)
          } catch (error) {
            console.error("Error retrieving payment intent:", error)
          }
        }
      } else {
        // Manual 8% tax was used - tax is already included in the order total
        if (session.amount_total) {
          totalAmount = session.amount_total
          taxAmount = totalAmount - order.subtotalAmount
          console.log(`Manual tax used - Tax: ${taxAmount}, Total: ${totalAmount}`)
        }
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
      break
    }

    case "payment_intent.succeeded": {
      const paymentIntent = data as Stripe.PaymentIntent
      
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
