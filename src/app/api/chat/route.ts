// src/app/api/chat/route.ts
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from 'next/server'; // Import NextResponse for API routes

const DESIGN_STEPS = {
  goals: "Let's understand your product goals. What are you looking to achieve with your product?",
  audience: "Now, let's talk about your target audience. Who are you building this product for?",
  features: "Based on your goals and audience, what key features do you think would be most valuable?",
  feedback: "Let's review what we've discussed and get your feedback on the proposed direction."
};

export async function POST(req: Request) {
  try {
    const { message, context } = await req.json();

    if (!message) {
      return NextResponse.json({ message: 'Message is required' }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || ''); // Provide a fallback for type safety
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-preview-04-17" }); // Or 'gemini-1.5-flash', etc.

    // Create a prompt based on the current step and context
    let prompt = `You are a product design assistant helping guide a user through the product design process. `;

    if (context?.instagramUsername) {
      prompt += `The user has connected their Instagram account (@${context.instagramUsername}). `;
    }

    prompt += `Current step: ${context?.step}. `;
    prompt += `Previous context: ${message}. `;
    prompt += `Please provide a helpful, specific response that guides the user through this step of the product design process. `;
    prompt += `Keep responses concise and actionable.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    return NextResponse.json({ reply: text }, { status: 200 });

  } catch (error: any) { // Use 'any' for error type if you're not specifically typing it
    console.error("Gemini API error:", error);
    // Return a more informative error message
    return NextResponse.json(
      { message: "Error communicating with Gemini API", error: error.message || "Unknown error" },
      { status: 500 }
    );
  }
}

// Optional: If you need to handle other HTTP methods
export async function GET() {
  return NextResponse.json({ message: 'GET method not supported for this API.' }, { status: 405 });
}