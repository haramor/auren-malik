import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini models
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const intentModel = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-8b' }); // Smaller, faster model

// Intent detection types
export interface IntentResult {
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

// Intent detection function
export async function detectIntent(message: string): Promise<IntentResult & { userAnalysis?: string }> {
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
export function detectIntentFallback(message: string): IntentResult {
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