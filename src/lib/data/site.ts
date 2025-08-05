import { db } from "@/lib/db";

/**
 * Get the user ID and Stripe Connect account ID for a site by subdomain
 */
export async function getSiteOwnerInfo(subdomain: string) {
  try {
    // console.log('Fetching site info for subdomain:', subdomain);
    
    // Get the site and its owner from PostgreSQL
    const site = await db.site.findFirst({
      where: { subdomain },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            stripeConnectAccountId: true,
            transactionFeePercent: true,
            hasPrepaid: true,
          }
        }
      }
    });

    // console.log('Site from database:', site);

    if (!site) {
      throw new Error(`Site not found for subdomain: ${subdomain}`);
    }

    if (!site.user) {
      throw new Error(`Site owner not found for subdomain: ${subdomain}`);
    }

    // console.log('User from database:', site.user);

    return {
      userId: site.user.id,
      userName: site.user.name,
      userEmail: site.user.email,
      stripeConnectAccountId: site.user.stripeConnectAccountId,
      transactionFeePercent: site.user.transactionFeePercent,
      hasPrepaid: site.user.hasPrepaid,
      siteId: site.id,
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
