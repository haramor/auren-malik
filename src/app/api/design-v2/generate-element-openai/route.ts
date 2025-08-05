import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  imageUrl?: string;
  timestamp: Date;
  isRefinement?: boolean;
  parentMessageId?: string;
  responseId?: string; // Add field to store OpenAI response ID
}

export async function POST(request: NextRequest) {
  try {
    const { prompt, messages } = await request.json();

    console.log('Generating design with OpenAI gpt-image-1:', prompt);
    console.log('Messages context:', messages?.length || 0, 'messages');

    // Find the previous design element to refine
    let previousDesignContext = '';
    let previousImageUrl = '';
    let isRefinement = false;
    let previousResponseId = '';
    
    // Check if this is a refinement based on the prompt
    if (prompt.startsWith('Based on the previous design')) {
      isRefinement = true;
      console.log('Detected refinement from prompt');
    }
    
    if (messages && Array.isArray(messages) && messages.length > 0) {
      // Look for the most recent assistant message with an image
      const recentAssistantMessages = messages
        .filter((msg: Message) => msg.role === 'assistant' && msg.imageUrl)
        .slice(-3); // Get last 3 assistant messages with images
      
      if (recentAssistantMessages.length > 0) {
        const lastDesignMessage = recentAssistantMessages[recentAssistantMessages.length - 1];
        previousDesignContext = `Previous design: ${lastDesignMessage.content}`;
        previousImageUrl = lastDesignMessage.imageUrl || '';
        // Use the stored response ID from the previous message
        previousResponseId = lastDesignMessage.responseId || '';
        console.log('Found previous design context:', previousDesignContext);
        console.log('Previous image URL:', previousImageUrl);
        console.log('Previous response ID:', previousResponseId);
      }
    }

    // gpt-image-1 is smart - let's use minimal but strategic prompting
    let enhancedPrompt = prompt;
    
    // Detect printing method if mentioned
    const printingMethods = {
      'embroidery': 'simple design with bold lines suitable for embroidery, no fine details',
      'screen print': 'bold design suitable for screen printing, limited colors',
      'vinyl': 'clean design suitable for vinyl cutting, solid shapes',
      'dtg': 'detailed design suitable for direct-to-garment printing',
      'sublimation': 'vibrant design suitable for sublimation printing'
    };
    
    let printingContext = '';
    for (const [method, description] of Object.entries(printingMethods)) {
      if (prompt.toLowerCase().includes(method)) {
        printingContext = `, ${description}`;
        break;
      }
    }
    
    // Build the final prompt with context
    if (isRefinement) {
      enhancedPrompt = `Modify this design to: ${prompt}${printingContext}, isolated on transparent background, single design element only, no scene`;
    } else {
      enhancedPrompt = `${prompt}${printingContext}, isolated on transparent background, single design element only, no scene`;
    }

    console.log('Enhanced prompt:', enhancedPrompt);

    let response;
    
    if (isRefinement && previousResponseId && previousResponseId.startsWith('resp')) {
      // Use multi-turn Responses API for refinement
      console.log('Using multi-turn Responses API for refinement');
      response = await openai.responses.create({
        model: "gpt-4o-mini",
        previous_response_id: previousResponseId,
        input: enhancedPrompt,
        tools: [{"type": "image_generation"}]
      });
    } else {
      // Use Responses API for new design
      console.log('Using Responses API for new design');
      response = await openai.responses.create({
        model: "gpt-4o-mini",
        input: enhancedPrompt,
        tools: [{"type": "image_generation"}]
      });
    }

    // Log the full response to understand the structure
    console.log('OpenAI response type:', typeof response);
    console.log('OpenAI response keys:', Object.keys(response));
    console.log('OpenAI response.output:', response.output);
    
    // Extract image data from the response
    let imageUrl = null;
    
    if (response.output && Array.isArray(response.output)) {
      const imageGenerationOutput = response.output.find(
        (output) => output.type === "image_generation_call"
      );
      
      if (imageGenerationOutput && imageGenerationOutput.result) {
        const base64Data = imageGenerationOutput.result;
        console.log('Found base64 data from image generation call');
        imageUrl = `data:image/png;base64,${base64Data}`;
      }
    }
    
    // Log what we found
    console.log('Final extracted imageUrl:', imageUrl);
    
    if (!imageUrl) {
      console.error('Full response structure:', JSON.stringify(response, null, 2));
      throw new Error('No image data found in response - check console for structure');
    }

    console.log('Generated image URL:', imageUrl);

    return NextResponse.json({
      imageUrl: imageUrl,
      message: "Here's your design! You can use it as-is or ask me to refine it.",
      responseId: response.id // Return the response ID for future refinements
    });

  } catch (error: unknown) {
    console.error('OpenAI design generation error:', error);
    
    // Type guard to check if error has the expected structure
    const errorObj = error as { error?: { code?: string }; status?: number; message?: string };
    console.error('Error details:', errorObj?.error || errorObj?.message);
    
    // Check if it's a model error and provide helpful feedback
    if (errorObj?.error?.code === 'model_not_found' || errorObj?.status === 404) {
      console.error('Model not found error. Make sure you have access to gpt-4o-mini.');
      return NextResponse.json(
        { 
          error: 'Image generation model not available',
          message: 'The gpt-4o-mini model is not available. Please check your OpenAI API access.'
        },
        { status: 500 }
      );
    }
    
    return NextResponse.json(
      { 
        error: 'Failed to generate design element',
        message: 'Sorry, I had trouble generating that design. Could you try describing it differently?'
      },
      { status: 500 }
    );
  }
}