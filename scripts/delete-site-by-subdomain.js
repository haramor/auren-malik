import 'dotenv/config';
import { serverSanityClient } from '../src/lib/sanity.ts';

async function deleteSiteBySubdomain(subdomain) {
  // Query for the site with the given subdomain
  const site = await serverSanityClient.fetch(
    '*[_type == "site" && subdomain == $subdomain][0]{_id, subdomain, title}',
    { subdomain }
  );

  if (!site) {
    console.log(`No site found with subdomain "${subdomain}".`);
    return;
  }

  console.log(`Found site: ${site.title || site._id} (${site.subdomain})`);
  // Delete the site
  await serverSanityClient.delete(site._id);
  console.log(`Deleted site with subdomain "${subdomain}".`);
}

// Run the script
(async () => {
  try {
    await deleteSiteBySubdomain('cluely');
  } catch (err) {
    console.error('Error deleting site:', err);
    process.exit(1);
  }
})(); 

// npx tsx scripts/delete-site-by-subdomain.js