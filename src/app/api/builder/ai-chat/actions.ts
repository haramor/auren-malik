import { db } from '@/lib/db';
import { createSection, getTemplate } from '@/builder/utils';
import { invalidateSiteCache } from '@/lib/cache';
import type { Section, SectionType } from '@/types/builder';

// Response interface
export interface AIChatResponse {
  reply: string;
  actions?: Array<{
    type: 'update_section' | 'add_section' | 'delete_section' | 'move_section' | 'update_site' | 'update_page';
    target?: string;
    data?: unknown;
    sourceIndex?: number;
    targetIndex?: number;
  }>;
  thinking?: string; // Add thinking output
  userAnalysis?: string; // Add user-facing analysis
}

// Type guard to check if a string is a valid SectionType
export function isValidSectionType(type: string): type is SectionType {
  const validTypes: SectionType[] = [
    'hero',
    'ecommerceHero', 'productGrid', 'categoryGrid', 'productDetails', 'header', 'footer', 'searchResults',
    'fashionHeader', 'fashionEcommerceHero', 'fashionProductGrid', 'fashionFooter',
    'skincareHeader', 'skincareEcommerceHero', 'skincareProductGrid', 'skincareFooter',
    'fitnessHeader', 'fitnessEcommerceHero', 'fitnessProductGrid', 'fitnessFooter',
    'performanceHeader', 'performanceEcommerceHero', 'performanceProductGrid', 'performanceFooter',
    'taviHeader', 'taviEcommerceHero', 'taviProductGrid', 'taviFooter',
    'minimalistHeader', 'minimalistEcommerceHero', 'minimalistProductGrid', 'minimalistFooter'
  ];
  return validTypes.includes(type as SectionType);
}

export async function executeAction(
  action: NonNullable<AIChatResponse['actions']>[0], 
  siteId: string, 
  userId: string,
  pageId: string
) {
  // Get template information for validation
  const site = await db.site.findFirst({
    where: { id: siteId, userId }
  });
  
  if (!site) {
    throw new Error('Site not found');
  }
  
  const template = getTemplate(site.template);
  const allowedSections = template?.sections || [];
  switch (action.type) {
    case 'update_section':
      if (action.target && action.data) {
        // Update the section in the specific page
        const page = await db.page.findFirst({
          where: { 
            id: pageId,
            site: { id: siteId, userId }
          }
        });
        
        if (page) {
          const sections = page.sections as unknown as Section[];
          const sectionIndex = sections.findIndex(s => s._key === action.target);
          
          if (sectionIndex !== -1) {
            console.log('Before update_section:', JSON.stringify(sections[sectionIndex], null, 2));
            // Update the section with new data
            const newData = { ...action.data } as Record<string, unknown>;
            // Map products -> selectedProducts (IDs) for product grids
            if (Array.isArray((newData as any).products)) { // eslint-disable-line @typescript-eslint/no-explicit-any
              const productsArr = ((newData as any).products as Array<Record<string, unknown>>);
              const extractedIds = productsArr
                .map((p) => (typeof p?.id === 'string' ? p.id : (typeof (p as any)?._id === 'string' ? (p as any)._id : null)))
                .filter((id: string | null): id is string => !!id);
              if (extractedIds.length > 0) {
                (newData as any).selectedProducts = extractedIds; // eslint-disable-line @typescript-eslint/no-explicit-any
              }
              delete (newData as any).products; // eslint-disable-line @typescript-eslint/no-explicit-any
            }
            // Normalize selectedProducts: ensure real product IDs are used
            if (Array.isArray((newData as any).selectedProducts)) { // eslint-disable-line @typescript-eslint/no-explicit-any
              const requested = ((newData as any).selectedProducts as string[]).filter(Boolean);
              // Filter out obvious placeholders like 'product_id_1'
              const validIds = requested.filter(
                (id) => typeof id === 'string' && id.length > 10 && !id.startsWith('product_id_')
              );
              if (validIds.length === 0 && requested.length > 0) {
                // Fallback: select recent products from this site
                const fallbackProducts = await db.product.findMany({
                  where: { siteId },
                  select: { id: true },
                  orderBy: { createdAt: 'desc' },
                  take: 8,
                });
                (newData as any).selectedProducts = fallbackProducts.map((p) => p.id); // eslint-disable-line @typescript-eslint/no-explicit-any
              } else {
                (newData as any).selectedProducts = validIds; // eslint-disable-line @typescript-eslint/no-explicit-any
              }
            }
            sections[sectionIndex] = { ...sections[sectionIndex], ...newData };
            console.log('After update_section:', JSON.stringify(sections[sectionIndex], null, 2));
            // Update the page in database
            await db.page.update({
              where: { id: page.id },
              data: { sections: sections as unknown as any } // eslint-disable-line @typescript-eslint/no-explicit-any
            });
            // Invalidate cache to ensure changes are reflected
            await invalidateSiteCache(siteId);
            // Also invalidate public site cache
            const { Redis } = await import('@upstash/redis');
            const redis = Redis.fromEnv();
            const siteData = await db.site.findFirst({ where: { id: siteId } });
            if (siteData?.subdomain) {
              await redis.del(`public_site:${siteData.subdomain}`);
            }
            // console.log('✅ Cache invalidated for site:', siteId);
          } else {
            console.warn('update_section: Section not found for key', action.target);
          }
        } else {
          console.warn('update_section: Page not found for id', pageId);
        }
      }
      break;

    case 'add_section':
      if (action.data) {
        // Add section to the current page
        const page = await db.page.findFirst({
          where: { 
            id: pageId,
            site: { id: siteId, userId }
          }
        });
        
        if (page) {
          const sections = page.sections as unknown as Section[];
          
          // Handle different AI response formats
          let sectionType: string;
          let sectionData: Record<string, unknown>;
          
          // Check if _type is in the action itself (incorrect format from AI)
          if ('_type' in action) {
            sectionType = (action as Record<string, unknown>)._type as string;
            sectionData = action.data as Record<string, unknown>;
          }
          // Check if _type is in the data object (correct format)
          else if (action.data && typeof action.data === 'object' && '_type' in action.data) {
            sectionType = (action.data as Record<string, unknown>)._type as string;
            sectionData = action.data as Record<string, unknown>;
          }
          // Fallback - try to extract type from data
          else {
            sectionType = (action.data as Record<string, unknown>)._type as string;
            sectionData = action.data as Record<string, unknown>;
          }
          
          // Validate that the section type is allowed by the template
          if (sectionType && !allowedSections.includes(sectionType as SectionType)) {
            throw new Error(`Section type '${sectionType}' is not allowed by the current template. Allowed sections: ${allowedSections.join(', ')}`);
          }
          
          if (sectionType && isValidSectionType(sectionType) && allowedSections.includes(sectionType)) {
            // Create a proper section with the validated type
            const newSection = createSection(sectionType);
            
            // Override with any custom data provided, but preserve the correct _type
            if (sectionData) {
              const { _type, ...dataWithoutType } = sectionData;
              Object.assign(newSection, dataWithoutType);
            }
            
            // Ensure the _type is correctly set
            newSection._type = sectionType;
            
            sections.push(newSection);
            // console.log(`✅ Created section with type: ${sectionType}`, newSection);
          } else {
            // Fallback for custom data without _type
            const newSection = {
              ...sectionData,
              _key: `section_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
            } as Section;
            
            sections.push(newSection);
          }
          
          await db.page.update({
            where: { id: page.id },
            data: { sections: sections as unknown as any } // eslint-disable-line @typescript-eslint/no-explicit-any
          });
          
          // Invalidate cache
          await invalidateSiteCache(siteId);
        }
      }
      break;

    case 'delete_section':
      if (action.target) {
        // Delete the section from the current page
        const page = await db.page.findFirst({
          where: { 
            id: pageId,
            site: { id: siteId, userId }
          }
        });
        
        if (page) {
          const sections = page.sections as unknown as Section[];
          const sectionIndex = sections.findIndex(s => s._key === action.target);
          
          if (sectionIndex !== -1) {
            sections.splice(sectionIndex, 1);
            
            await db.page.update({
              where: { id: page.id },
              data: { sections: sections as unknown as any } // eslint-disable-line @typescript-eslint/no-explicit-any
            });
            
            // Invalidate cache
            await invalidateSiteCache(siteId);
          }
        }
      }
      break;

    case 'move_section':
      if (action.sourceIndex !== undefined && action.targetIndex !== undefined) {
        // Move section from one position to another
        const page = await db.page.findFirst({
          where: { 
            id: pageId,
            site: { id: siteId, userId }
          }
        });
        
        if (page) {
          const sections = page.sections as unknown as Section[];
          
          // Validate indices
          if (action.sourceIndex >= 0 && action.sourceIndex < sections.length &&
              action.targetIndex >= 0 && action.targetIndex < sections.length) {
            
            // console.log(`🔄 Moving section from position ${action.sourceIndex} to ${action.targetIndex}`);
            // console.log(`📋 Before move:`, sections.map((s, i) => `${i}: ${s._type}`));
            
            // Get the section to move
            const sectionToMove = sections[action.sourceIndex];
            
            // Remove from source position
            sections.splice(action.sourceIndex, 1);
            
            // Insert at target position
            sections.splice(action.targetIndex, 0, sectionToMove);
            
            // console.log(`📋 After move:`, sections.map((s, i) => `${i}: ${s._type}`));
            
            await db.page.update({
              where: { id: page.id },
              data: { sections: sections as unknown as any } // eslint-disable-line @typescript-eslint/no-explicit-any
            });
            
            // Invalidate cache
            await invalidateSiteCache(siteId);
            
            // console.log(`✅ Moved section from position ${action.sourceIndex} to ${action.targetIndex}`);
          } else {
            // console.error(`❌ Invalid indices: sourceIndex=${action.sourceIndex}, targetIndex=${action.targetIndex}, sections.length=${sections.length}`);
          }
        }
      }
      break;

    case 'update_site':
      if (action.data) {
        console.log('🔍 AI Action - update_site raw data:', JSON.stringify(action.data, null, 2));
        
        // Handle header/footer updates specifically
        if (action.target === 'header' || action.target === 'footer') {
          // Get the current site data to preserve existing header/footer structure
          const currentSite = await db.site.findFirst({
            where: { id: siteId }
          });
          
          if (!currentSite) {
            throw new Error('Site not found');
          }
          
          // Merge the update data with existing header/footer data
          const currentHeaderFooter = currentSite[action.target as 'header' | 'footer'] as Record<string, unknown> | null;
          const mergedData = currentHeaderFooter 
            ? { ...currentHeaderFooter, ...action.data }
            : action.data;
          
          const updateData = {
            [action.target]: mergedData
          };
          
          console.log('🔍 AI Action - update_site header/footer data:', JSON.stringify(updateData, null, 2));
          
          await db.site.update({
            where: { id: siteId },
            data: updateData
          });
        } else {
          // For other site updates, filter out internal fields
          const { _type, _key, ...updateData } = action.data as Record<string, unknown>;
          
          console.log('🔍 AI Action - update_site other data:', JSON.stringify(updateData, null, 2));
          
          await db.site.update({
            where: { id: siteId },
            data: updateData
          });
        }
        
        // Invalidate cache
        await invalidateSiteCache(siteId);
      }
      break;

    case 'update_page':
      if (action.data) {
        const page = await db.page.findFirst({
          where: { 
            id: pageId,
            site: { id: siteId, userId }
          }
        });
        
        if (page) {
          await db.page.update({
            where: { id: page.id },
            data: action.data
          });
          
          // Invalidate cache
          await invalidateSiteCache(siteId);
        }
      }
      break;
  }
}

// Function to revert a page to its initial state
export async function revertToInitialState(siteId: string, userId: string, pageId: string, initialState?: {
  sections: Section[];
  title: string;
  slug: string;
  isHomePage: boolean;
}) {
  // Get the original page data from the database
  const page = await db.page.findFirst({
    where: { 
      id: pageId,
      site: { id: siteId, userId }
    }
  });
  
  if (!page) {
    throw new Error('Page not found');
  }

  // Get the site to understand the template structure
  const site = await db.site.findFirst({
    where: { id: siteId, userId }
  });

  if (!site) {
    throw new Error('Site not found');
  }

  // Use provided initial state or fall back to default sections
  let sectionsToRestore: Section[] = [];
  
  if (initialState && initialState.sections) {
    // Use the stored initial state
    sectionsToRestore = initialState.sections as Section[];
    // console.log('Restoring from stored initial state:', initialState);
  } else {
    // Fall back to creating default sections based on the page type
    if (page.isHomePage) {
      sectionsToRestore = [
        createSection('header'),
        createSection('ecommerceHero'),
        createSection('productGrid'),
        createSection('footer')
      ];
    } else if (page.slug === 'products' || page.title.toLowerCase().includes('product')) {
      sectionsToRestore = [
        createSection('header'),
        createSection('productGrid'),
        createSection('footer')
      ];
    } else {
      sectionsToRestore = [
        createSection('header'),
        createSection('ecommerceHero'),
        createSection('productGrid'),
        createSection('footer')
      ];
    }
  }

  // Update the page with the restored sections
  await db.page.update({
    where: { id: page.id },
    data: { 
      sections: sectionsToRestore as unknown as any, // eslint-disable-line @typescript-eslint/no-explicit-any
      title: initialState?.title || page.title,
      slug: initialState?.slug || page.slug,
      isHomePage: initialState?.isHomePage !== undefined ? initialState.isHomePage : page.isHomePage
    }
  });

  // Invalidate cache to ensure changes are reflected
  await invalidateSiteCache(siteId);
  
  // Also invalidate public site cache
  const { Redis } = await import('@upstash/redis');
  const redis = Redis.fromEnv();
  if (site.subdomain) {
    await redis.del(`public_site:${site.subdomain}`);
  }
  
  // console.log('✅ Page reverted to initial state:', pageId);
} 