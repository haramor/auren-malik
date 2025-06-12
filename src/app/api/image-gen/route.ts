// src/app/api/image-gen/route.ts
import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.GEMINI_API_KEY || '';
const IMAGE_GENERATION_MODEL_NAME = 'imagen-3.0-generate-002';
const IMAGE_GENERATION_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${IMAGE_GENERATION_MODEL_NAME}:predict?key=${API_KEY}`;


//  Make sure that the product generated is displayed by a model. For example, if the product is a phone case then have a model holding the phone with the case on it. 
//  The model should be a young, attractive person, with a neutral background. 

// Define your master prompt here
const MASTER_PROMPT = `A highly detailed, cinematic photograph, 8K, extremely realistic, professional studio lighting, shot on ARRI Alexa Mini LF.
 The product should be the main focus of the image, with the model and background 
 complementing it. The image should be suitable for a professional e-commerce website, showcasing the product in the best possible light.`;

export async function POST(request: Request) {
  try {
    const { prompt, image }: { prompt: string; image?: string } = await request.json(); 

    if (!prompt && !image) {
      return NextResponse.json({ error: 'Either a text prompt or an image (or both) is required for image generation.' }, { status: 400 });
    }

    const instances: any[] = [];

    // Prepend the master prompt to the user's prompt if it exists
    let effectivePrompt = prompt;
    if (prompt) {
      effectivePrompt = MASTER_PROMPT + " " + prompt;
    } else {
      // If no user prompt, you might still want to use the master prompt for image-to-image scenarios
      effectivePrompt = MASTER_PROMPT; 
    }

    if (effectivePrompt) { // Ensure there's a prompt to send
      instances.push({ prompt: effectivePrompt });
    }

    if (image) {
      instances.push({
          image_input: {
              bytesBase64Encoded: image
          }
      });
    }

    // If there's an image but no prompt, ensure the master prompt is still used
    if (image && !prompt && !effectivePrompt) {
        instances.push({ prompt: MASTER_PROMPT });
    }


    const payload = {
      instances: instances,
      parameters: { "sampleCount": 1 } 
    };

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

  } catch (error) {
    console.error('Server Error during image generation:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred during image generation. Please try again!' },
      { status: 500 }
    );
  }
}

// You can add a GET method for status or basic info if needed
export async function GET() {
  return NextResponse.json({ message: "Image Generation API is running!" });
}