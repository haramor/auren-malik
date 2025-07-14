import { db } from "@/lib/db";
import { serverSanityClient } from "@/lib/sanity";

/**
 * Get the user ID and Stripe Connect account ID for a site by subdomain
 */
export async function getSiteOwnerInfo(subdomain: string) {
  try {
    console.log('Fetching site info for subdomain:', subdomain);
    
    // First, get the site and its userId from Sanity
    const site = await serverSanityClient.fetch(
      `*[_type == "site" && subdomain == $subdomain][0]{
        _id,
        userId,
        title,
        subdomain
      }`,
      { subdomain }
    );

    console.log('Site from Sanity:', site);

    if (!site || !site.userId) {
      throw new Error(`Site not found or has no owner for subdomain: ${subdomain}`);
    }

    console.log('Looking for user with ID:', site.userId);

    // Then, get the user's Stripe Connect account ID from the database
    const user = await db.user.findUnique({
      where: { id: site.userId },
      select: {
        id: true,
        name: true,
        email: true,
        stripeConnectAccountId: true,
        transactionFeePercent: true,
        hasPrepaid: true,
      },
    });

    console.log('User from database:', user);

    if (!user) {
      throw new Error(`Site owner not found in database for userId: ${site.userId}`);
    }

    return {
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      stripeConnectAccountId: user.stripeConnectAccountId,
      transactionFeePercent: user.transactionFeePercent,
      hasPrepaid: user.hasPrepaid,
      siteId: site._id,
      siteTitle: site.title,
    };
  } catch (error) {
    console.error('Error fetching site owner info:', error);
    throw error;
  }
}

/**
 * Get just the Stripe Connect account ID for a site by subdomain
 */
export async function getStripeAccountIdForSubdomain(subdomain: string): Promise<string | null> {
  try {
    const ownerInfo = await getSiteOwnerInfo(subdomain);
    return ownerInfo.stripeConnectAccountId;
  } catch (error) {
    console.error('Error fetching Stripe account ID for subdomain:', error);
    return null;
  }
}
