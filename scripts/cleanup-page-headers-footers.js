const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function cleanupPageHeadersFooters() {
  console.log('🧹 Starting cleanup of page-level headers and footers...');
  
  try {
    // Get all pages
    const pages = await prisma.page.findMany({
      include: {
        site: true
      }
    });
    
    console.log(`📄 Found ${pages.length} pages to process`);
    
    let updatedPages = 0;
    let totalSectionsRemoved = 0;
    
    for (const page of pages) {
      const originalSections = page.sections || [];
      
      // Filter out header and footer sections
      const filteredSections = originalSections.filter(section => {
        const sectionType = section._type || '';
        const isHeader = sectionType.includes('header') || sectionType.includes('Header');
        const isFooter = sectionType.includes('footer') || sectionType.includes('Footer');
        
        if (isHeader || isFooter) {
          console.log(`🗑️ Removing ${sectionType} from page "${page.title}"`);
          return false;
        }
        return true;
      });
      
      const sectionsRemoved = originalSections.length - filteredSections.length;
      
      if (sectionsRemoved > 0) {
        // Update the page with filtered sections
        await prisma.page.update({
          where: { id: page.id },
          data: { sections: filteredSections }
        });
        
        updatedPages++;
        totalSectionsRemoved += sectionsRemoved;
        
        console.log(`✅ Updated page "${page.title}": removed ${sectionsRemoved} header/footer sections`);
      }
    }
    
    console.log('\n🎉 Cleanup completed!');
    console.log(`📊 Updated ${updatedPages} pages`);
    console.log(`🗑️ Removed ${totalSectionsRemoved} header/footer sections total`);
    
  } catch (error) {
    console.error('❌ Error during cleanup:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the cleanup
cleanupPageHeadersFooters()
  .then(() => {
    console.log('✅ Script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  }); 