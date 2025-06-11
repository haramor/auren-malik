// src/app/api/chat/route.ts
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from 'next/server'; // Import NextResponse for API routes

type DesignStep = 'welcome' | 'brand' | 'products' | 'visualization' | 'pricing' | 'storefront';

const STEP_PROMPTS: Record<DesignStep, string> = {
  welcome: "You are a brand builder assistant. Help users start their brand journey by understanding their vision or Instagram presence.",
  brand: "Analyze the user's brand description and provide personalized product suggestions that align with their vision.",
  products: "Based on the user's brand and selected products, generate detailed product descriptions and visualizations.",
  visualization: "Create a detailed visualization of the selected product, including design elements and features.",
  pricing: "Present different pricing structures and cost options based on the selected products and brand positioning.",
  storefront: "Help the user set up their online storefront with customization options and best practices."
};

export async function POST(req: Request) {
  try {
    const { message, context } = await req.json();

    if (!message) {
      return NextResponse.json({ message: 'Message is required' }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-preview-04-17" });

    const step = context?.step as DesignStep;
    let prompt = `${STEP_PROMPTS[step] || STEP_PROMPTS.welcome}\n\n`;

    if (context?.instagramUsername) {
      prompt += `User's Instagram: @${context.instagramUsername}\n`;
    }

    if (context?.brandInfo) {
      prompt += `Brand Information: ${context.brandInfo}\n`;
    }

    prompt += `User's message: ${message}\n\n`;
    prompt += `Provide a helpful, specific response that guides the user through this step of the brand building process. `;
    prompt += `Keep responses concise and actionable.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    const image = step === 'visualization' ? 'https://placeholder.com/product-image.jpg' : undefined;

    return NextResponse.json({
      reply: text,
      image
    }, { status: 200 });

  } catch (error: any) {
    console.error("Gemini API error:", error);
    return NextResponse.json(
      { message: "Error communicating with Gemini API", error: error.message || "Unknown error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ message: 'GET method not supported for this API.' }, { status: 405 });
}