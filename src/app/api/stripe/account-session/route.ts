import { stripe } from "@/lib/stripe";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { account } = body;

    if (!account) {
      return NextResponse.json(
        { error: "Missing Stripe account when creating session" },
        { status: 400 }
      );
    }

    const accountSession = await stripe.accountSessions.create({
      account,
      components: {
        account_onboarding: { enabled: true },
        // @ts-expect-error Not covered by Stripe types for some reason
        payments: {
          enabled: true,
        },
        documents: {
          enabled: true,
        },
        payouts: {
          enabled: true,
        },
        balances: {
          enabled: true,
        },
        notification_banner: {
          enabled: true,
        },
        tax_settings: {
          enabled: true,
        },
        tax_registrations: {
          enabled: true,
        },
        account_management: {
          enabled: true,
        },
      },
    });

    return NextResponse.json(
      { client_secret: accountSession.client_secret },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "An error occurred when calling the Stripe API to create an account session:",
      error
    );
    return NextResponse.json({ error }, { status: 500 });
  }
}
