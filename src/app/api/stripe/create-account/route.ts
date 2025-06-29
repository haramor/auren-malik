import { getCurrentUser } from "@/lib/session";
import { stripe } from "@/lib/stripe";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Invalid user" }, { status: 403 });
    }

    const { email, id } = user;

    const account = await stripe.accounts.create({
      // @ts-expect-error: Controller doesn't appear to be defined in the Stripe types.
      controller: {
        stripe_dashboard: {
          type: "none",
        },
      },
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
      country: "US",
      default_currency: "usd",
      email,
      metadata: {
        userId: id,
      },
    });

    return NextResponse.json({ account: account.id }, { status: 200 });
  } catch (error) {
    console.error("Error creating a Stripe account:", error);
    return NextResponse.json({ error }, { status: 500 });
  }
}
