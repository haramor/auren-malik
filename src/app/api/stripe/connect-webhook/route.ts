import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { NextResponse } from "next/server";
import Stripe from "stripe";

/**
 * Stripe Connect Webhook Handler
 * 
 * This webhook handles Stripe Connect account creation events.
 * Only processes account.updated events when details are submitted.
 */

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const body = await request.text();

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature!,
      process.env.STRIPE_CONNECT_WEBHOOK_SECRET!
    );
  } catch (err : unknown) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // console.log(`Processing webhook event: ${event.type} (ID: ${event.id})`);

  const data = event.data.object;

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
        // console.log(`Updated user ${account.metadata.userId} with Stripe Connect account ${account.id}`);
      }
      break;
    }

    default:
      // console.log(`Unhandled event type ${event.type}`);
  }

  return NextResponse.json({ received: true });
}
