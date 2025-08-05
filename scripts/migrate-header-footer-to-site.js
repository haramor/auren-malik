#!/usr/bin/env node

const { PrismaClient } = require('@prisma/client');

const db = new PrismaClient();

async function migrateHeaderFooterToSite() {
  console.log('🚀 Starting header/footer migration to site level...');

  try {
    // Get all sites with their pages
    const sites = await db.site.findMany({
      include: {
        pages: true,
      },
    });

    console.log(`📊 Found ${sites.length} sites to process`);

    for (const site of sites) {
      console.log(`\n🔍 Processing site: ${site.title} (${site.subdomain})`);
      
      let siteHeader = null;
      let siteFooter = null;
      let pagesUpdated = 0;

      // Find header and footer from the first page that has them
      for (const page of site.pages) {
        if (!page.sections) continue;
        
        const sections = Array.isArray(page.sections) ? page.sections : [];
        
        // Find header if we don't have one yet
        if (!siteHeader) {
          siteHeader = sections.find(section => 
            section._type && (
              section._type.includes('header') || 
              section._type.includes('Header')
            )
          );
        }
        
        // Find footer if we don't have one yet
        if (!siteFooter) {
          siteFooter = sections.find(section => 
            section._type && (
              section._type.includes('footer') || 
              section._type.includes('Footer')
            )
          );
        }
        
        // Break if we found both
        if (siteHeader && siteFooter) break;
      }

      // Update site with header and footer
      if (siteHeader || siteFooter) {
        console.log(`  📝 Updating site with:`, {
          header: siteHeader ? siteHeader._type : 'none',
          footer: siteFooter ? siteFooter._type : 'none'
        });

        await db.site.update({
          where: { id: site.id },
          data: {
            header: siteHeader,
            footer: siteFooter,
          },
        });
      }

      // Update all pages to remove header/footer sections since they'll be handled globally
      for (const page of site.pages) {
        if (!page.sections) continue;
        
        const sections = Array.isArray(page.sections) ? page.sections : [];
        const filteredSections = sections.filter(section => 
          !section._type || (
            !section._type.includes('header') && 
            !section._type.includes('Header') &&
            !section._type.includes('footer') && 
            !section._type.includes('Footer')
          )
        );

        // Only update if sections changed
        if (filteredSections.length !== sections.length) {
          await db.page.update({
            where: { id: page.id },
            data: {
              sections: filteredSections,
            },
          });
          pagesUpdated++;
        }
      }

      console.log(`  ✅ Updated ${pagesUpdated} pages for site ${site.subdomain}`);
    }

    console.log('\n🎉 Migration completed successfully!');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    await db.$disconnect();
  }
}

// Run the migration
if (require.main === module) {
  migrateHeaderFooterToSite()
    .then(() => {
      console.log('✅ Migration script completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Migration script failed:', error);
      process.exit(1);
    });
}

module.exports = { migrateHeaderFooterToSite }; 