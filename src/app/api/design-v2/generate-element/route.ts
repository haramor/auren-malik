import { NextRequest, NextResponse } from 'next/server';
import Replicate from 'replicate';

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_KEY!,
});

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();

    // Generate a simple design and then remove background
    console.log('Generating design with prompt:', prompt);
    
    // First generate with SDXL
    const output = await replicate.run(
      "stability-ai/sdxl:39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b",
      {
        input: {
          prompt: `${prompt}, isolated on white background, centered, studio lighting, product photography style`,
          negative_prompt: "complex background, multiple objects, text, watermark",
          width: 512,
          height: 512,
          num_inference_steps: 25,
          guidance_scale: 7.5,
          scheduler: "K_EULER",
          num_outputs: 1
        }
      }
    );

    // Handle different response formats from Replicate
    let imageUrl: string;
    if (Array.isArray(output)) {
      imageUrl = output[0];
    } else if (typeof output === 'string') {
      imageUrl = output;
    } else if (output && typeof output === 'object') {
      // If it's a ReadableStream or other object, it might be the raw response
      console.log('Output type:', typeof output, output);
      // Try to extract URL from the output
      imageUrl = output.toString();
    } else {
      throw new Error('Unexpected output format from Replicate');
    }
    
    console.log('Generated image URL:', imageUrl);
    
    // Now remove the background
    console.log('Removing background...');
    const bgRemovedOutput = await replicate.run(
      "cjwbw/rembg:fb8af171cfa1616ddcf1242c093f9c46bcada5ad4cf6f2fbe8b81b330ec5c003",
      {
        input: {
          image: imageUrl
        }
      }
    );
    
    const finalUrl = Array.isArray(bgRemovedOutput) ? bgRemovedOutput[0] : bgRemovedOutput;
    console.log('Final image URL with transparent background:', finalUrl);

    return NextResponse.json({
      imageUrl: finalUrl,
      message: "Here's your design! You can use it as-is or ask me to refine it.",
    });

  } catch (error) {
    const err = error as any;
    const safeMessage = err?.message || 'Unknown error';
    const safeStatus = err?.status || err?.response?.status;
    console.error('Design element generation error', { status: safeStatus, message: safeMessage });
    const status = err?.status || err?.response?.status;
    if (status === 429) {
      let retryAfterSec: number | undefined;
      try {
        const headerValue: string | null = err?.response?.headers?.get?.('retry-after') ?? null;
        if (headerValue) retryAfterSec = Number(headerValue);
        if (!retryAfterSec || Number.isNaN(retryAfterSec)) retryAfterSec = 60;
      } catch {
        retryAfterSec = 60;
      }
      return new NextResponse(
        JSON.stringify({
          error: 'Rate limited by image generator',
          message: `Too many requests. Please wait about ${retryAfterSec}s and try again.`,
          retryAfter: retryAfterSec,
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': String(retryAfterSec),
          },
        }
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