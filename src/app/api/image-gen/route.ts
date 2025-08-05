// src/app/api/image-gen/route.ts
// import { queryVectorStore } from '../../../lib/vector-store';
import { NextResponse } from 'next/server';

const API_KEY = process.env.GEMINI_API_KEY || '';
const PREPROCESSOR_MODEL_NAME = 'gemini-1.5-flash-latest'; // A fast and lightweight model for this task
const PREPROCESSOR_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${PREPROCESSOR_MODEL_NAME}:generateContent?key=${API_KEY}`;

const IMAGE_GENERATION_MODEL_NAME = 'imagen-3.0-generate-002';
const IMAGE_GENERATION_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${IMAGE_GENERATION_MODEL_NAME}:predict?key=${API_KEY}`;

// Define your master prompt here
const MASTER_PROMPT = `A highly detailed, cinematic photograph, 8K, extremely realistic, professional studio lighting, shot on ARRI Alexa Mini LF.
 The product should be the main focus of the image, with the model and background 
 complementing it. The image should be suitable for a professional e-commerce website, showcasing the product in the best possible light.`;

/**
 * Uses Gemini 1.5 Flash to analyze conversation history and parse product context
 * into a structured JSON format for image generation.
 */
type ProductDescription = Record<string, unknown>;

async function analyzeConversationHistory(
  conversationHistory: Array<{ role: string; content: string }>
): Promise<ProductDescription> {
  const systemInstruction = `You are an expert at analyzing conversation history to extract detailed product information for image generation. 

Analyze the conversation history and extract as much context as possible about the product being discussed. Format your response as a JSON object with the following structure:

{
  "scene": "description of the setting/environment",
  "subjects": [
    {
      "type": "product type (e.g., smartwatch, t-shirt, boxing gloves)",
      "material": "material type (e.g., leather, cotton, metal, fabric)",
      "primary_color": "main color of the product",
      "secondary_colors": ["additional", "colors", "if any"],
      "finish": "surface finish (e.g., matte, glossy, metallic, textured)",
      "size_description": "relative size or dimensions",
      "position": "positioning in the image",
      "pose": "how the product should be positioned",
      "special_features": "unique design elements, patterns, or details"
    }
  ],
  "style": "photographic style (e.g., photorealistic, minimalist, artistic)",
  "lighting": "lighting setup description",
  "mood": "overall mood and feeling",
  "background": "background description", 
  "composition": "composition and framing details",
  "resolution": "image quality (e.g., 4K, 8K)",
  "text_elements": {
    "text": "the actual text/words to display",
    "font_style": "font style (e.g., bold block letters, script, sans-serif)",
    "placement": "where the text should be positioned on the product",
    "color": "text color",
    "size": "text size relative to product"
  },
  "decorative_elements": "any logos, symbols, patterns, or decorative features (e.g., parrot design, brand logos)"
}

Important guidelines:
- If text/words/lettering are mentioned, include them in "text_elements"
- Fill in missing information with appropriate defaults that would make a great product photo
- Be specific about colors, materials, and style preferences mentioned
- Consider the target audience and brand vibe if mentioned
- Make reasonable assumptions for professional e-commerce photography

Only respond with valid JSON - no additional text or explanation.`;

  try {
    const conversationText = conversationHistory
      .map(msg => `${msg.role}: ${msg.content}`)
      .join('\n');

    const response = await fetch(PREPROCESSOR_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: systemInstruction },
              { text: `Analyze this conversation and extract product information:\n\n${conversationText}\n\nJSON response:` }
            ],
          },
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 1000,
        },
      }),
    });

    if (!response.ok) {
      console.error('Conversation analysis failed:', await response.text());
      return getDefaultProductDescription();
    }

    const data = await response.json();
    const analysisText = data.candidates[0]?.content?.parts[0]?.text.trim();

    try {
      // Clean the response by removing markdown code blocks if present
      let cleanedText = analysisText;
      if (cleanedText.startsWith('```json')) {
        cleanedText = cleanedText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (cleanedText.startsWith('```')) {
        cleanedText = cleanedText.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }

      // Try to parse the JSON response
      const productDescription = JSON.parse(cleanedText);
      // console.log('Gemini analysis result:', productDescription);
      return productDescription;
    } catch (parseError) {
      console.error('Failed to parse JSON from Gemini:', parseError);
      // console.log('Raw response:', analysisText);
      return getDefaultProductDescription();
    }
  } catch (error) {
    console.error('Error in analyzeConversationHistory:', error);
    return getDefaultProductDescription();
  }
}

/**
 * Uses Gemini 1.5 Flash to modify existing product description JSON based on user feedback
 */
async function modifyProductDescription(
  previousJson: ProductDescription,
  userFeedback: string
): Promise<ProductDescription> {
  const systemInstruction = `You are an expert at modifying product image descriptions based on user feedback. 

You will receive a JSON structure describing a product image and user feedback about what they want to change. Modify the JSON structure according to the user's feedback while keeping the same format.

JSON Format:
{
  "scene": "description of the setting/environment",
  "subjects": [
    {
      "type": "product type",
      "material": "material type (e.g., leather, cotton, metal, fabric)",
      "primary_color": "main color of the product",
      "secondary_colors": ["additional", "colors", "if any"],
      "finish": "surface finish (e.g., matte, glossy, metallic, textured)",
      "size_description": "relative size or dimensions",
      "position": "positioning in the image",
      "pose": "how the product should be positioned",
      "special_features": "unique design elements, patterns, or details"
    }
  ],
  "style": "photographic style",
  "lighting": "lighting setup description",
  "mood": "overall mood and feeling",
  "background": "background description", 
  "composition": "composition and framing details",
  "resolution": "image quality",
  "text_elements": {
    "text": "the actual text/words to display",
    "font_style": "font style (e.g., bold block letters, script, sans-serif)",
    "placement": "where the text should be positioned on the product",
    "color": "text color",
    "size": "text size relative to product"
  },
  "decorative_elements": "any logos, symbols, patterns, or decorative features"
}

Guidelines:
- Only modify the parts that the user specifically mentions
- Keep all other elements unchanged unless they conflict with the requested changes
- If the user mentions text/words/lettering, update the "text_elements" field
- Make the changes feel natural and professional for e-commerce photography
- Maintain consistency across all fields

Only respond with valid JSON - no additional text or explanation.`;

  try {
    const response = await fetch(PREPROCESSOR_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: systemInstruction },
              { text: `Previous JSON:\n${JSON.stringify(previousJson, null, 2)}\n\nUser feedback: "${userFeedback}"\n\nModified JSON:` }
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 1000,
        },
      }),
    });

    if (!response.ok) {
      console.error('JSON modification failed:', await response.text());
      return previousJson;
    }

    const data = await response.json();
    const modifiedText = data.candidates[0]?.content?.parts[0]?.text.trim();

    try {
      // Clean the response by removing markdown code blocks if present
      let cleanedText = modifiedText;
      if (cleanedText.startsWith('```json')) {
        cleanedText = cleanedText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (cleanedText.startsWith('```')) {
        cleanedText = cleanedText.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }

      const modifiedJson = JSON.parse(cleanedText);
      // console.log('Modified JSON result:', modifiedJson);
      return modifiedJson;
    } catch (parseError) {
      console.error('Failed to parse modified JSON:', parseError);
      // console.log('Raw response:', modifiedText);
      return previousJson; // Fallback to original JSON
    }
  } catch (error) {
    console.error('Error in modifyProductDescription:', error);
    return previousJson;
  }
}

/**
 * Fallback default product description structure
 */
function getDefaultProductDescription() {
  return {
    scene: "minimalist white studio",
    subjects: [
      {
        type: "product",
        material: "premium materials",
        primary_color: "neutral",
        secondary_colors: [],
        finish: "clean finish",
        size_description: "standard size",
        position: "center",
        pose: "prominently displayed",
        special_features: "modern design with clean lines"
      }
    ],
    style: "photorealistic",
    lighting: "diffused light from above",
    mood: "clean and professional",
    background: "white gradient",
    composition: "centered product shot",
    resolution: "4K",
    text_elements: {
      text: "",
      font_style: "",
      placement: "",
      color: "",
      size: ""
    },
    decorative_elements: ""
  };
}

/**
 * Converts structured product description to image generation prompt
 */
// function convertToImagePrompt(productDescription: any): string {
//   const { scene, subjects, style, lighting, mood, background, composition, text_elements, decorative_elements } = productDescription;

//   let prompt = `${scene}, `;

//   // Add detailed subject descriptions
//   if (subjects && subjects.length > 0) {
//     const subjectDescriptions = subjects.map((subject: any) => {
//       let desc = `${subject.type}`;

//       // Add material and colors
//       if (subject.material) desc += ` made of ${subject.material}`;
//       if (subject.primary_color) desc += ` in ${subject.primary_color}`;
//       if (subject.secondary_colors && subject.secondary_colors.length > 0) {
//         desc += ` with ${subject.secondary_colors.join(' and ')} accents`;
//       }
//       if (subject.finish) desc += ` with ${subject.finish}`;

//       // Add special features
//       if (subject.special_features) desc += `, featuring ${subject.special_features}`;

//       // Add positioning
//       desc += ` positioned ${subject.position} ${subject.pose}`;

//       return desc;
//     }).join(', ');
//     prompt += `${subjectDescriptions}, `;
//   }

//   // Add text elements if specified
//   if (text_elements && text_elements.text) {
//     prompt += `with text "${text_elements.text}"`;
//     if (text_elements.font_style) prompt += ` in ${text_elements.font_style}`;
//     if (text_elements.placement) prompt += ` ${text_elements.placement}`;
//     if (text_elements.color) prompt += ` in ${text_elements.color} color`;
//     prompt += `, `;
//   }

//   // Add decorative elements
//   if (decorative_elements) {
//     prompt += `featuring ${decorative_elements}, `;
//   }

//   // Add style and mood
//   prompt += `${style} photography, ${lighting}, ${mood} atmosphere, `;
//   prompt += `${background}, ${composition}`;

//   return prompt;
// }

export async function POST(request: Request) {
  try {
    const {
      prompt,
      image,
      conversationHistory,
      previousImageJson, // New parameter for iterative modifications
      shouldCreateSite = false, // New parameter to trigger site creation
      triggerPoint
    }: {
      prompt?: string;
      image?: string;
      conversationHistory?: Array<{ role: string; content: string }>;
      previousImageJson?: ProductDescription; // The JSON structure from a previous generation
      shouldCreateSite?: boolean; // Whether to create a site automatically
      triggerPoint?: 'storefront-preview' | 'final-launch' | 'manual';
    } = await request.json();

    if (!prompt && !image && !conversationHistory) {
      return NextResponse.json({
        error: 'Either a text prompt, image, or conversation history is required for image generation.'
      }, { status: 400 });
    }

    let productDescription: ProductDescription;
    // let effectivePrompt: string;

    // If we have previous JSON and user feedback, modify the existing JSON
    if (previousImageJson && prompt) {
      // console.log('Modifying existing image description based on user feedback...');
      // console.log('Previous JSON:', JSON.stringify(previousImageJson, null, 2));
      // console.log('User feedback:', prompt);
      productDescription = await modifyProductDescription(previousImageJson, prompt);
      // console.log('Modified JSON:', JSON.stringify(productDescription, null, 2));
    }
    // If we have conversation history, use Gemini to analyze it
    else if (conversationHistory && conversationHistory.length > 0) {
      // console.log('Analyzing conversation history with Gemini...');
      productDescription = await analyzeConversationHistory(conversationHistory);
      // console.log('Generated JSON:', JSON.stringify(productDescription, null, 2));
    } else if (prompt) {
      // Fallback to original prompt processing if no conversation history
      productDescription = getDefaultProductDescription(); // Still create JSON for consistency
    } else {
      // Image-only case
      productDescription = getDefaultProductDescription();
    }

    // Send the JSON as plain text to the image generation API
    const effectivePrompt = `${MASTER_PROMPT}\n\nProduct Description JSON:\n${JSON.stringify(productDescription, null, 2)}`;

    // console.log('Sending JSON as text prompt:', effectivePrompt);

    // Build the payload - single instance only
    interface ImageGenInstance {
      prompt: string;
      image_input?: { bytesBase64Encoded: string };
    }
    const payload: { instances: ImageGenInstance[]; parameters: { sampleCount: number } } = {
      instances: [
        {
          prompt: effectivePrompt
        }
      ],
      parameters: { "sampleCount": 1 }
    };

    // Add image to the same instance if provided
    if (image) {
      payload.instances[0].image_input = {
        bytesBase64Encoded: image
      };
      // console.log('Image provided:');
    }

    // console.log('Sending payload with effective prompt:', effectivePrompt);

    const response = await fetch(IMAGE_GENERATION_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('API call failed:', response.status, errorData);
      return NextResponse.json(
        { error: `Image generation failed: ${errorData.error?.message || 'Unknown API error'}` },
        { status: response.status }
      );
    }

    const result = await response.json();

    if (result.predictions && result.predictions.length > 0 && result.predictions[0].bytesBase64Encoded) {
      const imageUrl = `data:image/png;base64,${result.predictions[0].bytesBase64Encoded}`;
      // console.log("Image generated successfully!");

      let siteCreationResult = null;

      // If shouldCreateSite is true and we have conversation history, create a site
      if (shouldCreateSite && conversationHistory && conversationHistory.length > 0) {
        try {
          // console.log('Creating site from conversation and product image...');
          const siteResponse = await fetch(`${process.env.NEXTAUTH_URL}/api/chat-to-site`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              conversationHistory,
              productImageJson: productDescription,
              productImageUrl: imageUrl,
              triggerPoint: triggerPoint || 'manual'
            })
          });

          if (siteResponse.ok) {
            siteCreationResult = await siteResponse.json();
            // console.log('Site created successfully:', siteCreationResult.site?.title);
          } else {
            console.error('Site creation failed:', await siteResponse.text());
          }
        } catch (siteError) {
          console.error('Error creating site:', siteError);
        }
      }

      // Return both the image and the JSON structure used to generate it
      const responseData = {
        imageUrl,
        imageJson: productDescription, // Include the JSON for future modifications
        ...(siteCreationResult && {
          siteCreated: true,
          site: siteCreationResult.site,
          product: siteCreationResult.product,
          siteStructure: siteCreationResult.siteStructure,
          message: siteCreationResult.message
        })
      };

      return NextResponse.json(responseData);
    } else {
      console.error("No image data found in the API response:", result);
      return NextResponse.json(
        { error: 'Image generation failed: No image data received.' },
        { status: 500 }
      );
    }

  } catch (error: unknown) {
    console.error('Image generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate image' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ message: "Image Generation API is running!" });
}