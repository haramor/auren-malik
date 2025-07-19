import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { Section, Site, Page } from '@/types/builder';
import { createSection } from '@/builder/utils';
import { invalidateSiteCache } from '@/lib/cache';

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

interface AIChatRequest {
  message: string;
  siteId: string;
  pageId: string;
  conversationHistory?: Array<{ role: string; content: string }>;
  revertAction?: {
    type: 'update_section' | 'add_section' | 'delete_section' | 'update_site' | 'update_page';
    target?: string;
    data?: unknown;
    description: string;
  };
  initialState?: {
    sections: any[];
    title: string;
    slug: string;
    isHomePage: boolean;
  };
}

interface AIChatResponse {
  reply: string;
  actions?: Array<{
    type: 'update_section' | 'add_section' | 'delete_section' | 'update_site' | 'update_page';
    target?: string;
    data?: unknown;
  }>;
}

const SYSTEM_PROMPT = `You are an AI assistant that can directly modify websites through database operations. You have complete access to the current page data, site settings, and ALL product information. You must respond with specific database changes.

CRITICAL: You must ALWAYS include actions in your response when the user requests changes. Never just acknowledge - always act.

Your capabilities:
1. Update existing section content (headlines, text, colors, images, buttons, etc.)
2. Add new sections to pages  
3. Delete sections from pages
4. Update site-wide settings (colors, title, description)
5. Update page settings (title, description, SEO)
6. Reference and work with product information (prices, descriptions, images, variants, etc.)

Available section types:
- hero: Main landing section with headline, subheadline, background image, CTA
- about: About section with title, content, image
- services: Services section with title and service items
- portfolio: Portfolio section with projects
- testimonials: Testimonials section with customer reviews
- contact: Contact section with form and contact info
- ecommerceHero: E-commerce hero section with product focus
- productGrid: Grid of products (can reference specific products by ID)
- categoryGrid: Category-based product grid
- header: Site header with logo and navigation
- footer: Site footer with links and info

PRODUCT INFORMATION:
You have access to complete product data including:
- Product titles, descriptions, prices, categories
- Product images, variants, specifications
- Inventory levels, availability status
- SEO information, tags, featured status
- SKU codes and variant dimensions

You can reference specific products by their ID when updating product grids or sections.

IMPORTANT RULES:
1. ALWAYS include an "actions" array in your JSON response when changes are requested
2. Use the exact section _key from the site data when updating existing sections
3. For section updates, use the _key as the target, not the _type
4. Include ALL necessary data fields when updating sections
5. When working with product grids, you can reference products by their ID

Response format:
{
  "reply": "Confirmation message",
  "actions": [
    {
      "type": "update_section",
      "target": "section_key_here", 
      "data": { "headline": "New Headline" }
    }
  ]
}

Action types:
- update_section: Update existing section by _key
- add_section: Add new section with _type
- delete_section: Delete section by _key  
- update_site: Update site-wide settings
- update_page: Update page settings`;

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { message, siteId, pageId, conversationHistory, revertAction, initialState }: AIChatRequest = await request.json();

    // Verify user owns the site
    const site = await db.site.findFirst({
      where: { 
        id: siteId,
        userId: session.user.id
      },
      include: {
        pages: {
          orderBy: { createdAt: 'asc' }
        },
        products: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!site) {
      return NextResponse.json({ error: 'Site not found or access denied' }, { status: 404 });
    }

    // Find the specific page being edited
    const currentPage = site.pages.find(page => page.id === pageId);
    if (!currentPage) {
      return NextResponse.json({ error: 'Page not found' }, { status: 404 });
    }

    // Prepare context for AI - only the current page and basic site info
    const pageContext = {
      site: {
        id: site.id,
        title: site.title,
        description: site.description,
        subdomain: site.subdomain,
        template: site.template,
        primaryColor: site.primaryColor,
        secondaryColor: site.secondaryColor,
        isPublished: site.isPublished,
        customDomain: site.customDomain,
      },
      currentPage: {
        id: currentPage.id,
        title: currentPage.title,
        slug: currentPage.slug,
        isHomePage: currentPage.isHomePage,
        sections: currentPage.sections as unknown as Section[],
      },
      totalPages: site.pages.length,
      products: site.products.map(product => ({
        id: product.id,
        title: product.title,
        slug: product.slug,
        shortDescription: product.shortDescription,
        description: product.description,
        basePrice: product.basePrice,
        category: product.category,
        sku: product.sku,
        available: product.available,
        inventory: product.inventory,
        hasVariants: product.hasVariants,
        variantDimensions: product.variantDimensions,
        variants: product.variants,
        specifications: product.specifications,
        featured: product.featured,
        tags: product.tags,
        seoTitle: product.seoTitle,
        seoDescription: product.seoDescription,
        images: product.images,
        createdAt: product.createdAt,
        updatedAt: product.updatedAt,
      }))
    };

    // Handle revert action if provided
    if (revertAction) {
      console.log('Executing revert action:', revertAction);
      try {
        // Special handling for initial checkpoint revert
        if (revertAction.description.includes('Initial state')) {
          await revertToInitialState(siteId, session.user.id, pageId, initialState);
          console.log('Initial state revert executed successfully');
          return NextResponse.json({
            reply: `✅ Successfully reverted to initial state: ${revertAction.description}`,
            actions: [revertAction]
          });
        } else {
          await executeAction(revertAction, siteId, session.user.id, pageId);
          console.log('Revert action executed successfully');
          return NextResponse.json({
            reply: `✅ Successfully reverted: ${revertAction.description}`,
            actions: [revertAction]
          });
        }
      } catch (error) {
        console.error('Failed to execute revert action:', error);
        return NextResponse.json({
          reply: `❌ Failed to revert: ${revertAction.description}`,
          error: 'Revert failed'
        });
      }
    }

    // Build comprehensive prompt with current page data
    let prompt = `${SYSTEM_PROMPT}\n\n=== CURRENT PAGE DATA ===\n`;
    
    prompt += `SITE INFO:
- ID: ${pageContext.site.id}
- Title: ${pageContext.site.title}
- Description: ${pageContext.site.description || 'No description'}
- Subdomain: ${pageContext.site.subdomain}
- Template: ${pageContext.site.template}
- Primary Color: ${pageContext.site.primaryColor}
- Secondary Color: ${pageContext.site.secondaryColor}
- Published: ${pageContext.site.isPublished}
- Total Pages: ${pageContext.totalPages}

CURRENT PAGE: "${pageContext.currentPage.title}" (${pageContext.currentPage.slug})${pageContext.currentPage.isHomePage ? ' [HOME PAGE]' : ''}
Sections (${pageContext.currentPage.sections.length} total):
${pageContext.currentPage.sections.map((section, idx) => `  ${idx + 1}. ${section._type} (key: ${section._key})
     Data: ${JSON.stringify(section, null, 6)}`).join('\n')}

PRODUCTS (${pageContext.products.length} total):
${pageContext.products.map(product => `
Product ID: ${product.id}
- Title: ${product.title}
- Price: $${(product.basePrice / 100).toFixed(2)}
- Category: ${product.category}
- SKU: ${product.sku || 'N/A'}
- Available: ${product.available ? 'Yes' : 'No'}
- Featured: ${product.featured ? 'Yes' : 'No'}
- Short Description: ${product.shortDescription || 'N/A'}
- Description: ${product.description ? product.description.substring(0, 100) + '...' : 'N/A'}
- Images: ${product.images ? JSON.stringify(product.images).substring(0, 200) + '...' : 'N/A'}
- Has Variants: ${product.hasVariants ? 'Yes' : 'No'}
- Variants: ${product.variants ? JSON.stringify(product.variants).substring(0, 200) + '...' : 'N/A'}
- Specifications: ${product.specifications ? JSON.stringify(product.specifications).substring(0, 200) + '...' : 'N/A'}
- Tags: ${product.tags ? JSON.stringify(product.tags) : 'N/A'}
- SEO Title: ${product.seoTitle || 'N/A'}
- SEO Description: ${product.seoDescription || 'N/A'}
`).join('\n')}

=== END PAGE DATA ===\n\n`;

    if (conversationHistory && conversationHistory.length > 0) {
      prompt += `CONVERSATION HISTORY:\n`;
      const recentHistory = conversationHistory.slice(-6); // Last 6 messages to save tokens
      recentHistory.forEach((msg) => {
        prompt += `${msg.role.toUpperCase()}: ${msg.content}\n`;
      });
      prompt += `\n`;
    }

    prompt += `CURRENT USER REQUEST: "${message}"\n\n`;
    prompt += `RESPOND WITH JSON ONLY - No other text. Include actions array for ANY change request.\n`;
    prompt += `Example: {"reply": "I've updated the hero headline to 'Welcome to our store'", "actions": [{"type": "update_section", "target": "section_key_here", "data": {"headline": "Welcome to our store"}}]}`;

    // Get AI response
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Parse AI response
    let aiResponse: AIChatResponse;
    try {
      console.log('Raw AI response:', text);
      
      // Extract JSON from response (handle cases where AI includes extra text)
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        aiResponse = JSON.parse(jsonMatch[0]);
        console.log('Parsed AI response:', aiResponse);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (error) {
      console.error('Failed to parse AI response:', error);
      console.error('Raw response was:', text);
      aiResponse = {
        reply: "I understand what you want to do, but I'm having trouble processing the request. Could you try rephrasing it?",
      };
    }

    // Execute actions if provided
    if (aiResponse.actions && aiResponse.actions.length > 0) {
      console.log(`Executing ${aiResponse.actions.length} actions:`, aiResponse.actions);
      for (const action of aiResponse.actions) {
        try {
          console.log('Executing action:', action);
          await executeAction(action, siteId, session.user.id, pageId);
          console.log('Action executed successfully');
        } catch (error) {
          console.error('Failed to execute action:', action, error);
          aiResponse.reply += "\n\nNote: Some changes couldn't be applied automatically. You may need to make them manually.";
        }
      }
    } else {
      console.log('No actions to execute');
    }

    return NextResponse.json(aiResponse);

  } catch (error) {
    console.error('AI Chat error:', error);
    return NextResponse.json(
      { error: 'Failed to process AI chat request' },
      { status: 500 }
    );
  }
}

async function executeAction(
  action: NonNullable<AIChatResponse['actions']>[0], 
  siteId: string, 
  userId: string,
  pageId: string
) {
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
            // Update the section with new data
            sections[sectionIndex] = { ...sections[sectionIndex], ...action.data };
            
            // Update the page in database
            await db.page.update({
              where: { id: page.id },
              data: { sections: sections as unknown as any }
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
            
            console.log('✅ Cache invalidated for site:', siteId);
          }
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
          
          // If action.data has a _type, create a proper section
          if (action.data && typeof action.data === 'object' && '_type' in action.data) {
            const sectionType = (action.data as any)._type;
            const newSection = createSection(sectionType);
            
            // Override with any custom data provided
            Object.assign(newSection, action.data);
            
            sections.push(newSection);
          } else {
            // Fallback for custom data
            const newSection = {
              ...action.data,
              _key: `section_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
            } as Section;
            
            sections.push(newSection);
          }
          
          await db.page.update({
            where: { id: page.id },
            data: { sections: sections as unknown as any }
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
              data: { sections: sections as unknown as any }
            });
            
            // Invalidate cache
            await invalidateSiteCache(siteId);
          }
        }
      }
      break;

    case 'update_site':
      if (action.data) {
        await db.site.update({
          where: { id: siteId },
          data: action.data
        });
        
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
async function revertToInitialState(siteId: string, userId: string, pageId: string, initialState?: any) {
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
    console.log('Restoring from stored initial state:', initialState);
  } else {
    // Fall back to creating default sections based on the page type
    if (page.isHomePage) {
      sectionsToRestore = [
        createSection('hero'),
        createSection('about'),
        createSection('footer')
      ];
    } else if (page.slug === 'products' || page.title.toLowerCase().includes('product')) {
      sectionsToRestore = [
        createSection('ecommerceHero'),
        createSection('productGrid'),
        createSection('footer')
      ];
    } else if (page.slug === 'about' || page.title.toLowerCase().includes('about')) {
      sectionsToRestore = [
        createSection('hero'),
        createSection('about'),
        createSection('contact'),
        createSection('footer')
      ];
    } else if (page.slug === 'contact' || page.title.toLowerCase().includes('contact')) {
      sectionsToRestore = [
        createSection('hero'),
        createSection('contact'),
        createSection('footer')
      ];
    } else {
      sectionsToRestore = [
        createSection('hero'),
        createSection('about'),
        createSection('footer')
      ];
    }
  }

  // Update the page with the restored sections
  await db.page.update({
    where: { id: page.id },
    data: { 
      sections: sectionsToRestore as unknown as any,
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
  
  console.log('✅ Page reverted to initial state:', pageId);
} 