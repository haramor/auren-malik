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

  const data = event.data.object as any;

  // https://docs.stripe.com/api/checkout/sessions

  switch (event.type) {
    case "account.updated": {
      if (data.details_submitted) {
        await db.user.update({
          where: {
            id: data.metadata.userId,
          },
          data: {
            stripeConnectAccountId: data.id,
          },
        });
      }
      break;
    }

    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  return NextResponse.json({ received: true });
}
