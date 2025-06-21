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
 * Uses a lightweight AI model to preprocess the user's text prompt,
 * removing conversational filler and refining it for image generation.
 * @param prompt The original prompt from the user.
 * @returns A promise that resolves to a cleaner prompt.
 */
async function preprocessUserPrompt(prompt: string): Promise<string> {
  // System instruction for the AI preprocessor
  const systemInstruction = `You are an expert at refining user input into a clean, direct prompt for an image generation AI. Your task is to remove all conversational filler, introductory phrases, and polite chatter (like "let's do", "I want", "can we try"). Focus only on the core descriptive elements of the desired image. Do not add any new concepts or embellishments. The output should be only the refined prompt text.

Example 1:
User: "can we try a t-shirt, maybe with a retro-futuristic robot cat on it?"
Output: "The product is a t-shirt with a retro-futuristic robot cat on it"

Example 2:
User: "how about we try a coffee mug, dark blue, with the phrase 'Code & Coffee' in a pixelated font"
Output: "The product is a dark blue coffee mug with the phrase 'Code & Coffee' in a pixelated font"

Example 3:
User: "Miniature Jewelry Sets with Let's do freshwater pearls, with some delicate script on the glam, a gold finish featuring gold colors"
Output: "The product is a miniature Jewelry Set with freshwater pearls, delicate script on the glam, a gold finish, and gold colors"`;

  try {
    const response = await fetch(PREPROCESSOR_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: systemInstruction }, { text: `User: "${prompt}"\nOutput:` }],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 100,
        },
      }),
    });

    if (!response.ok) {
      console.error('Preprocessor AI call failed:', await response.text());
      return prompt; // Fallback to original prompt
    }

    const data = await response.json();
    const cleanPrompt = data.candidates[0]?.content?.parts[0]?.text.trim() || prompt;
    console.log(`AI Preprocessor: Original: "${prompt}" -> Cleaned: "${cleanPrompt}"`);
    return cleanPrompt;
  } catch (error) {
    console.error('Error in preprocessUserPrompt:', error);
    return prompt; // Fallback to original prompt in case of network error
  }
}

export async function POST(request: Request) {
  try {
    const { prompt, image }: { prompt: string; image?: string } = await request.json();

    if (!prompt && !image) {
      return NextResponse.json({ error: 'Either a text prompt or an image (or both) is required for image generation.' }, { status: 400 });
    }

    // Preprocess the user's prompt using the AI helper function
    const cleanPrompt = prompt ? await preprocessUserPrompt(prompt) : "";

    // let productSpecificPrePrompt = "A young, attractive person displaying the product. Neutral, soft-focus background."; // Default fallback

    const productSpecificPrePrompt = "A young, attractive person displaying the product. Neutral, soft-focus background."; // Default fallback

    // Query RAG for product-specific prompt if we have a text prompt
    // if (cleanPrompt) {
    //   try {
    //     const queryResults = await queryVectorStore('product-prompts-index', cleanPrompt, 1);
    //     if (queryResults && queryResults.length > 0 && queryResults[0].metadata) {
    //       // Check similarity score threshold (0.6)
    //       const similarity = queryResults[0].score || 0;
    //       console.log(`RAG: Similarity score for "${cleanPrompt}": ${similarity}`);

    //       if (similarity >= 0.6) {
    //         const retrievedText = queryResults[0].metadata.text;
    //         if (retrievedText && retrievedText !== 'undefined') {
    //           productSpecificPrePrompt = String(retrievedText);
    //           console.log(`RAG: Found relevant pre-prompt for "${cleanPrompt}" (score: ${similarity}): "${productSpecificPrePrompt}"`);
    //         } else {
    //           console.log(`RAG: Retrieved text was undefined for "${cleanPrompt}", using default.`);
    //         }
    //       } else {
    //         console.log(`RAG: Similarity score ${similarity} below threshold 0.6 for "${cleanPrompt}", using default.`);
    //       }
    //     } else {
    //       console.log(`RAG: No specific pre-prompt found for "${cleanPrompt}", using default.`);
    //     }
    //   } catch (dbError) {
    //     console.error("Error querying vector database, falling back to default:", dbError);
    //   }
    // }

    // Build the final prompt
    let effectivePrompt: string;
    if (cleanPrompt) {
      effectivePrompt = `${MASTER_PROMPT} ${productSpecificPrePrompt} ${cleanPrompt}`;
    } else {
      // Image-only case
      effectivePrompt = `${MASTER_PROMPT} ${productSpecificPrePrompt}`;
    }

    // Build the payload - single instance only
    const payload: any = {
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
    }

    console.log('Sending payload with effective prompt:', effectivePrompt);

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
      console.log("Image generated successfully!");
      return NextResponse.json({ imageUrl });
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