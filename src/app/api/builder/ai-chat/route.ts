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

// Initialize main Gemini model
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const mainModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' }); // Main model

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

    // Build modular prompt based on intent
    const modularPrompt = buildModularPrompt(intentResult);
    
    console.log('🔍 AI Prompt includes header/footer guidance:', modularPrompt.includes('header') || modularPrompt.includes('footer'));
    console.log('Modular Prompt:', modularPrompt);

    // Get template components context
    const templateContext = await getTemplateComponentsContext();

    // Build comprehensive prompt with current page data
    let prompt = `${modularPrompt}\n\n=== TEMPLATE COMPONENTS CONTEXT ===\n${templateContext}\n\n=== CURRENT PAGE DATA ===\n`;
    
    prompt += `SITE INFO:\n- ID: ${pageContext.site.id}\n- Title: ${pageContext.site.title}\n- Description: ${pageContext.site.description || 'No description'}\n- Subdomain: ${pageContext.site.subdomain}\n- Template: ${pageContext.site.template}\n- Primary Color: ${pageContext.site.primaryColor}\n- Secondary Color: ${pageContext.site.secondaryColor}\n- Published: ${pageContext.site.isPublished}\n- Total Pages: ${pageContext.totalPages}\n\nSITE-LEVEL HEADER & FOOTER:\n`;
    
    if (pageContext.site.header) {
      prompt += `- HEADER EXISTS: ${JSON.stringify(pageContext.site.header, null, 2)}\n`;
    } else {
      prompt += `- HEADER: Not configured\n`;
    }
    
    if (pageContext.site.footer) {
      prompt += `- FOOTER EXISTS: ${JSON.stringify(pageContext.site.footer, null, 2)}\n`;
    } else {
      prompt += `- FOOTER: Not configured\n`;
    }
    
    prompt += `\nTEMPLATE INFO:\n- Template ID: ${pageContext.template.id}\n- Template Name: ${pageContext.template.name}\n- Template Description: ${pageContext.template.description}\n- ALLOWED SECTIONS: ${pageContext.template.allowedSections.join(', ')}\n\nCURRENT PAGE: \"${pageContext.currentPage.title}\" (${pageContext.currentPage.slug})${pageContext.currentPage.isHomePage ? ' [HOME PAGE]' : ''}\nEXISTING SECTIONS ON THIS PAGE (${pageContext.currentPage.sections.length} total):\n`;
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