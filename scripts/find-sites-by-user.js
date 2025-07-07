import 'dotenv/config';
import { createClient } from '@sanity/client';

// Create Sanity client directly for Node.js script
const serverSanityClient = createClient({
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
    apiVersion: '2024-01-01',
    token: process.env.SANITY_API_TOKEN,
    useCdn: false,
});

async function findSitesByUserId(userId) {
  if (!userId) {
    console.error('Usage: node scripts/find-sites-by-user.js <userId>');
    process.exit(1);
  }

  try {
    const sites = await serverSanityClient.fetch(
      '*[_type == "site" && userId == $userId]{_id, subdomain, title, userId}',
      { userId }
    );

    if (!sites || sites.length === 0) {
      console.log(`No sites found for userId "${userId}".`);
      return;
    }

    console.log(`Sites owned by userId "${userId}":`);
    for (const site of sites) {
      console.log(`- ${site.title || site._id} (subdomain: ${site.subdomain})`);
    }
  } catch (error) {
    console.error('Error fetching sites:', error);
  }
}

const userId = process.argv[2];
findSitesByUserId(userId);

// node scripts/find-sites-by-user.js <userId>