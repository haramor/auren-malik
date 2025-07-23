import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { Section, SectionType } from '@/types/builder';
import { createSection, getTemplate } from '@/builder/utils';
import { invalidateSiteCache } from '@/lib/cache';
import sectionProps from '@/builder/sectionProps.json';

// Initialize Gemini models
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const intentModel = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-8b' }); // Smaller, faster model
const mainModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' }); // Main model

// Intent detection types
interface IntentResult {
  intents: string[];
  entities: {
    section_type?: string;
    color_target?: string;
    color_value?: string;
    section_key?: string;
    position?: number;
    text_content?: string;
    image_url?: string;
  };
  confidence: number;
  thinking: string;
}

// Prompt modules
const GENERAL_INSTRUCTIONS = `You are an AI assistant that can directly modify websites through database operations. You have complete access to the current page data, site settings, and ALL product information. You must respond with specific database changes.

CRITICAL: You must ALWAYS include actions in your response when the user requests changes. Never just acknowledge - always act.

IMPORTANT: ALL COLOR VALUES (backgroundColor, titleColor, subtitleColor, descriptionColor, primaryColor, secondaryColor, etc.) MUST BE PROVIDED IN HEXADECIMAL FORMAT (e.g., #FFFFFF). Do NOT use named colors or rgb(a).

Your capabilities:
1. Update existing section content (headlines, text, colors, images, buttons, etc.)
2. Add new sections to pages  
3. Delete sections from pages
4. Move sections from one position to another on the page
5. Update site-wide settings (colors, title, description)
6. Update page settings (title, description, SEO)
7. Reference and work with product information (prices, descriptions, images, variants, etc.)

IMPORTANT RULES:
1. ALWAYS include an "actions" array in your JSON response when changes are requested
2. Use the exact section _key from the site data when updating existing sections
3. For section updates, use the _key as the target, not the _type
4. Include ALL necessary data fields when updating sections
5. When working with product grids, you can reference products by their ID. Use the "selectedProducts" field to specify which products to show in the grid.
6. For moving sections, use sourceIndex and targetIndex (0-based positions in the sections array)
7. When moving sections, ensure the indices are valid (0 to sections.length-1)
8. CRITICAL: You can ONLY add sections that are listed in the ALLOWED SECTIONS for the current template
9. If a user requests a section not in the template, explain the limitation and suggest alternatives
10. Always check the template's allowed sections before attempting to add any new section
11. CRITICAL: When adding sections, put the _type inside the data object, not at the action level
12. CRITICAL: Check the CURRENT PAGE DATA to see what sections already exist before responding
13. If a section type is NOT in the current page sections list, you CAN add it (even if it's the same type as an existing section)
14. Multiple sections of the same type are allowed (e.g., multiple productGrid sections)
15. Only say a section "already exists" if you can see it in the CURRENT PAGE DATA sections list
16. CRITICAL: NEVER say a section "already exists in this template" - that's incorrect logic
17. CRITICAL: You can add multiple sections of the same type to a page
18. CRITICAL: Template restrictions only limit which section types you can add, not how many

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
}`;

const SECTION_MAPPING_GUIDANCE = `
SECTION MAPPING GUIDANCE:
When users request sections not in the template, map them to the most appropriate available section:

E-commerce Templates (ecomm):
- "hero" → "ecommerceHero" (product-focused hero section)
- "about" → "productGrid" (showcase products with descriptions)
- "services" → "productGrid" (products as services)
- "portfolio" → "productGrid" (products as portfolio items)
- "testimonials" → "productGrid" (products with reviews)
- "blog" → "productGrid" (featured products with descriptions)
- "contact" → "footer" (contact info in footer)

Fashion Templates:
- "hero" → "fashionEcommerceHero" (fashion-focused hero)
- "about" → "fashionProductGrid" (showcase fashion items)
- "services" → "fashionProductGrid" (fashion items as services)
- "portfolio" → "fashionProductGrid" (fashion collection showcase)
- "testimonials" → "fashionProductGrid" (fashion items with reviews)

Always suggest the most contextually appropriate alternative and explain why it's a good fit for the template's purpose.`;

const COLOR_PROPERTIES_GUIDANCE = `
COLOR PROPERTIES BY SECTION TYPE:
- ecommerceHero: Use titleColor, subtitleColor, descriptionColor (NOT textColor)
- fashionEcommerceHero: Use textColor for general text color
- skincareEcommerceHero: Use textColor for general text color
- fitnessEcommerceHero: Use textColor for general text color
- performanceEcommerceHero: Use textColor for general text color
- taviEcommerceHero: Use textColor for general text color
- minimalistEcommerceHero: Use textColor for general text color
- hero: Use textColor for general text color
- productGrid: Use textColor for general text color
- productDetails: Use textColor for general text color
- All other sections: Use textColor for general text color

When updating ecommerceHero sections, use:
- titleColor: for the main title color
- subtitleColor: for the subtitle color  
- descriptionColor: for the description text color
- backgroundColor: for the background color

When updating theme-specific ecommerce hero sections (fashionEcommerceHero, skincareEcommerceHero, etc.), use:
- textColor: for general text color
- backgroundColor: for the background color`;

const TEMPLATE_RESTRICTION_EXAMPLES = `
Template restriction examples:
If user asks to add a "hero" section to an E-commerce template (which only allows header, ecommerceHero, productGrid, footer):
{
  "reply": "I can't add a hero section to this E-commerce template. This template only supports: header, ecommerceHero, productGrid, and footer. Would you like me to add an ecommerceHero section instead? It's the equivalent hero section for e-commerce sites and will showcase your products prominently.",
  "actions": []
}

If user asks to add a "services" section to an E-commerce template:
{
  "reply": "I can't add a services section to this E-commerce template. This template only supports: header, ecommerceHero, productGrid, and footer. Would you like me to add a productGrid section instead? It can showcase your products as services, which is perfect for an e-commerce site.",
  "actions": []
}`;

const ACTION_FORMAT_EXAMPLES = `
CORRECT SECTION ADDITION FORMAT:
When adding an ecommerceHero section, use this format:
{
  "reply": "I've added an ecommerceHero section to showcase your products.",
  "actions": [
    {
      "type": "add_section",
      "data": {
        "_type": "ecommerceHero",
        "title": "Smart gear for developers",
        "subtitle": "The 2025 Collection",
        "description": "Premium products for tech enthusiasts",
        "titleColor": "#ffffff",
        "subtitleColor": "#e5e7eb",
        "descriptionColor": "#d1d5db"
      }
    }
  ]
}

CORRECT ECOMMERCE HERO UPDATE FORMAT:
When updating an ecommerceHero section's colors, use this format:
{
  "reply": "I've updated the ecommerceHero section colors.",
  "actions": [
    {
      "type": "update_section",
      "target": "section_key_here",
      "data": {
        "titleColor": "#ffffff",
        "subtitleColor": "#e5e7eb", 
        "descriptionColor": "#d1d5db"
      }
    }
  ]
}`;

const SECTION_EXISTENCE_GUIDANCE = `
SECTION EXISTENCE ON PAGE:
- You CAN add multiple sections of the same type to a page
- A section "existing" on the page does NOT prevent you from adding another one
- Only check template restrictions, NOT whether a section already exists on the page
- Users can have multiple headers, multiple product grids, multiple footers, etc.
- NEVER say a section "already exists in this template" - that's incorrect logic

SECTION POSITIONING:
- Sections are stored in an array with 0-based indexing
- Position 0 is the top/first section on the page
- When moving sections, use sourceIndex (current position) and targetIndex (new position)
- Example: To move the first section (position 0) to the third position, use sourceIndex: 0, targetIndex: 2

SECTION SWAPPING:
- To swap two sections, use a single move_section action with the correct final positions
- DO NOT use two separate move_section actions as indices change after the first move
- Example: To swap sections at positions 0 and 1, use sourceIndex: 0, targetIndex: 1
- The system will automatically handle the reordering correctly`;

const PRODUCT_INFORMATION_GUIDANCE = `
PRODUCT INFORMATION:
You have access to complete product data including:
- Product titles, descriptions, prices, categories
- Product images, variants, specifications
- Inventory levels, availability status
- SEO information, tags, featured status
- SKU codes and variant dimensions

You can reference specific products by their ID when updating product grids or sections.

CORRECT PRODUCT GRID UPDATE FORMAT:
When updating productGrid sections to show specific products, use this format:
{
  "reply": "I've updated the product grid to show the selected products.",
  "actions": [
    {
      "type": "update_section",
      "target": "section_key_here",
      "data": {
        "selectedProducts": ["product_id_1", "product_id_2", "product_id_3"]
      }
    }
  ]
}`;

const IMAGE_HANDLING_GUIDANCE = `
IMPORTANT: If an image is provided in the user request, only attach it to fields that accept images, such as logoUrl, backgroundImage, image, or images. Do NOT attach images to text fields or unsupported fields. If unsure, ask the user for clarification.

IMPORTANT: When updating a logo image, always set the logo field as an object with a src property (and optionally alt, width, height). Do NOT set logo as a string or use logoUrl. Always use logo: { src: "..." }.`;

// Intent detection function
async function detectIntent(message: string): Promise<IntentResult & { userAnalysis?: string }> {
  const intentPrompt = `Analyze this user message and determine their intent for website building. Return JSON only.

User message: "${message}"

Classify the intent(s) and extract entities. Possible intents:
- add_section: User wants to add a new section
- update_section: User wants to modify existing section content
- update_color: User wants to change colors
- move_section: User wants to reorder sections
- delete_section: User wants to remove a section
- update_site: User wants to change site-wide settings
- update_page: User wants to change page settings
- work_with_products: User mentions specific products or product grids

Extract entities like:
- section_type: What type of section (hero, footer, etc.)
- color_target: What element to color (hero, background, text, etc.)
- color_value: What color (blue, red, #ffffff, etc.)
- section_key: Specific section identifier
- text_content: New text content
- image_url: Image URLs mentioned

Provide a confidence score (0-1) and a brief thinking explanation.

Additionally, provide a field called 'userAnalysis' which is a short, positive, user-facing summary of your understanding of the user's request, written in a friendly and affirming tone. This should make the user feel understood and supported, and reflect that you know what they want. Never seem confused or ask for more clarification.

Response format:
{
  "intents": ["intent1", "intent2"],
  "entities": {
    "section_type": "hero",
    "color_target": "background",
    "color_value": "blue"
  },
  "confidence": 0.9,
  "thinking": "User wants to add a hero section and make the background blue",
  "userAnalysis": "Great request! You're looking to add a hero section and update the background color to blue. I'll help you make your site look fantastic!"
}

JSON only, no other text:`;

  try {
    const result = await intentModel.generateContent(intentPrompt);
    const response = await result.response;
    const text = response.text();
    
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    } else {
      throw new Error('No JSON found in intent response');
    }
  } catch (error) {
    console.error('Intent detection failed:', error);
    // Fallback to simple keyword detection
    const fallback = detectIntentFallback(message);
    return {
      ...fallback,
      userAnalysis: "Great request! I'm here to help you with your website update."
    };
  }
}

// Fallback intent detection using keywords
function detectIntentFallback(message: string): IntentResult {
  const lowerMessage = message.toLowerCase();
  const intents: string[] = [];
  const entities: IntentResult['entities'] = {};
  
  // Simple keyword detection
  if (lowerMessage.includes('add') || lowerMessage.includes('create') || lowerMessage.includes('new')) {
    intents.push('add_section');
  }
  if (lowerMessage.includes('change') || lowerMessage.includes('update') || lowerMessage.includes('modify')) {
    intents.push('update_section');
  }
  if (lowerMessage.includes('color') || lowerMessage.includes('blue') || lowerMessage.includes('red') || lowerMessage.includes('#')) {
    intents.push('update_color');
  }
  if (lowerMessage.includes('move') || lowerMessage.includes('swap') || lowerMessage.includes('reorder')) {
    intents.push('move_section');
  }
  if (lowerMessage.includes('delete') || lowerMessage.includes('remove')) {
    intents.push('delete_section');
  }
  if (lowerMessage.includes('product')) {
    intents.push('work_with_products');
  }
  
  // Extract section types
  const sectionTypes = ['hero', 'header', 'footer', 'testimonials', 'about', 'services', 'contact', 'portfolio'];
  for (const type of sectionTypes) {
    if (lowerMessage.includes(type)) {
      entities.section_type = type;
      break;
    }
  }
  
  return {
    intents,
    entities,
    confidence: 0.7,
    thinking: `Detected keywords suggesting: ${intents.join(', ')}`
  };
}

// Function to build modular prompt based on intent
function buildModularPrompt(intentResult: IntentResult): string {
  let prompt = GENERAL_INSTRUCTIONS;
  
  // Add relevant modules based on detected intents
  if (intentResult.intents.includes('add_section') || intentResult.intents.includes('update_section')) {
    prompt += SECTION_MAPPING_GUIDANCE;
    prompt += TEMPLATE_RESTRICTION_EXAMPLES;
    prompt += ACTION_FORMAT_EXAMPLES;
  }
  
  if (intentResult.intents.includes('update_color')) {
    prompt += COLOR_PROPERTIES_GUIDANCE;
  }
  
  if (intentResult.intents.includes('move_section') || intentResult.intents.includes('delete_section')) {
    prompt += SECTION_EXISTENCE_GUIDANCE;
  }
  
  if (intentResult.intents.includes('work_with_products')) {
    prompt += PRODUCT_INFORMATION_GUIDANCE;
  }
  
  // Always include image handling guidance if there might be images
  prompt += IMAGE_HANDLING_GUIDANCE;
  
  return prompt;
}

// Function to get section props by section type
function getSectionProps(sectionType: string): Record<string, string> | undefined {
  // Create a mapping from section type to file path
  const sectionTypeToPath: Record<string, string> = {
    // Drinks theme
    drinksEcommerceHero: "builder/themes/drinks/ecommerce-hero.tsx",
    drinksFooter: "builder/themes/drinks/footer.tsx",
    drinksHeader: "builder/themes/drinks/header.tsx",
    drinksProductGrid: "builder/themes/drinks/product-grid.tsx",
    
    // Fashion theme
    fashionEcommerceHero: "builder/themes/fashion/ecommerce-hero.tsx",
    fashionFooter: "builder/themes/fashion/footer.tsx",
    fashionHeader: "builder/themes/fashion/header.tsx",
    fashionProductGrid: "builder/themes/fashion/product-grid.tsx",
    
    // Fitness theme
    fitnessEcommerceHero: "builder/themes/fitness/ecommerce-hero.tsx",
    fitnessFooter: "builder/themes/fitness/footer.tsx",
    fitnessHeader: "builder/themes/fitness/header.tsx",
    fitnessProductGrid: "builder/themes/fitness/product-grid.tsx",
    
    // Minimalist theme
    minimalistEcommerceHero: "builder/themes/minimalist/ecommerce-hero.tsx",
    minimalistFooter: "builder/themes/minimalist/footer.tsx",
    minimalistHeader: "builder/themes/minimalist/header.tsx",
    minimalistProductGrid: "builder/themes/minimalist/product-grid.tsx",
    
    // Performance theme
    performanceEcommerceHero: "builder/themes/performance/ecommerce-hero.tsx",
    performanceFooter: "builder/themes/performance/footer.tsx",
    performanceHeader: "builder/themes/performance/header.tsx",
    performanceProductGrid: "builder/themes/performance/product-grid.tsx",
    
    // Skincare theme
    skincareEcommerceHero: "builder/themes/skincare/ecommerce-hero.tsx",
    skincareFooter: "builder/themes/skincare/footer.tsx",
    skincareHeader: "builder/themes/skincare/header.tsx",
    skincareProductGrid: "builder/themes/skincare/product-grid.tsx",
    
    // Tavi theme
    taviEcommerceHero: "builder/themes/tavi/ecommerce-hero.tsx",
    taviFooter: "builder/themes/tavi/footer.tsx",
    taviHeader: "builder/themes/tavi/header.tsx",
    taviProductGrid: "builder/themes/tavi/product-grid.tsx",
    
    // Base components
    ecommerceHero: "builder/components/ecommerce-hero.tsx",
    footer: "builder/components/footer.tsx",
    header: "builder/components/header.tsx",
    productGrid: "builder/components/product-grid.tsx",
    categoryGrid: "builder/components/category-grid.tsx",
  };

  const filePath = sectionTypeToPath[sectionType];
  if (filePath && sectionProps[filePath as keyof typeof sectionProps]) {
    return sectionProps[filePath as keyof typeof sectionProps];
  }
  
  return undefined;
}

// Utility to convert color to hex if possible
function toHexColor(color: string | undefined): string | undefined {
  if (!color) return color;
  // If already hex, return as is
  if (/^#([0-9a-fA-F]{3}){1,2}$/.test(color)) return color;
  // If it's a named color or rgb(a), try to convert (basic support)
  // For now, just fallback to #000000 for invalid
  // You can expand this with a color library if needed
  return '#000000';
}

function conformSectionData(section: any, sectionProps: Record<string, string>): any {
  const conformed: any = {};
  for (const key in sectionProps) {
    // Example migration: ctaText → primaryButton.text, ctaLink → primaryButton.href
    if (key === "primaryButton") {
      const btn = section.primaryButton || {};
      conformed.primaryButton = {
        text: btn.text || section.ctaText || "Shop Now",
        href: btn.href || section.ctaLink || "/products"
      };
      continue;
    }
    // Convert color fields to hex
    if (["backgroundColor", "titleColor", "subtitleColor", "descriptionColor", "primaryColor", "secondaryColor"].includes(key)) {
      conformed[key] = toHexColor(section[key]);
      continue;
    }
    // Copy over if exists, else set undefined
    conformed[key] = section[key] !== undefined ? section[key] : undefined;
  }
  return conformed;
}

// Type guard to check if a string is a valid SectionType
function isValidSectionType(type: string): type is SectionType {
  const validTypes: SectionType[] = [
    'hero',
    'ecommerceHero', 'productGrid', 'categoryGrid', 'productDetails', 'header', 'footer',
    'fashionHeader', 'fashionEcommerceHero', 'fashionProductGrid', 'fashionFooter',
    'skincareHeader', 'skincareEcommerceHero', 'skincareProductGrid', 'skincareFooter',
    'fitnessHeader', 'fitnessEcommerceHero', 'fitnessProductGrid', 'fitnessFooter',
    'performanceHeader', 'performanceEcommerceHero', 'performanceProductGrid', 'performanceFooter',
    'taviHeader', 'taviEcommerceHero', 'taviProductGrid', 'taviFooter',
    'minimalistHeader', 'minimalistEcommerceHero', 'minimalistProductGrid', 'minimalistFooter'
  ];
  return validTypes.includes(type as SectionType);
}

interface AIChatResponse {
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

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Add per-user chat rate limiting using UserChatRateLimit table
    const CHAT_LIMIT = 100;
    const DAY_MS = 24 * 60 * 60 * 1000;

    const userId = session?.user?.id;
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let rateLimit = await db.userChatRateLimit.findUnique({ where: { userId } });
    const now = new Date();

    if (!rateLimit || now > rateLimit.resetAt) {
      // Create or reset the rate limit record
      rateLimit = await db.userChatRateLimit.upsert({
        where: { userId },
        update: { count: 0, resetAt: new Date(now.getTime() + DAY_MS) },
        create: { userId, count: 0, resetAt: new Date(now.getTime() + DAY_MS) },
      });
    }

    if (rateLimit.count >= CHAT_LIMIT) {
      return NextResponse.json(
        { error: "Rate limit exceeded. You can send up to 100 chats per day." },
        { status: 429 }
      );
    }

    // Increment and save
    await db.userChatRateLimit.update({
      where: { userId },
      data: { count: { increment: 1 } },
    });

    const { message, siteId, pageId, conversationHistory, revertAction, initialState, image } = await request.json();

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

    // Get template information
    const template = getTemplate(site.template);
    const allowedSections = template?.sections || [];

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
      template: {
        id: template?.id,
        name: template?.name,
        description: template?.description,
        allowedSections: allowedSections,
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
      // console.log('Executing revert action:', revertAction);
      try {
        // Special handling for initial checkpoint revert
        if (revertAction.description.includes('Initial state')) {
          await revertToInitialState(siteId, session.user.id, pageId, initialState);
          // console.log('Initial state revert executed successfully');
          return NextResponse.json({
            reply: `✅ Successfully reverted to initial state: ${revertAction.description}`,
            actions: [revertAction]
          });
        } else {
          await executeAction(revertAction, siteId, session.user.id, pageId);
          // console.log('Revert action executed successfully');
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

    // Detect user intent
    const intentResult = await detectIntent(message);
    console.log('Intent Detection Result:', intentResult);

    // Build modular prompt based on intent
    const modularPrompt = buildModularPrompt(intentResult);
    console.log('Modular Prompt:', modularPrompt);

    // Build comprehensive prompt with current page data
    let prompt = `${modularPrompt}\n\n=== CURRENT PAGE DATA ===\n`;
    
    prompt += `SITE INFO:\n- ID: ${pageContext.site.id}\n- Title: ${pageContext.site.title}\n- Description: ${pageContext.site.description || 'No description'}\n- Subdomain: ${pageContext.site.subdomain}\n- Template: ${pageContext.site.template}\n- Primary Color: ${pageContext.site.primaryColor}\n- Secondary Color: ${pageContext.site.secondaryColor}\n- Published: ${pageContext.site.isPublished}\n- Total Pages: ${pageContext.totalPages}\n\nTEMPLATE INFO:\n- Template ID: ${pageContext.template.id}\n- Template Name: ${pageContext.template.name}\n- Template Description: ${pageContext.template.description}\n- ALLOWED SECTIONS: ${pageContext.template.allowedSections.join(', ')}\n\nCURRENT PAGE: \"${pageContext.currentPage.title}\" (${pageContext.currentPage.slug})${pageContext.currentPage.isHomePage ? ' [HOME PAGE]' : ''}\nEXISTING SECTIONS ON THIS PAGE (${pageContext.currentPage.sections.length} total):\n`;
    prompt += pageContext.currentPage.sections.length > 0 ? pageContext.currentPage.sections.map(section => {
      const props = getSectionProps(section._type);
      let propsText = '';
      let conformedSection = section;
      if (props) {
        propsText = Object.entries(props)
          .filter(([key]) => !key.startsWith('_') && key !== 'className')
          .map(([key, type]) => `  - ${key}: ${type}`)
          .join('\n');
        conformedSection = conformSectionData(section, props);
      }
      return `  ${section._type} (key: ${section._key})\n     Current values (conformed): ${JSON.stringify(conformedSection, null, 6)}\n     Available props:\n${propsText || 'No props information available for this section type.'}`;
    }).join('\n') : '  No sections exist on this page yet.';

    prompt += `\nSECTION PROPS REFERENCE:\n`;
    prompt += pageContext.currentPage.sections.length > 0 ? pageContext.currentPage.sections.map(section => {
  const props = getSectionProps(section._type);
  if (props) {
    const propsText = Object.entries(props)
      .filter(([key]) => !key.startsWith('_') && key !== 'className') // Filter out internal props
      .map(([key, type]) => `  - ${key}: ${type}`)
      .join('\n');
    return `\nSECTION TYPE: ${section._type} (key: ${section._key})
Available props:
${propsText}`;
  }
  return `\nSECTION TYPE: ${section._type} (key: ${section._key})
No props information available for this section type.`;
    }).join('\n') : 'No sections to show props for.';

    prompt += `\nPRODUCTS (${pageContext.products.length} total):\n`;
    prompt += pageContext.products.map(product => `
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
`).join('\n');

    prompt += `\n=== END PAGE DATA ===\n\n`;

    if (conversationHistory && conversationHistory.length > 0) {
      prompt += `CONVERSATION HISTORY:\n`;
      const recentHistory = conversationHistory.slice(-6); // Last 6 messages to save tokens
      recentHistory.forEach((msg: { role: string; content: string }) => {
        prompt += `${msg.role.toUpperCase()}: ${msg.content}\n`;
      });
      prompt += `\n`;
    }

    prompt += `CURRENT USER REQUEST: "${message}"

`;
    if (image) {
      prompt += `IMAGE PROVIDED: ${image}
Use this image for any logo or image field if requested.\n`;
    }
    prompt += `BEFORE RESPONDING: Check the CURRENT PAGE DATA above to see what sections already exist on this page.\n`;
    prompt += `RESPOND WITH JSON ONLY - No other text. Include actions array for ANY change request.\n`;
    prompt += `Example: {"reply": "I've updated the hero headline to 'Welcome to our store'", "actions": [{"type": "update_section", "target": "section_key_here", "data": {"headline": "Welcome to our store"}}]}`;

    // Log the prompt for debugging
    console.log("=== AI CHATBOT PROMPT START ===\n" + prompt + "\n=== AI CHATBOT PROMPT END ===");

    // Get AI response
    const result = await mainModel.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Log the raw AI response for debugging
    console.log("=== AI CHATBOT RAW RESPONSE START ===\n" + text + "\n=== AI CHATBOT RAW RESPONSE END ===");

    // Parse AI response
    let aiResponse: AIChatResponse;
    try {
      // console.log('Raw AI response:', text);
      // Extract JSON from response (handle cases where AI includes extra text)
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        aiResponse = JSON.parse(jsonMatch[0]);
        console.log('Parsed AI response:', JSON.stringify(aiResponse, null, 2));
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (_error) {
      // console.error('Failed to parse AI response:', error);
      // console.error('Raw response was:', text);
      aiResponse = {
        reply: "I understand what you want to do, but I'm having trouble processing the request. Could you try rephrasing it?",
      };
    }

    // Add structured thinking output to the response
    const thinkingOutput = `**Understanding the User's Intent**

${intentResult.thinking}`;

    aiResponse.thinking = thinkingOutput;
    aiResponse.userAnalysis = intentResult.userAnalysis;

    // Post-process AI actions to ensure images are only attached to allowed fields and logo is always an object
    const allowedImageFields = ["logoUrl", "backgroundImage", "image", "images", "logo", "src"];
    let imageFieldWarning = false;
    if (aiResponse.actions && aiResponse.actions.length > 0) {
      for (const action of aiResponse.actions) {
        console.log('Processing action:', JSON.stringify(action, null, 2));
        if (action.data && typeof action.data === "object") {
          const dataObj = action.data as Record<string, any>;
          // Fix logoUrl -> logo: { src: logoUrl }
          if (typeof dataObj.logoUrl === "string" && dataObj.logoUrl.startsWith("http")) {
            dataObj.logo = { src: dataObj.logoUrl };
            delete dataObj.logoUrl;
          }
          // Fix logo as string -> logo: { src: logo }
          if (typeof dataObj.logo === "string" && dataObj.logo.startsWith("http")) {
            dataObj.logo = { src: dataObj.logo };
          }
          for (const key of Object.keys(dataObj)) {
            const value = dataObj[key];
            if (typeof value === "string" && value.startsWith("http") && value.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i)) {
              if (!allowedImageFields.includes(key)) {
                delete dataObj[key];
                imageFieldWarning = true;
              }
            }
          }
        }
      }
    }
    if (imageFieldWarning) {
      aiResponse.reply = (aiResponse.reply || "") + "\n\nNote: An image was provided, but it was only attached to allowed fields (logo, logo.src, backgroundImage, image, images, src). If you want to use the image elsewhere, please clarify.";
    }

    // Execute actions if provided
    if (aiResponse.actions && aiResponse.actions.length > 0) {
      // console.log(`Executing ${aiResponse.actions.length} actions:`, aiResponse.actions);
      for (const action of aiResponse.actions) {
        try {
          // console.log('Executing action:', action);
          await executeAction(action, siteId, session.user.id, pageId);
          // console.log('Action executed successfully');
        } catch (error) {
          // console.error('Failed to execute action:', action, error);
          
          // Provide specific error messages for template restrictions
          if (error instanceof Error && error.message.includes('not allowed by the current template')) {
            aiResponse.reply = `❌ ${error.message}. Please choose from the available sections for this template.`;
          } else {
            aiResponse.reply += "\n\nNote: Some changes couldn't be applied automatically. You may need to make them manually.";
          }
        }
      }
    } else {
      // console.log('No actions to execute');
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
            sections[sectionIndex] = { ...sections[sectionIndex], ...action.data };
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
async function revertToInitialState(siteId: string, userId: string, pageId: string, initialState?: {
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