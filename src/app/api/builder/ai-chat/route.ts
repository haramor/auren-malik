import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { Section } from '@/types/builder';
import { getTemplate } from '@/builder/utils';
import { detectIntent } from './intent';
import { buildModularPrompt } from './prompts';
import { executeAction, revertToInitialState, type AIChatResponse } from './actions';
import { getSectionProps, conformSectionData } from './utils';
import { loadTemplateContext } from '@/builder/template-context';
import templateComponentsData from '@/builder/template-components.json';

// Initialize models
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const intentModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' }); // Smarter model for intent analysis
const actionModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' }); // Flash model for actions

// Load template components context
let templateComponentsContext: string = 'Template components context not available';
let contextLoadTime: number = 0;

async function getTemplateComponentsContext(): Promise<string> {
  const now = Date.now();
  
  // Reload context if it's older than 5 minutes or doesn't exist
  if (templateComponentsContext === 'Template components context not available' || (now - contextLoadTime) > 5 * 60 * 1000) {
    try {
      const context = loadTemplateContext('compact');
      templateComponentsContext = typeof context === 'string' ? context : JSON.stringify(context);
      contextLoadTime = now;
      console.log('✅ Template components context loaded successfully');
    } catch (error) {
      console.error('❌ Failed to load template components context:', error);
      templateComponentsContext = 'Template components context not available';
    }
  }
  
  return templateComponentsContext;
}

// New function to analyze intent and determine required context
async function analyzeIntentAndContext(
  message: string,
  pageContext: {
    site: {
      id: string;
      title: string;
      description: string | null;
      subdomain: string;
      template: string;
      primaryColor: string;
      secondaryColor: string;
      isPublished: boolean;
      customDomain: string | null;
      header: Section | null;
      footer: Section | null;
    };
    currentPage: {
      id: string;
      title: string;
      slug: string;
      isHomePage: boolean;
      sections: Section[];
    };
    template: {
      id: string | undefined;
      name: string | undefined;
      description: string | undefined;
      allowedSections: string[];
    };
    totalPages: number;
    products: Array<{
      id: string;
      title: string;
      slug: string;
      shortDescription: string | null;
      description: string | null;
      basePrice: number;
      category: string;
      sku: string | null;
      available: boolean;
      inventory: unknown;
      hasVariants: boolean;
      variantDimensions: unknown;
      variants: unknown;
      specifications: unknown;
      featured: boolean;
      tags: unknown;
      seoTitle: string | null;
      seoDescription: string | null;
      images: unknown;
      createdAt: Date;
      updatedAt: Date;
    }>;
  },
  conversationHistory: Array<{ role: string; content: string }>
): Promise<{
  intent: string;
  affectedSections: string[];
  needsProducts: boolean;
  needsHeaderFooter: boolean;
  needsTemplateContext: boolean;
  reasoning: string;
}> {
  const intentPrompt = `You are an intelligent context analyzer for a website builder. Analyze the user's request and determine what context is needed.

USER REQUEST: "${message}"

CURRENT PAGE DATA:
- Page Title: "${pageContext.currentPage.title}"
- Page Slug: "${pageContext.currentPage.slug}"
- Is Home Page: ${pageContext.currentPage.isHomePage}
- Existing Sections: ${pageContext.currentPage.sections.map((s: { _type: string; _key: string }) => `${s._type} (key: ${s._key})`).join(', ')}

SITE-LEVEL COMPONENTS:
- Site Header: ${pageContext.site.header ? `${pageContext.site.header._type} (key: ${pageContext.site.header._key})` : 'None'}
- Site Footer: ${pageContext.site.footer ? `${pageContext.site.footer._type} (key: ${pageContext.site.footer._key})` : 'None'}

CONVERSATION HISTORY:
${conversationHistory.slice(-3).map(msg => `${msg.role}: ${msg.content}`).join('\n')}

ANALYZE AND RETURN JSON ONLY:
{
  "intent": "update_section|add_section|move_section|delete_section|update_site",
  "affectedSections": ["actual_section_key_1", "actual_section_key_2"], // Use the ACTUAL section keys from above, NOT section types
  "needsProducts": true/false, // Whether product data is needed
  "needsHeaderFooter": true/false, // Whether header/footer context is needed
  "needsTemplateContext": true/false, // Whether template component source code is needed
  "reasoning": "Brief explanation of why this context is needed"
}

GUIDELINES:
- **CRITICAL: When users mention "header", "footer", "navigation", "menu" → these are SITE-LEVEL components, NOT page sections**
- **CRITICAL: For site-level components, use intent: "update_site" and include them in affectedSections as "header" or "footer"**
- **CRITICAL: Site-level components are stored in site.header and site.footer, but should be included in affectedSections for consistency**
- For updates to existing page sections, include their ACTUAL section keys (the part after "key:") in affectedSections
- For new sections, set needsTemplateContext to true
- Only include products if user mentions products, product grids, or e-commerce features
- Only include header/footer if user mentions navigation, header, or footer
- Only include template context if user wants to add new sections or needs component details
- Be conservative - prefer less context over more, but NEVER skip affected sections

SITE-LEVEL vs PAGE-LEVEL COMPONENTS:
- **SITE-LEVEL: header, footer (stored in site.header, site.footer) → use update_site action, include in affectedSections**
- **PAGE-LEVEL: hero sections, product grids, etc. (stored in page.sections) → use update_section action**

SECTION IDENTIFICATION RULES:
- **If user mentions "header", "navigation", "menu" → this is a SITE-LEVEL component. Set needsHeaderFooter: true, intent: "update_site", and include "header" in affectedSections**
- **If user mentions "footer" → this is a SITE-LEVEL component. Set needsHeaderFooter: true, intent: "update_site", and include "footer" in affectedSections**
- **If user mentions "heading" or "heading text" → this refers to the SITE HEADER, NOT the hero section. Set needsHeaderFooter: true, intent: "update_site", and include "header" in affectedSections**
- If user mentions "hero", "title", "headline" → find the ecommerceHero section and use its key
- If user mentions "products", "grid", "catalog" → find the productGrid section and use its key
- If user mentions specific content → identify which section contains that content and use its key

**CRITICAL: The word "heading" refers to the SITE HEADER, not the hero section title. When users say "change the heading" or "heading text", they mean the site header.**

**CRITICAL: Headers and footers are SITE-LEVEL components stored in site.header and site.footer. They are NOT page sections. When users mention "header" or "footer", use update_site action, NOT update_section.**

EXAMPLES:
- User: "change the header title" → intent: "update_site", needsHeaderFooter: true, affectedSections: ["header"]
- User: "change the heading" → intent: "update_site", needsHeaderFooter: true, affectedSections: ["header"]
- User: "change the heading text" → intent: "update_site", needsHeaderFooter: true, affectedSections: ["header"]
- User: "update the navigation" → intent: "update_site", needsHeaderFooter: true, affectedSections: ["header"]
- User: "change the hero title" → intent: "update_section", affectedSections: ["hero"]
- User: "update the footer" → intent: "update_site", needsHeaderFooter: true, affectedSections: ["footer"]

JSON ONLY:`;

  try {
    const result = await intentModel.generateContent(intentPrompt);
    const response = await result.response;
    const text = response.text();
    
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    } else {
      throw new Error('No JSON found in intent analysis response');
    }
  } catch (error) {
    console.error('Intent analysis failed:', error);
    // Fallback to conservative defaults
    return {
      intent: 'update_section',
      affectedSections: [],
      needsProducts: false,
      needsHeaderFooter: false,
      needsTemplateContext: false,
      reasoning: 'Fallback analysis due to error'
    };
  }
}

// New function to build targeted context for action agent
function buildTargetedContext(
  pageContext: {
    site: {
      id: string;
      title: string;
      description: string | null;
      subdomain: string;
      template: string;
      primaryColor: string;
      secondaryColor: string;
      isPublished: boolean;
      customDomain: string | null;
      header: Section | null;
      footer: Section | null;
    };
    currentPage: {
      id: string;
      title: string;
      slug: string;
      isHomePage: boolean;
      sections: Section[];
    };
    template: {
      id: string | undefined;
      name: string | undefined;
      description: string | undefined;
      allowedSections: string[];
    };
    totalPages: number;
    products: Array<{
      id: string;
      title: string;
      slug: string;
      shortDescription: string | null;
      description: string | null;
      basePrice: number;
      category: string;
      sku: string | null;
      available: boolean;
      inventory: unknown;
      hasVariants: boolean;
      variantDimensions: unknown;
      variants: unknown;
      specifications: unknown;
      featured: boolean;
      tags: unknown;
      seoTitle: string | null;
      seoDescription: string | null;
      images: unknown;
      createdAt: Date;
      updatedAt: Date;
    }>;
  },
  intentAnalysis: {
    intent: string;
    affectedSections: string[];
    needsProducts: boolean;
    needsHeaderFooter: boolean;
    needsTemplateContext: boolean;
    reasoning: string;
  },
  templateContext: string
): string {
  let context = `=== TARGETED CONTEXT ===\n`;
  
  // Current page status
  context += `CURRENT PAGE: "${pageContext.currentPage.title}" (${pageContext.currentPage.slug})${pageContext.currentPage.isHomePage ? ' [HOME PAGE]' : ''}\n`;
  
  // Add section key mapping for easy reference
  context += `\nSECTION KEY MAPPING (USE THESE EXACT KEYS):\n`;
  pageContext.currentPage.sections.forEach((section: { _type: string; _key: string }) => {
    context += `- ${section._type}: "${section._key}"\n`;
  });
  
  // Add site-level header/footer keys if they exist
  if (pageContext.site.header) {
    context += `- site.header: "header" (use update_site action)\n`;
  }
  if (pageContext.site.footer) {
    context += `- site.footer: "footer" (use update_site action)\n`;
  }
  
  context += `\n`;
  
  // Always include affected sections with their source code (ground truth)
  if (intentAnalysis.affectedSections.length > 0) {
    context += `\nAFFECTED SECTIONS (GROUND TRUTH):\n`;
    
    // Handle page sections
    pageContext.currentPage.sections.forEach((section) => {
      if (intentAnalysis.affectedSections.includes(section._key)) {
        const props = getSectionProps(section._type);
        let conformedSection = section;
        if (props) {
          conformedSection = conformSectionData(section, props);
        }
        context += `\n${section._type} (key: ${section._key}):\n`;
        context += `Current data: ${JSON.stringify(conformedSection, null, 2)}\n`;
        if (props) {
          const propsText = Object.entries(props)
            .filter(([key]) => !key.startsWith('_') && key !== 'className')
            .map(([key, type]) => `  - ${key}: ${type}`)
            .join('\n');
          context += `Available props:\n${propsText}\n`;
        }
        
        // Include actual source code for affected sections (ground truth)
        try {
          const themeName = pageContext.site.template;
          // Extract the base component name without theme prefix
          // e.g., "fitnessEcommerceHero" -> "ecommerce-hero"
          const baseComponentName = section._type.replace(/^[a-z]+/, ''); // Remove theme prefix
          const sectionType = baseComponentName.replace(/([A-Z])/g, '-$1').toLowerCase().replace(/^-/, '');
          
          const themeData = (templateComponentsData as { themes: Record<string, { components: Record<string, { content: string }> }> }).themes[themeName];
          if (themeData?.components[sectionType]) {
            const sourceCode = themeData.components[sectionType].content;
            context += `\nSOURCE CODE (GROUND TRUTH):\n\`\`\`tsx\n${sourceCode}\n\`\`\`\n`;
          } else {
            context += `\nSOURCE CODE: Not available for ${sectionType} in ${themeName} theme\n`;
          }
        } catch (error) {
          context += `\nSOURCE CODE: Error loading source code - ${error}\n`;
        }
      }
    });
    
    // Handle site-level components (header/footer)
    if (intentAnalysis.affectedSections.includes('header') && pageContext.site.header) {
      context += `\nsite.header (key: header):\n`;
      context += `Current data: ${JSON.stringify(pageContext.site.header, null, 2)}\n`;
      context += `Available props: title, logo, navigation, showCart, showAccount, showSearch\n`;
      
      // Include source code for header component
      try {
        const themeName = pageContext.site.template;
        const themeData = (templateComponentsData as { themes: Record<string, { components: Record<string, { content: string }> }> }).themes[themeName];
        if (themeData?.components['header']) {
          const sourceCode = themeData.components['header'].content;
          context += `\nSOURCE CODE (GROUND TRUTH):\n\`\`\`tsx\n${sourceCode}\n\`\`\`\n`;
        } else {
          context += `\nSOURCE CODE: Not available for header in ${themeName} theme\n`;
        }
      } catch (error) {
        context += `\nSOURCE CODE: Error loading source code - ${error}\n`;
      }
    }
    
    if (intentAnalysis.affectedSections.includes('footer') && pageContext.site.footer) {
      context += `\nsite.footer (key: footer):\n`;
      context += `Current data: ${JSON.stringify(pageContext.site.footer, null, 2)}\n`;
      context += `Available props: logo, description, socialLinks, companyLinks, supportLinks, legalLinks\n`;
      
      // Include source code for footer component
      try {
        const themeName = pageContext.site.template;
        const themeData = (templateComponentsData as { themes: Record<string, { components: Record<string, { content: string }> }> }).themes[themeName];
        if (themeData?.components['footer']) {
          const sourceCode = themeData.components['footer'].content;
          context += `\nSOURCE CODE (GROUND TRUTH):\n\`\`\`tsx\n${sourceCode}\n\`\`\`\n`;
        } else {
          context += `\nSOURCE CODE: Not available for footer in ${themeName} theme\n`;
        }
      } catch (error) {
        context += `\nSOURCE CODE: Error loading source code - ${error}\n`;
      }
    }
  }
  // Note: We don't include ALL sections anymore when affectedSections is empty
  // This prevents wasting context on irrelevant sections
  
  // Include products only if needed
  if (intentAnalysis.needsProducts && pageContext.products.length > 0) {
    context += `\nPRODUCTS (${pageContext.products.length} total):\n`;
    pageContext.products.forEach((product) => {
      context += `\nID: ${product.id}\n`;
      context += `Title: ${product.title} ($${(product.basePrice / 100).toFixed(2)})\n`;
      context += `Slug: ${product.slug}\n`;
      context += `Category: ${product.category}\n`;
      context += `Available: ${product.available ? 'Yes' : 'No'}\n`;
    });
  }
  
  // Include header/footer only if needed
  if (intentAnalysis.needsHeaderFooter) {
    context += `\nSITE HEADER: ${pageContext.site.header ? JSON.stringify(pageContext.site.header, null, 2) : 'Not configured'}\n`;
    context += `SITE FOOTER: ${pageContext.site.footer ? JSON.stringify(pageContext.site.footer, null, 2) : 'Not configured'}\n`;
  }
  
  // Include template context only if needed (for new sections or component details)
  if (intentAnalysis.needsTemplateContext) {
    context += `\n=== TEMPLATE COMPONENTS CONTEXT ===\n${templateContext}\n`;
  }
  
  context += `\n=== END CONTEXT ===\n`;
  return context;
}

// Function to convert color names to hex codes
function convertColorNamesToHex(data: Record<string, unknown>) {
  const colorNameMap: Record<string, string> = {
    'red': '#FF0000',
    'green': '#00FF00',
    'blue': '#0000FF',
    'yellow': '#FFFF00',
    'orange': '#FFA500',
    'purple': '#800080',
    'pink': '#FFC0CB',
    'brown': '#A52A2A',
    'black': '#000000',
    'white': '#FFFFFF',
    'gray': '#808080',
    'lightgray': '#D3D3D3',
    'darkgray': '#A9A9A9',
    'transparent': 'transparent',
  };

  for (const key in data) {
    const value = data[key];
    if (typeof value === 'string' && colorNameMap[value.toLowerCase()]) {
      data[key] = colorNameMap[value.toLowerCase()];
    }
  }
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

    // Prepare context for AI - include site-level header/footer and page sections
    console.log('🔍 AI Context - Site Header:', site.header ? 'EXISTS' : 'NOT FOUND');
    console.log('🔍 AI Context - Site Footer:', site.footer ? 'EXISTS' : 'NOT FOUND');
    console.log('🔍 AI Context - Current Page Sections:', Array.isArray(currentPage.sections) ? currentPage.sections.length : 0);
    
    if (site.header && typeof site.header === 'object' && site.header !== null) {
      // Type guard to check if header has showSearch property
      const header = site.header as Record<string, unknown>;
      const hasShowSearch = 'showSearch' in header;
      const hasCategories = 'categories' in header;
      
      console.log('🔍 AI Context - Header showSearch:', hasShowSearch ? (header.showSearch as boolean) : 'N/A');
      console.log('🔍 AI Context - Header categories:', hasCategories ? 
        (header.categories as Array<{ name: string }>)?.map(c => c.name) : 'N/A');
    }
    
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
        header: site.header as unknown as Section,
        footer: site.footer as unknown as Section,
      },
      currentPage: {
        id: currentPage.id,
        title: currentPage.title,
        slug: currentPage.slug,
        isHomePage: currentPage.isHomePage,
        sections: Array.isArray(currentPage.sections) ? currentPage.sections as unknown as Section[] : [],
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

    // Get template components context
    const templateContext = await getTemplateComponentsContext();

    // Analyze intent and determine required context
    const intentAnalysis = await analyzeIntentAndContext(message, pageContext, conversationHistory || []);
    console.log('Intent Analysis Result:', intentAnalysis);

    // Build targeted context for the action agent
    const targetedContext = buildTargetedContext(pageContext, intentAnalysis, templateContext);
    console.log('Targeted Context for Action Agent:', targetedContext);
    
    // Debug: Show available section keys
    console.log('Available section keys:', pageContext.currentPage.sections.map(s => `${s._type}: ${s._key}`));

    // Build modular prompt based on intent
    const modularPrompt = buildModularPrompt(intentResult);
    
    console.log('🔍 AI Prompt includes header/footer guidance:', modularPrompt.includes('header') || modularPrompt.includes('footer'));
    console.log('Modular Prompt:', modularPrompt);

    // Build action agent prompt with targeted context
    let actionPrompt = `${modularPrompt}\n\n${targetedContext}\n\n`;

    if (conversationHistory && conversationHistory.length > 0) {
      actionPrompt += `CONVERSATION HISTORY:\n`;
      const recentHistory = conversationHistory.slice(-3); // Last 3 messages to save tokens
      recentHistory.forEach((msg: { role: string; content: string }) => {
        actionPrompt += `${msg.role.toUpperCase()}: ${msg.content}\n`;
      });
      actionPrompt += `\n`;
    }

    actionPrompt += `CURRENT USER REQUEST: "${message}"

`;
    if (image) {
      actionPrompt += `IMAGE PROVIDED: ${image}
Use this image for any logo or image field if requested.\n`;
    }
    actionPrompt += `BEFORE RESPONDING: Check the TARGETED CONTEXT above to see what sections are affected.\n`;
    actionPrompt += `RESPOND WITH JSON ONLY - No other text. Include actions array for ANY change request.\n`;
    actionPrompt += `CRITICAL: Use the EXACT section keys from the SECTION KEY MAPPING above. Copy them exactly as shown.\n`;
    actionPrompt += `DO NOT make up fake section keys. Use the REAL section keys from the mapping.\n`;
    actionPrompt += `CRITICAL: ALL COLOR VALUES MUST BE HEX CODES (e.g., "#FF0000", "#00FF00", "#0000FF")\n`;
    actionPrompt += `NEVER use color names like "red", "blue", "green", "white", "black" - ALWAYS use hex codes!\n`;
    actionPrompt += `IMPORTANT: Headers and footers are site-level components. Use update_site action for header/footer changes, NOT update_section.\n`;
    actionPrompt += `COPY THE EXACT SECTION KEY: If you see "fitnessEcommerceHero: "hero-abc123"", use "hero-abc123" as the target.\n`;
    actionPrompt += `SITE-LEVEL COMPONENTS: When the intent is update_site, use target: "header" for header changes and target: "footer" for footer changes.\n`;
    actionPrompt += `Example: {"reply": "I've updated the hero headline to 'Welcome to our store'", "actions": [{"type": "update_section", "target": "hero-section-123", "data": {"headline": "Welcome to our store"}}]}`;

    // Log the action prompt for debugging
    console.log("=== ACTION AGENT PROMPT START ===\n" + actionPrompt + "\n=== ACTION AGENT PROMPT END ===");

    // Get AI response from action agent
    const result = await actionModel.generateContent(actionPrompt);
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
    const thinkingOutput = `**Intent Analysis**

${intentAnalysis.reasoning}

**Understanding the User's Intent**

${intentResult.thinking}`;

    aiResponse.thinking = thinkingOutput;
    aiResponse.userAnalysis = intentResult.userAnalysis;

    // Post-process AI actions to ensure images are only attached to allowed fields and logo is always an object
    const allowedImageFields = ["logoUrl", "backgroundImage", "image", "images", "logo", "src"];
    let imageFieldWarning = false;
    if (aiResponse.actions && aiResponse.actions.length > 0) {
      for (const action of aiResponse.actions) {
        console.log('Processing action:', JSON.stringify(action, null, 2));
        
        // Fix placeholder section keys - DISABLED: Now using SECTION KEY MAPPING
        /*
        if (action.type === 'update_section' && action.target === 'section_key_here') {
          // Find the first affected section from the intent analysis
          if (intentAnalysis.affectedSections.length > 0) {
            action.target = intentAnalysis.affectedSections[0];
            console.log('Fixed placeholder section key to:', action.target);
          } else {
            // Fallback: find the first section of any type that matches the action data
            const matchingSection = pageContext.currentPage.sections.find(s => {
              // If action has _type in data, match by that
              if (action.data && typeof action.data === 'object' && '_type' in action.data) {
                return s._type === (action.data as any)._type;
              }
              // Otherwise, just take the first section
              return true;
            });
            if (matchingSection) {
              action.target = matchingSection._key;
              console.log('Fixed placeholder section key to:', action.target);
            }
          }
        }
        
        // Fix fake section keys (like "fitness-hero-section-123") that don't exist
        if (action.type === 'update_section' && action.target) {
          const sectionExists = pageContext.currentPage.sections.some(s => s._key === action.target);
          if (!sectionExists) {
            console.log('Section key not found:', action.target, 'Attempting to fix...');
            
            // Special handling for site-level header/footer
            if (action.target === 'header' || action.target === 'footer') {
              console.log('Converting to update_site action for site-level', action.target);
              action.type = 'update_site';
              action.target = action.target; // Keep the target as 'header' or 'footer'
              // The data structure remains the same for update_site
            } else {
              // Try to find a matching section by type
              let expectedSectionType = null;
              
              // First, try to get the type from the action data
              if (action.data && typeof action.data === 'object' && '_type' in action.data) {
                expectedSectionType = (action.data as any)._type;
              }
              
              // If not found in action data, check if the target is actually a section type
              if (!expectedSectionType) {
                // Check if the target matches any known section types
                const knownSectionTypes = [
                  'header', 'footer', 'hero', 'ecommerceHero', 'fitnessEcommerceHero', 
                  'productGrid', 'fashionEcommerceHero', 'skincareEcommerceHero'
                ];
                if (knownSectionTypes.includes(action.target)) {
                  expectedSectionType = action.target;
                }
              }
              
              // If still not found, try to infer from the target name
              if (!expectedSectionType && typeof action.target === 'string') {
                if (action.target.includes('fitness') || action.target.includes('hero')) {
                  expectedSectionType = 'fitnessEcommerceHero';
                } else if (action.target.includes('product') || action.target.includes('grid')) {
                  expectedSectionType = 'productGrid';
                } else if (action.target.includes('header')) {
                  expectedSectionType = 'header';
                } else if (action.target.includes('footer')) {
                  expectedSectionType = 'footer';
                }
              }
              
              // If still not found, try to infer from the user's request context
              if (!expectedSectionType && message.toLowerCase().includes('fitness')) {
                expectedSectionType = 'fitnessEcommerceHero';
              } else if (!expectedSectionType && message.toLowerCase().includes('hero')) {
                expectedSectionType = 'ecommerceHero';
              } else if (!expectedSectionType && message.toLowerCase().includes('header')) {
                expectedSectionType = 'header';
              } else if (!expectedSectionType && message.toLowerCase().includes('footer')) {
                expectedSectionType = 'footer';
              }
              
              const matchingSection = expectedSectionType 
                ? pageContext.currentPage.sections.find(s => s._type === expectedSectionType)
                : null;
                
              if (matchingSection) {
                action.target = matchingSection._key;
                console.log('Fixed section type to actual key:', expectedSectionType, '->', action.target);
              } else {
                // Last resort: use the first section
                if (pageContext.currentPage.sections.length > 0) {
                  action.target = pageContext.currentPage.sections[0]._key;
                  console.log('Fixed to first available section key:', action.target);
                }
              }
            }
          }
        }
        */
        
        if (action.data && typeof action.data === "object") {
          const dataObj = action.data as Record<string, unknown>;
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

    // Post-process actions to convert color names to hex codes
    if (aiResponse.actions && aiResponse.actions.length > 0) {
      for (const action of aiResponse.actions) {
        if (action.data && typeof action.data === "object") {
          convertColorNamesToHex(action.data as Record<string, unknown>);
        }
      }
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