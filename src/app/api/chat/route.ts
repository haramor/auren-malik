// // src/app/api/chat/route.ts
// import { GoogleGenerativeAI } from "@google/generative-ai";
// import { NextResponse } from 'next/server';

// // Initialize Gemini
// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
// const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

// type DesignStep = 
//   | 'welcome' 
//   // 'profile-setup' is now merged into 'welcome' in page.tsx, so we can remove it from here if not used
//   | 'product-suggestions' 
//   | 'product-selection' 
//   | 'product-design' 
//   | 'store-theme' 
//   | 'storefront-preview' 
//   | 'pricing' 
//   | 'factory-approval' 
//   | 'final-launch';

// interface ChatContext {
//   step: DesignStep;
//   instagramUsername?: string;
//   userProfile?: {
//     vibe?: string;
//     audience?: string;
//     interests?: string;
//     uploadedPhotos?: any[];
//   };
//   selectedProduct?: string;
//   productDesign?: {
//     customText?: string;
//     logoUrl?: string;
//     designPreferences?: string;
//   };
//   selectedTheme?: string;
//   selectedPricing?: string; // This is correctly defined here
//   setupType?: string;
//   regenerate?: boolean;
//   confirmation?: string;
//   customization?: string;
//   changes?: string;
// }

// // Master prompt for all responses
// const MASTER_PROMPT_INJECTION = `
// Be ultra concise, use as few words as possible to convey all necessary information. Be very convincing and hook the influencer/user as well as you can.
// `;

// const STEP_PROMPTS: Record<DesignStep, string> = {
//   welcome: `You are a brand builder assistant helping users launch their personal brand. 
// Be enthusiastic and encouraging. Guide them through the onboarding process with clear next steps.`,

//   // Since 'profile-setup' is being merged into 'welcome' in page.tsx, we can adjust or remove this if not explicitly needed
//  // For now, keeping it here for clarity if it's still referenced somewhere else, but it won't be hit by the new page.tsx logic for welcome
// //   'profile-setup': `Help users set up their profile by understanding their audience and brand vibe. 
// // If they provided Instagram, analyze their content style and audience.
// // If they uploaded photos, analyze the visual style and aesthetic.
// // Ask follow-up questions to understand their target audience demographics and interests.
// // Be encouraging and help them see the potential in their brand.`,

//   'product-suggestions': `Based on the user's profile, vibe, and audience, suggest 3 specific product categories that would work well for their brand.
// Each suggestion should be exciting and tailored to their niche.
// Consider trending products, their audience demographics, and profit potential.
// Be specific about why each product fits their brand.`,

//   'product-selection': `The user has selected a product category. Confirm their choice and get them excited about the possibilities.
// Explain how this product aligns with their brand and audience.
// Ask about any specific customization ideas they might have.
// Guide them toward the design phase with enthusiasm.`,

//   'product-design': `Help the user customize their product design. 
// Ask about custom text, quotes, colors, logos, and overall aesthetic.
// Be encouraging about their creative vision and provide helpful suggestions.
// Guide them through the design process step by step.`,

//   'store-theme': `Present store theme options that match their brand aesthetic.
// Each theme should reflect their personality and appeal to their target audience.
// Consider their product type and brand vibe when suggesting themes.`,

//   'storefront-preview': `Generate a preview of their online store with the selected theme and product.
// Show them how professional and appealing their store will look.
// Include store name suggestions based on their brand.
// Make them excited about their business potential.`,

//   pricing: `Present 3 pricing strategy options with clear profit calculations:
// 1. Premium Strategy - Higher margins, luxury positioning
// 2. Competitive Strategy - Market-rate pricing, volume focus  
// 3. Value Strategy - Lower entry price, mass appeal
// Show profit potential and explain the strategy behind each option.`,

//   'factory-approval': `Confirm that the factory has approved their product and is creating samples.
// Be professional yet exciting about this milestone.
// Prepare them for the pricing phase.`,

//   'final-launch': `Congratulate them on completing their brand setup!
// Show excitement about their profit potential and business launch.
// Provide clear next steps for going live with their store.`
// };

// // Sample data generators (these will still be used to populate structured data like products, themes, pricing, etc.)
// const generateProductSuggestions = (userProfile: any, instagramUsername?: string) => {
//   const suggestions = [
//     {
//       name: "Custom Phone Cases",
//       description: "Trendy phone cases with your personal quotes and aesthetic",
//       category: "Tech Accessories",
//       audience: "Gen Z & Millennials",
//     },
//     {
//       name: "Motivational Apparel",
//       description: "T-shirts and hoodies with inspiring messages that match your vibe",
//       category: "Fashion & Lifestyle",
//       audience: "Personal development enthusiasts",
//     },
//     {
//       name: "Custom Sticker Packs",
//       description: "Instagram-worthy stickers featuring your brand aesthetic",
//       category: "Accessories",
//       audience: "Social media enthusiasts",
//     }
//   ];

//   // Customize based on user profile
//   if (userProfile?.vibe?.toLowerCase().includes('fitness')) {
//     suggestions.push({
//       name: "Eco-Friendly Water Bottles",
//       description: "Sustainable bottles with motivational fitness quotes",
//       category: "Fitness & Health",
//       audience: "Health-conscious individuals",
//     });
//   }

//   if (userProfile?.vibe?.toLowerCase().includes('beauty') || userProfile?.vibe?.toLowerCase().includes('makeup')) {
//     suggestions.push({
//       name: "Custom Makeup Bags",
//       description: "Stylish cosmetic bags with your signature aesthetic",
//       category: "Beauty & Fashion",
//       audience: "Beauty enthusiasts",
//     });
//   }

//   return suggestions.slice(0, 3);
// };

// const generateStoreThemes = (userProfile: any, productCategory: string) => {
//   return [
//     {
//       name: "Minimalist Chic",
//       description: "Clean, modern design with plenty of white space and elegant typography",
//       primaryColor: "#f8f9fa",
//       accent: "#2c3e50",
//       vibe: "Professional and sophisticated"
//     },
//     {
//       name: "Bold & Vibrant",
//       description: "Eye-catching colors and dynamic layouts that demand attention",
//       primaryColor: "#ff6b6b",
//       accent: "#4ecdc4",
//       vibe: "Energetic and youthful"
//     },
//     {
//       name: "Earth Tones",
//       description: "Warm, natural colors that create a cozy and authentic feeling",
//       primaryColor: "#d4a574",
//       accent: "#8b956d",
//       vibe: "Organic and authentic"
//     },
//     {
//       name: "Dark Mode Elite",
//       description: "Sleek dark theme with premium gold accents for luxury appeal",
//       primaryColor: "#1a1a1a",
//       accent: "#ffd700",
//       vibe: "Premium and exclusive"
//     }
//   ];
// };

// const generatePricingOptions = (productCategory: string) => {
//   const baseOptions = [
//     {
//       name: "Premium Strategy",
//       description: "High-end positioning with maximum profit margins",
//       price: 29.99,
//       cost: 8.50,
//       profit: 21.49,
//       margin: "71%",
//       strategy: "Target quality-conscious customers willing to pay premium prices"
//     },
//     {
//       name: "Competitive Strategy", 
//       description: "Market-rate pricing for broader appeal and steady sales",
//       price: 19.99,
//       cost: 8.50,
//       profit: 11.49,
//       margin: "57%",
//       strategy: "Balanced approach for consistent volume and profit"
//     },
//     {
//       name: "Value Strategy",
//       description: "Lower entry price to capture price-sensitive customers",
//       price: 14.99,
//       cost: 8.50,
//       profit: 6.49,
//       margin: "43%",
//       strategy: "High volume sales with competitive pricing"
//     }
//   ];

//   // Adjust pricing based on product category
//   if (productCategory?.toLowerCase().includes('apparel') || productCategory?.toLowerCase().includes('clothing')) {
//     return baseOptions.map(option => ({
//       ...option,
//       price: option.price + 10,
//       cost: option.cost + 3,
//       profit: option.price + 10 - (option.cost + 3)
//     }));
//   }

//   return baseOptions;
// };

// const generateStorePreview = (username: string, theme: string, product: string) => {
//   const storeName = username ? `${username.charAt(0).toUpperCase() + username.slice(1)} Brand` : "Your Brand Store";
//   const storeUrl = username ? `${username.toLowerCase()}-store.com` : "your-store.com";

//   return {
//     name: storeName,
//     url: storeUrl,
//     theme: theme,
//     featuredProduct: product,
//     description: `A beautiful ${theme.toLowerCase()} store showcasing your ${product.toLowerCase()}`
//   };
// };

// export async function POST(request: Request) {
//   try {
//     const { message, context }: { message: string; context: ChatContext } = await request.json();

//     // Destructure selectedPricing from context here
//     const { step, instagramUsername, userProfile, selectedProduct, productDesign, selectedTheme, selectedPricing } = context;

//     let response = '';
//     let additionalData: any = {};

//     // Get the appropriate prompt for the current step
//     const systemPrompt = STEP_PROMPTS[step];

//     // Construct the prompt for Gemini, including the master prompt and an example format
//     let geminiPrompt = `${MASTER_PROMPT_INJECTION}\n${systemPrompt}\n\nUser context: ${JSON.stringify(context)}\nUser message: ${message}\n\n`;

//     // Add example response format for the assistant
//     switch (step) {
//         // case 'profile-setup':
//         //   geminiPrompt += `Example response format for the assistant:\n\`\`\`json
//         //   {
//         //     "reply": "Amazing! Your Instagram hints at your vibe. Tell me: who are your followers (age, interests, lifestyle)? What content resonates most? This helps us craft perfect products! 🎯"
//         //   }
//         //   \`\`\``;
//         //   break;
//         case 'product-suggestions':
//           geminiPrompt += `Example response format for the assistant:\n\`\`\`json
//           {
//             "reply": "Based on your vibe & audience, here are winning product ideas! 🎉 Tailored for your niche, huge profit potential. Tap one or suggest others!",
//             "products": [
//               {
//                 "name": "Custom Phone Cases",
//                 "description": "Trendy phone cases with your personal quotes and aesthetic",
//                 "category": "Tech Accessories",
//                 "audience": "Gen Z & Millennials"
//               },
//               {
//                 "name": "Motivational Apparel",
//                 "description": "T-shirts and hoodies with inspiring messages that match your vibe",
//                 "category": "Fashion & Lifestyle",
//                 "audience": "Personal development enthusiasts"
//               },
//               {
//                 "name": "Custom Sticker Packs",
//                 "description": "Instagram-worthy stickers featuring your brand aesthetic",
//                 "category": "Accessories",
//                 "audience": "Social media enthusiasts"
//               }
//             ]
//           }
//           \`\`\``;
//           break;
//         case 'product-selection':
//           geminiPrompt += `Example response format for the assistant:\n\`\`\`json
//           {
//             "reply": "YES! ${selectedProduct} is smart. 🎯 Perfect fit: audience alignment, high profit, easy customization. Make it yours! Ready to design? 🎨✨"
//           }
//           \`\`\``;
//           break;
//         case 'product-design':
//           if (context.customization) {
//             geminiPrompt += `Example response format for the assistant (after customization input):\n\`\`\`json
//             {
//               "reply": "Love it! '${context.customization}' captures your voice. Generating your custom mockup now. Looks incredible! What do you think? Ready or tweaks? 🎨",
//               "image": "/api/placeholder/400/400"
//             }
//             \`\`\``;
//           } else {
//             geminiPrompt += `Example response format for the assistant (initial design prompt):\n\`\`\`json
//             {
//               "reply": "Time to make it YOURS! 🎨 Customize: text (quotes, mantras), visuals (logo, colors, graphics), style (minimalist, bold, vintage). What elements for your product? ✨"
//             }
//             \`\`\``;
//           }
//           break;
//         case 'store-theme':
//           geminiPrompt += `Example response format for the assistant:\n\`\`\`json
//           {
//             "reply": "Design your store! 🏪✨ Themes match your aesthetic, making products irresistible. Choose your vibe – it's your customer's first impression! 🎨",
//             "themes": [
//               {
//                 "name": "Minimalist Chic",
//                 "description": "Clean, modern design with plenty of white space and elegant typography",
//                 "primaryColor": "#f8f9fa",
//                 "accent": "#2c3e50",
//                 "vibe": "Professional and sophisticated"
//               },
//               {
//                 "name": "Bold & Vibrant",
//                 "description": "Eye-catching colors and dynamic layouts that demand attention",
//                 "primaryColor": "#ff6b6b",
//                 "accent": "#4ecdc4",
//                 "vibe": "Energetic and youthful"
//               }
//             ]
//           }
//           \`\`\``;
//           break;
//         case 'storefront-preview':
//           if (context.changes) {
//             geminiPrompt += `Example response format for the assistant (after changes input):\n\`\`\`json
//             {
//               "reply": "Feedback received! Updating store. ✨ Here's your enhanced preview! Your suggestions shine. Ready or more tweaks? 🎨",
//               "storePreview": {
//                 "name": "Your Brand Store",
//                 "url": "your-store.com",
//                 "theme": "Minimalist Chic",
//                 "featuredProduct": "Custom Phone Cases",
//                 "description": "A beautiful minimalist chic store showcasing your custom phone cases"
//               }
//             }
//             \`\`\``;
//           } else {
//             geminiPrompt += `Example response format for the assistant:\n\`\`\`json
//             {
//               "reply": "🎉 WOW! Your store is stunning! Aesthetic on point, conversions incoming. ${selectedTheme} theme, ${selectedProduct} showcase, premium feel. You built this! Next: factory approval! 🚀",
//               "storePreview": {
//                 "name": "Your Brand Store",
//                 "url": "your-store.com",
//                 "theme": "Minimalist Chic",
//                 "featuredProduct": "Custom Phone Cases",
//                 "description": "A beautiful minimalist chic store showcasing your custom phone cases"
//               }
//             }
//             \`\`\``;
//           }
//           break;
//         case 'pricing':
//           geminiPrompt += `Example response format for the assistant:\n\`\`\`json
//           {
//             "reply": "💰 Final step: Pricing! 3 proven strategies, clear profits shown. Choose based on goals: Premium (high profit, luxury), Competitive (balanced sales), Value (high volume). Your brand, your choice! 📈",
//             "pricing": [
//               {
//                 "name": "Premium Strategy",
//                 "description": "High-end positioning with maximum profit margins",
//                 "price": 29.99,
//                 "cost": 8.50,
//                 "profit": 21.49,
//                 "margin": "71%",
//                 "strategy": "Target quality-conscious customers willing to pay premium prices"
//               },
//               {
//                 "name": "Competitive Strategy", 
//                 "description": "Market-rate pricing for broader appeal and steady sales",
//                 "price": 19.99,
//                 "cost": 8.50,
//                 "profit": 11.49,
//                 "margin": "57%",
//                 "strategy": "Balanced approach for consistent volume and profit"
//               }
//             ]
//           }
//           \`\`\``;
//           break;
//         case 'final-launch':
//           geminiPrompt += `Example response format for the assistant:\n\`\`\`json
//           {
//             "reply": "🎉🎊 CONGRATS! Your brand is LIVE! 🎊🎉 Product: ${selectedProduct}, Store: ${selectedTheme}, Pricing: ${selectedPricing}. Potential profit: $${selectedPricing?.includes('$') ? selectedPricing.match(/\$(\d+\.?\d*)/)?.[1] || '15' : '15'} per sale. 100 units = $${(parseFloat(selectedPricing?.includes('$') ? selectedPricing.match(/\$(\d+\.?\d*)/)?.[1] || '15' : '15') * 100).toLocaleString()} profit! Sample creating, store live, payments set, shipping handled. You're a brand owner! 🏆 Sell & build! 💪✨"
//           }
//           \`\`\``;
//           break;
//         case 'welcome':
//           geminiPrompt += `Example response format for the assistant:\n\`\`\`json
//           {
//             "reply": "Let's launch your brand! Guided, no skills needed. Tell me what you like, I'll build it. 🚀"
//           }
//           \`\`\``;
//           break;
//         case 'factory-approval':
//           geminiPrompt += `Example response format for the assistant:\n\`\`\`json
//           {
//             "reply": "Good news! Factory approved your product. Sample creating now. 🥳"
//           }
//           \`\`\``;
//           break;
//     }

//     geminiPrompt += `Based on the above, please provide a response in the exact JSON format, do not include any other text outside of the JSON. Make sure the 'reply' field is always present, and other fields like 'products', 'themes', 'pricing', 'image', or 'storePreview' are included only when relevant to the step and generated content.`;

//     const result = await model.generateContent(geminiPrompt);
//     const textResponse = result.response.text();

//     let parsedResponse;
//     try {
//       const jsonString = textResponse.replace(/```json\n|\n```/g, '');
//       parsedResponse = JSON.parse(jsonString);
//     } catch (parseError) {
//       console.error("Failed to parse Gemini JSON response:", parseError);
//       console.error("Raw Gemini response:", textResponse);
//       return NextResponse.json(
//         { 
//           reply: "I received a response, but couldn't understand it. Please try again or provide more context.", 
//           error: true 
//         },
//         { status: 500 }
//       );
//     }

//     switch (step) {
//       case 'product-suggestions':
//         additionalData.products = generateProductSuggestions(userProfile, instagramUsername);
//         break;
//       case 'store-theme':
//         additionalData.themes = generateStoreThemes(userProfile, selectedProduct || '');
//         break;
//       case 'pricing':
//         additionalData.pricing = generatePricingOptions(selectedProduct || '');
//         break;
//       case 'storefront-preview':
//         if (!context.changes) {
//           additionalData.storePreview = generateStorePreview(instagramUsername || '', selectedTheme || '', selectedProduct || '');
//         } else {
//             additionalData.storePreview = generateStorePreview(instagramUsername || '', selectedTheme || '', selectedProduct || ''); // Regenerate for simplicity
//         }
//         break;
//       case 'product-design':
//         if (context.customization) {
//           additionalData.image = "/api/placeholder/400/400"; // Placeholder for generated design
//         }
//         break;
//     }

//     return NextResponse.json({
//       reply: parsedResponse.reply, // Use the reply from Gemini's parsed response
//       ...additionalData, // Include any structured data from our helper functions
//       ...(parsedResponse.image && { image: parsedResponse.image }), // Include image if present in Gemini's response
//       ...(parsedResponse.products && { products: parsedResponse.products }), // Include products if present in Gemini's response
//       ...(parsedResponse.themes && { themes: parsedResponse.themes }), // Include themes if present in Gemini's response
//       ...(parsedResponse.pricing && { pricing: parsedResponse.pricing }), // Include pricing if present in Gemini's response
//       ...(parsedResponse.storePreview && { storePreview: parsedResponse.storePreview }), // Include storePreview if present in Gemini's response
//     });

//   } catch (error) {
//     console.error('API Error:', error);
//     return NextResponse.json(
//       { 
//         reply: "I encountered an error processing your request. Let's try that again!", 
//         error: true 
//       },
//       { status: 500 }
//     );
//   }
// }

// export async function GET() {
//   return NextResponse.json({ message: "Brand Builder API is running!" });
// }

// src/app/api/chat/route.ts
import { GoogleGenerativeAI, HarmBlockThreshold, HarmCategory } from "@google/generative-ai"; // Import HarmBlockThreshold, HarmCategory
import { NextResponse } from 'next/server';

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

type DesignStep =
  | 'welcome'
  | 'product-suggestions'
  | 'product-selection'
  | 'product-design'
  | 'store-theme'
  | 'storefront-preview'
  | 'pricing'
  | 'factory-approval'
  | 'final-launch';

interface ChatContext {
  step: DesignStep;
  instagramUsername?: string;
  vibeSummary?: string; // Instagram analysis from Perplexity
  userProfile?: {
    vibe?: string;
    audience?: string;
    interests?: string;
    uploadedPhotos?: string[];
  };
  selectedProduct?: string;
  productDesign?: {
    customText?: string;
    logoUrl?: string;
    designPreferences?: string;
    imageUrl?: string; // This will hold the Base64 image from image-gen
  };
  selectedTheme?: string;
  selectedPricing?: string;
  setupType?: string;
  regenerate?: boolean;
  confirmation?: string;
  customization?: string;
  changes?: string;
  currentDesignImageUrl?: string; // Added to match what frontend sends
}

// Master prompt for all responses
const MASTER_PROMPT_INJECTION = `
Be ultra clear, be brief but still be able to get your point across extremely fluently. Be very convincing and hook the influencer/user as well as you can.
Always respond in the exact JSON format. Do not include any other text outside of the JSON. Make sure the 'reply' field is always present, and other fields like 'products', 'themes', 'pricing', 'image', or 'storePreview' are included only when relevant to the step and generated content.
The 'image' field (if generated by the image-gen API) will be populated by the system, so do not include it in your JSON generation directly unless you are specifically instructing the user about an image or describing it.
`;

const STEP_PROMPTS: Record<DesignStep, string> = {
  welcome: `You are a brand builder assistant helping users launch their personal brand.
Be enthusiastic and encouraging. Guide them through the onboarding process with clear next steps.`,

  //   'product-suggestions': `Briefly summarize the user's profile, vibe, and audience. 
  // Based on the user's profile, vibe, and audience, suggest 3 specific product categories that would work well for their brand.
  // Each suggestion should be exciting and tailored to their niche.
  // Consider trending products, their audience demographics, and profit potential.
  // Be specific about why each product fits their brand.`,
  'product-suggestions': `If Instagram Analysis is provided, use it as the PRIMARY source for understanding their brand, content style, and audience. Summarize their profile based on this analysis.
If no Instagram Analysis is provided, use the user profile information instead.
Then, generate an enthusiastic and encouraging reply that introduces *ultra-specific* product suggestions based on their actual content style, brand personality, and target audience.
Focus on their specific niche (fashion, beauty, lifestyle, etc.) and what would genuinely resonate with their followers.
Do NOT use generic terms like "unique finds" or "conscious choices" unless specifically mentioned in their analysis.
Do not list the specific product details in the 'reply' field. Additionally, do not suggest any digital products such as courses, ebooks, or other digital products. Please always suggest 3 products. If apparel is appropriate, suggest at least one apparel product.
The specific product details will be provided separately in the 'products' array.
Encourage the user to select one or ask for more ideas.`,

  'product-selection': `The user has selected a product category. Confirm their choice and get them excited about the possibilities.
Explain how this product aligns with their brand and audience.
Ask about any specific customization ideas they might have.
Guide them toward the design phase with enthusiasm.`,

  'product-design': `Help the user customize their product design.
Ask about custom text, quotes, colors, logos, and overall aesthetic.
Be encouraging about their creative vision and provide helpful suggestions.
Guide them through the design process step by step. If an image is provided, respond in the context of that image.`,

  'store-theme': `Present store theme options that match their brand aesthetic.
Each theme should reflect their personality and appeal to their target audience.
Consider their product type and brand vibe when suggesting themes.`,

  'storefront-preview': `Generate a preview of their online store with the selected theme and product.
Show them how professional and appealing their store will look.
Include store name suggestions based on their brand.
Make them excited about their business potential.`,

  pricing: `Present 3 pricing strategy options with clear profit calculations:
1. Premium Strategy - Higher margins, luxury positioning
2. Competitive Strategy - Market-rate pricing, volume focus
3. Value Strategy - Lower entry price, mass appeal
Show profit potential and explain the strategy behind each option.`,

  'factory-approval': `Confirm that the factory has approved their product and is creating samples.
Be professional yet exciting about this milestone.
Prepare them for the pricing phase.`,

  'final-launch': `Congratulate them on completing their brand setup!
Show excitement about their profit potential and business launch.
Provide clear next steps for going live with their store.`
};

// Sample data generators (these will still be used to populate structured data like products, themes, pricing, etc.)
const generateProductSuggestions = (userProfile: ChatContext['userProfile'], instagramUsername?: string, vibeSummary?: string) => {
  // Fashion/Beauty influencer products (for profiles like Alix Earle)
  const fashionBeautyProducts = [
    {
      name: "Custom Makeup Bags",
      description: "Trendy cosmetic bags featuring your signature style and branding",
      category: "Beauty & Fashion",
      audience: "Beauty enthusiasts and fashion lovers",
    },
    {
      name: "Signature Phone Cases",
      description: "Aesthetic phone cases with your personal branding and style",
      category: "Tech Accessories",
      audience: "Fashion-forward Gen Z & Millennials",
    },
    {
      name: "Custom Jewelry Collection",
      description: "Trendy jewelry pieces that match your personal aesthetic",
      category: "Fashion Accessories",
      audience: "Style-conscious followers",
    }
  ];

  // Lifestyle/General products
  const lifestyleProducts = [
    {
      name: "Custom Phone Cases",
      description: "Trendy phone cases with your personal quotes and aesthetic",
      category: "Tech Accessories",
      audience: "Gen Z & Millennials",
    },
    {
      name: "Motivational Apparel",
      description: "T-shirts and hoodies with inspiring messages that match your vibe",
      category: "Fashion & Lifestyle",
      audience: "Personal development enthusiasts",
    },
    {
      name: "Custom Sticker Packs",
      description: "Instagram-worthy stickers featuring your brand aesthetic",
      category: "Accessories",
      audience: "Social media enthusiasts",
    }
  ];

  // Determine which product set to use based on vibe summary or profile
  const isBeautyFashion = vibeSummary?.toLowerCase().includes('beauty') ||
    vibeSummary?.toLowerCase().includes('fashion') ||
    vibeSummary?.toLowerCase().includes('makeup') ||
    userProfile?.vibe?.toLowerCase().includes('beauty') ||
    userProfile?.vibe?.toLowerCase().includes('fashion');

  const suggestions = isBeautyFashion ? fashionBeautyProducts : lifestyleProducts;

  // Add fitness products if relevant
  if (vibeSummary?.toLowerCase().includes('fitness') || userProfile?.vibe?.toLowerCase().includes('fitness')) {
    suggestions.push({
      name: "Eco-Friendly Water Bottles",
      description: "Sustainable bottles with motivational fitness quotes",
      category: "Fitness & Health",
      audience: "Health-conscious individuals",
    });
  }

  return suggestions.slice(0, 3);
};

const generateStoreThemes = (_userProfile: ChatContext['userProfile'], _productCategory: string) => {
  return [
    {
      name: "Minimalist Chic",
      description: "Clean, modern design with plenty of white space and elegant typography",
      primaryColor: "#f8f9fa",
      accent: "#2c3e50",
      vibe: "Professional and sophisticated"
    },
    {
      name: "Bold & Vibrant",
      description: "Eye-catching colors and dynamic layouts that demand attention",
      primaryColor: "#ff6b6b",
      accent: "#4ecdc4",
      vibe: "Energetic and youthful"
    },
    {
      name: "Earth Tones",
      description: "Warm, natural colors that create a cozy and authentic feeling",
      primaryColor: "#d4a574",
      accent: "#8b956d",
      vibe: "Organic and authentic"
    },
    {
      name: "Dark Mode Elite",
      description: "Sleek dark theme with premium gold accents for luxury appeal",
      primaryColor: "#1a1a1a",
      accent: "#ffd700",
      vibe: "Premium and exclusive"
    }
  ];
};

const generatePricingOptions = (productCategory: string) => {
  const baseOptions = [
    {
      name: "Premium Strategy",
      description: "High-end positioning with maximum profit margins",
      price: 29.99,
      cost: 8.50,
      profit: 21.49,
      margin: "71%",
      strategy: "Target quality-conscious customers willing to pay premium prices"
    },
    {
      name: "Competitive Strategy",
      description: "Market-rate pricing for broader appeal and steady sales",
      price: 19.99,
      cost: 8.50,
      profit: 11.49,
      margin: "57%",
      strategy: "Balanced approach for consistent volume and profit"
    },
    {
      name: "Value Strategy",
      description: "Lower entry price to capture price-sensitive customers",
      price: 14.99,
      cost: 8.50,
      profit: 6.49,
      margin: "43%",
      strategy: "High volume sales with competitive pricing"
    }
  ];

  // Adjust pricing based on product category
  if (productCategory?.toLowerCase().includes('apparel') || productCategory?.toLowerCase().includes('clothing')) {
    return baseOptions.map(option => ({
      ...option,
      price: option.price + 10,
      cost: option.cost + 3,
      profit: option.price + 10 - (option.cost + 3)
    }));
  }

  return baseOptions;
};

const generateStorePreview = (username: string, theme: string, product: string) => {
  const storeName = username ? `${username.charAt(0).toUpperCase() + username.slice(1)} Brand` : "Your Brand Store";
  const storeUrl = username ? `${username.toLowerCase()}-store.com` : "your-store.com";

  return {
    name: storeName,
    url: storeUrl,
    theme: theme,
    featuredProduct: product,
    description: `A beautiful ${theme.toLowerCase()} store showcasing your ${product.toLowerCase()}`
  };
};


export async function POST(request: Request) {
  try {
    const { message, context, conversationHistory }: {
      message: string;
      context: ChatContext;
      conversationHistory?: Array<{ role: string; content: string }>;
    } = await request.json();

    // Destructure selectedPricing from context and also pull out the image URL
    const { step, instagramUsername, vibeSummary, userProfile, selectedProduct, selectedTheme, selectedPricing } = context;
    const currentDesignImageUrl: string | undefined = context.currentDesignImageUrl; // Get the image URL

    const additionalData: Record<string, unknown> = {};

    // Get the appropriate prompt for the current step
    const systemPrompt = STEP_PROMPTS[step];

    // --- Start of changes for token limit ---

    let textPromptForGemini = `${MASTER_PROMPT_INJECTION}\n${systemPrompt}\n\n`;

    // Add conversation history if provided
    if (conversationHistory && conversationHistory.length > 0) {
      textPromptForGemini += `Conversation History:\n`;
      // Limit conversation history to last 10 exchanges to avoid token limits
      const recentHistory = conversationHistory.slice(-20); // Last 20 messages (10 exchanges)
      recentHistory.forEach((msg, _index) => {
        textPromptForGemini += `${msg.role}: ${msg.content}\n`;
      });
      textPromptForGemini += `\n`;
    }

    textPromptForGemini += `Current User Message: ${message}\n\n`;

    // Create a clean context object to avoid stringifying large Base64 images
    const cleanContextForPrompt = { ...context };
    delete cleanContextForPrompt.currentDesignImageUrl; // Remove the image from the text context

    // Add relevant context details to the text prompt for Gemini
    // Be selective about what you include here to avoid token limits
    textPromptForGemini += `Current Step: ${cleanContextForPrompt.step}\n`;
    if (cleanContextForPrompt.instagramUsername) {
      textPromptForGemini += `Instagram Username: ${cleanContextForPrompt.instagramUsername}\n`;
    }
    if (vibeSummary) {
      textPromptForGemini += `Instagram Analysis: ${vibeSummary}\n`;
    }
    if (cleanContextForPrompt.userProfile) {
      if (cleanContextForPrompt.userProfile.vibe) textPromptForGemini += `User Profile Vibe: ${cleanContextForPrompt.userProfile.vibe}\n`;
      if (cleanContextForPrompt.userProfile.audience) textPromptForGemini += `User Profile Audience: ${cleanContextForPrompt.userProfile.audience}\n`;
    }
    if (cleanContextForPrompt.selectedProduct) {
      textPromptForGemini += `Selected Product: ${cleanContextForPrompt.selectedProduct}\n`;
    }
    if (cleanContextForPrompt.productDesign?.customText) {
      textPromptForGemini += `Product Design Custom Text: ${cleanContextForPrompt.productDesign.customText}\n`;
    }
    if (cleanContextForPrompt.selectedTheme) {
      textPromptForGemini += `Selected Store Theme: ${cleanContextForPrompt.selectedTheme}\n`;
    }
    if (cleanContextForPrompt.selectedPricing) {
      textPromptForGemini += `Selected Pricing Strategy: ${cleanContextForPrompt.selectedPricing}\n`;
    }
    if (cleanContextForPrompt.customization) {
      textPromptForGemini += `Latest Customization Request: ${cleanContextForPrompt.customization}\n`;
    }
    if (cleanContextForPrompt.changes) {
      textPromptForGemini += `Latest Store Changes Request: ${cleanContextForPrompt.changes}\n`;
    }


    // Add example response format for the assistant
    switch (step) {
      case 'product-suggestions':
        textPromptForGemini += `Example response format for the assistant:\n\`\`\`json
{
  "reply": "Based on your vibe & audience which are ..., here are winning product ideas! 🎉 Tailored for your niche, huge profit potential. Tap one or suggest others!",
  "products": [
    {
      "name": "Custom Phone Cases",
      "description": "Trendy phone cases with your personal quotes and aesthetic",
      "category": "Tech Accessories",
      "audience": "Gen Z & Millennials"
    }
  ]
}
\`\`\`
`;
        break;
      case 'product-selection':
        textPromptForGemini += `Example response format for the assistant:\n\`\`\`json
{
  "reply": "YES! ${selectedProduct} is smart. 🎯 Perfect fit: audience alignment, high profit, easy customization. Make it yours! Ready to design? 🎨✨"
}
\`\`\`
`;
        break;
      case 'product-design':
        textPromptForGemini += `Example response format for the assistant:\n\`\`\`json
{
  "reply": "Love it! Your vision for the design captures your voice. What do you think? Ready or tweaks? 🎨"
}
\`\`\`
`;
        break;
      case 'store-theme':
        textPromptForGemini += `Example response format for the assistant:\n\`\`\`json
{
  "reply": "Design your store! 🏪✨ Themes match your aesthetic, making products irresistible. Choose your vibe – it's your customer's first impression! 🎨",
  "themes": [
    {
      "name": "Minimalist Chic",
      "description": "Clean, modern design with plenty of white space and elegant typography",
      "primaryColor": "#f8f9fa",
      "accent": "#2c3e50",
      "vibe": "Professional and sophisticated"
    }
  ]
}
\`\`\`
`;
        break;
      case 'storefront-preview':
        textPromptForGemini += `Example response format for the assistant:\n\`\`\`json
{
  "reply": "🎉 WOW! Your store is stunning! Aesthetic on point, conversions incoming. ${selectedTheme} theme, ${selectedProduct} showcase, premium feel. You built this! Next: factory approval! 🚀",
  "storePreview": {
    "name": "Your Brand Store",
    "url": "your-store.com",
    "theme": "Minimalist Chic",
    "featuredProduct": "Custom Phone Cases",
    "description": "A beautiful minimalist chic store showcasing your custom phone cases"
  }
}
\`\`\`
`;
        break;
      case 'pricing':
        textPromptForGemini += `Example response format for the assistant:\n\`\`\`json
{
  "reply": "💰 Final step: Pricing! 3 proven strategies, clear profits shown. Choose based on goals: Premium (high profit, luxury), Competitive (balanced sales), Value (high volume). Your brand, your choice! 📈",
  "pricing": [
    {
      "name": "Premium Strategy",
      "description": "High-end positioning with maximum profit margins",
      "price": 29.99,
      "cost": 8.50,
      "profit": 21.49,
      "margin": "71%",
      "strategy": "Target quality-conscious customers willing to pay premium prices"
    }
  ]
}
\`\`\`
`;
        break;
      case 'final-launch':
        // Ensure selectedPricing is safely accessed and parsed
        const pricingValue = selectedPricing?.includes('$') ? parseFloat(selectedPricing.match(/\$(\d+\.?\d*)/)?.[1] || '15') : 15;
        textPromptForGemini += `Example response format for the assistant:\n\`\`\`json
{
  "reply": "🎉🎊 CONGRATS! Your brand is LIVE! 🎊🎉 Product: ${selectedProduct}, Store: ${selectedTheme}, Pricing: ${selectedPricing}. Potential profit: $${pricingValue.toFixed(2)} per sale. 100 units = $${(pricingValue * 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} profit! Sample creating, store live, payments set, shipping handled. You're a brand owner! 🏆 Sell & build! 💪✨"
}
\`\`\`
`;
        break;
      case 'welcome':
        textPromptForGemini += `Example response format for the assistant:\n\`\`\`json
{
  "reply": "Let's launch your brand! Guided, no skills needed. Tell me what you like, I'll build it. 🚀"
}
\`\`\`
`;
        break;
      case 'factory-approval':
        textPromptForGemini += `Example response format for the assistant:\n\`\`\`json
{
  "reply": "Good news! Factory approved your product. Sample creating now. 🥳"
}
\`\`\`
`;
        break;
    }

    // Construct the parts array for multimodal input
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const parts: any[] = [{ text: textPromptForGemini }]; // Add the text prompt as the first part

    if (currentDesignImageUrl) {
      // Ensure the image URL starts with "data:image/..."
      // Extract mime_type and base64 data
      const partsOfImage = currentDesignImageUrl.split(',');
      if (partsOfImage.length === 2) {
        const mimeTypeMatch = partsOfImage[0].match(/data:(.*?);base64/);
        if (mimeTypeMatch && mimeTypeMatch[1]) {
          const mimeType = mimeTypeMatch[1];
          const base64Data = partsOfImage[1];

          parts.push({
            inline_data: {
              mime_type: mimeType,
              data: base64Data,
            },
          });
        } else {
          console.warn("Could not parse mime type from image URL:", currentDesignImageUrl);
        }
      } else {
        console.warn("Invalid image data URL format:", currentDesignImageUrl);
      }
    }

    // Make the generateContent call with parts
    const result = await model.generateContent({
      contents: [{ role: "user", parts: parts }],
      safetySettings: [ // Include safety settings to potentially avoid blocking
        {
          category: HarmCategory.HARM_CATEGORY_HARASSMENT,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
      ],
    });
    console.log("entire prompt", textPromptForGemini);
    // --- End of changes for token limit ---

    const textResponse = result.response.text();

    let parsedResponse;
    try {
      // Clean the response by removing markdown code block syntax if present
      const jsonString = textResponse.replace(/```json\n|\n```/g, '');
      parsedResponse = JSON.parse(jsonString);
    } catch (parseError) {
      console.error("Failed to parse Gemini JSON response:", parseError);
      console.error("Raw Gemini response:", textResponse);
      return NextResponse.json(
        {
          reply: "I received a response, but couldn't understand it. Please try again or rephrase.",
          error: true
        },
        { status: 500 }
      );
    }

    // Populate additional data from your helper functions
    switch (step) {
      case 'product-suggestions':
        additionalData.products = generateProductSuggestions(userProfile, instagramUsername, vibeSummary);
        break;
      case 'store-theme':
        additionalData.themes = generateStoreThemes(userProfile, selectedProduct || '');
        break;
      case 'pricing':
        additionalData.pricing = generatePricingOptions(selectedProduct || '');
        break;
      case 'storefront-preview':
        // Only generate store preview if the AI hasn't already provided one or if changes are requested
        if (!parsedResponse.storePreview) { // Check if AI already provided it
          additionalData.storePreview = generateStorePreview(instagramUsername || '', selectedTheme || '', selectedProduct || '');
        }
        break;
    }

    // Combine Gemini's reply with your structured data, prioritizing Gemini's output if it provides data
    return NextResponse.json({
      reply: parsedResponse.reply,
      ...additionalData, // Your generated structured data
      ...(parsedResponse.products && { products: parsedResponse.products }),
      ...(parsedResponse.themes && { themes: parsedResponse.themes }),
      ...(parsedResponse.pricing && { pricing: parsedResponse.pricing }),
      ...(parsedResponse.storePreview && { storePreview: parsedResponse.storePreview }),
      // Pass the image URL that was generated by the /api/image-gen (from currentDesignImageUrl in context)
      // This ensures the frontend receives the generated image if one was created
      ...(currentDesignImageUrl && { image: currentDesignImageUrl }),
    });

  } catch (error: unknown) {
    console.error('API Error:', error);

    // Provide more specific error messages for common Gemini issues
    let errorMessage = 'An unexpected error occurred.';
    let statusCode = 500;

    const errorString = error instanceof Error ? error.message : String(error);

    if (errorString.includes("400 Bad Request") && errorString.includes("token count")) {
      errorMessage = "The conversation context became too long. Let's try to be more concise!";
      statusCode = 413; // 413 Payload Too Large
    } else if (errorString.includes("400 Bad Request")) {
      errorMessage = "Bad request to the AI model. Check your prompt or input data.";
      statusCode = 400;
    } else if (errorString.includes("403 Forbidden")) {
      errorMessage = "Access denied to the AI model. Check your API key or permissions.";
      statusCode = 403;
    } else if (errorString.includes("429 Too Many Requests")) {
      errorMessage = "Too many requests to the AI model. Please try again shortly.";
      statusCode = 429;
    } else if (errorString.includes("500 Internal Server Error")) {
      errorMessage = "The AI model encountered an internal error. Please try again.";
      statusCode = 500;
    }

    return NextResponse.json(
      {
        reply: `API Error: ${errorMessage}`,
        error: true,
        details: errorString
      },
      { status: statusCode }
    );
  }
}

export async function GET() {
  return NextResponse.json({ message: "Brand Builder API is running!" });
}