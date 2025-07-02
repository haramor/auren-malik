import 'dotenv/config';
import { serverSanityClient } from '../src/lib/sanity';

async function findSitesByUserId(userId) {
  if (!userId) {
    console.error('Usage: node scripts/find-sites-by-user.js <userId>');
    process.exit(1);
  }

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
}

const userId = process.argv[2];
findSitesByUserId(userId); 

// node scripts/find-sites-by-user.js <userId>