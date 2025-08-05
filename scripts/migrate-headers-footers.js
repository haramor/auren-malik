import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function migrateHeadersAndFooters(options = {}) {
  const { dryRun = false } = options;
  
  console.log(`Starting ${dryRun ? 'DRY RUN' : 'REAL'} migration of headers and footers to site level...`);
  
  try {
    // Get all sites
    const sites = await prisma.site.findMany({
      include: {
        pages: {
          where: {
            isHomePage: true
          }
        }
      }
    });

    console.log(`Found ${sites.length} sites to process`);

    let updatedCount = 0;
    let skippedCount = 0;

    for (const site of sites) {
      // Skip sites that already have header/footer at site level
      if (site.header || site.footer) {
        console.log(`Site ${site.subdomain}: Already has site-level header/footer, skipping...`);
        skippedCount++;
        continue;
      }

      if (!site.pages || site.pages.length === 0) {
        console.log(`Site ${site.id} (${site.subdomain}) has no home page, skipping...`);
        skippedCount++;
        continue;
      }

      const homePage = site.pages[0];
      const sections = homePage.sections || [];

      // Find header section (look for various header types)
      const headerSection = sections.find(section => 
        section._type === 'header' ||
        section._type === 'fashionHeader' ||
        section._type === 'skincareHeader' ||
        section._type === 'fitnessHeader' ||
        section._type === 'performanceHeader' ||
        section._type === 'taviHeader' ||
        section._type === 'minimalistHeader' ||
        section._type === 'drinksHeader'
      );

      // Find footer section (look for various footer types)
      const footerSection = sections.find(section =>
        section._type === 'footer' ||
        section._type === 'fashionFooter' ||
        section._type === 'skincareFooter' ||
        section._type === 'fitnessFooter' ||
        section._type === 'performanceFooter' ||
        section._type === 'taviFooter' ||
        section._type === 'minimalistFooter' ||
        section._type === 'drinksFooter'
      );

      // Only update if we found header or footer sections
      if (headerSection || footerSection) {
        console.log(`Site ${site.subdomain}: Found ${headerSection ? 'header' : 'no header'} and ${footerSection ? 'footer' : 'no footer'}`);

        if (!dryRun) {
          try {
            // Use transaction for atomicity
            await prisma.$transaction(async (tx) => {
              // Update the site with header and footer
              await tx.site.update({
                where: { id: site.id },
                data: {
                  header: headerSection || null,
                  footer: footerSection || null
                }
              });

              // Remove header and footer sections from the home page
              const filteredSections = sections.filter(section => {
                const isHeader = section._type === 'header' ||
                  section._type === 'fashionHeader' ||
                  section._type === 'skincareHeader' ||
                  section._type === 'fitnessHeader' ||
                  section._type === 'performanceHeader' ||
                  section._type === 'taviHeader' ||
                  section._type === 'minimalistHeader' ||
                  section._type === 'drinksHeader';

                const isFooter = section._type === 'footer' ||
                  section._type === 'fashionFooter' ||
                  section._type === 'skincareFooter' ||
                  section._type === 'fitnessFooter' ||
                  section._type === 'performanceFooter' ||
                  section._type === 'taviFooter' ||
                  section._type === 'minimalistFooter' ||
                  section._type === 'drinksFooter';

                return !isHeader && !isFooter;
              });

              // Update the home page without header and footer sections
              await tx.page.update({
                where: { id: homePage.id },
                data: {
                  sections: filteredSections
                }
              });
            });

            updatedCount++;
            console.log(`✓ Migrated ${site.subdomain}`);
          } catch (error) {
            console.error(`✗ Failed to migrate ${site.subdomain}:`, error.message);
            // Continue with other sites instead of failing completely
          }
        } else {
          updatedCount++;
          console.log(`[DRY RUN] Would migrate ${site.subdomain}`);
        }
      } else {
        console.log(`Site ${site.subdomain}: No header or footer sections found`);
        skippedCount++;
      }
    }

    console.log(`\n${dryRun ? 'DRY RUN ' : ''}Migration completed!`);
    console.log(`- Sites ${dryRun ? 'that would be ' : ''}updated: ${updatedCount}`);
    console.log(`- Sites skipped: ${skippedCount}`);

  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the migration
if (import.meta.url === `file://${process.argv[1]}`) {
  // Check for dry-run flag
  const isDryRun = process.argv.includes('--dry-run');
  
  migrateHeadersAndFooters({ dryRun: isDryRun })
    .then(() => {
      console.log('Migration script completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration script failed:', error);
      process.exit(1);
    });
}

export { migrateHeadersAndFooters }; 