import { NextRequest, NextResponse } from 'next/server';
import Replicate from 'replicate';

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_KEY!,
});

export async function POST(request: NextRequest) {
  try {
    const { description, moodBoardImages } = await request.json();

    console.log('Generating custom design with:', {
      description,
      imageCount: moodBoardImages?.length || 0
    });

    const input: Record<string, unknown> = {
      prompt: description,
      negative_prompt: "low quality, blurry, distorted, amateur",
      width: 1024,
      height: 1024,
      num_inference_steps: 30,
      guidance_scale: 7.5,
      scheduler: "K_EULER",
      num_outputs: 1,
    };

    // If mood board images provided, use image-to-image
    if (moodBoardImages && moodBoardImages.length > 0) {
      // Use the first mood board image as the base
      input.image = moodBoardImages[0];
      input.prompt = `${description}, inspired by the reference image, high quality, professional`;
      input.prompt_strength = 0.8; // How much to follow the prompt vs preserve the image
      
      // If multiple mood board images, enhance the prompt
      if (moodBoardImages.length > 1) {
        input.prompt = `${description}, combining elements from multiple reference images, cohesive design, high quality`;
      }
    } else {
      // Text-to-image generation
      input.prompt = `${description}, product design, high quality, professional, clean background`;
    }

    // Use SDXL for generation
    const output = await replicate.run(
      "stability-ai/sdxl:39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b",
      { input }
    );

    const imageUrl = Array.isArray(output) ? output[0] : output;
    console.log('Generated custom design:', imageUrl);

    // Save the image to avoid CORS issues
    try {
      const saveResponse = await fetch(`${request.nextUrl.origin}/api/design-v2/save-image-temp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl,
          type: 'custom'
        })
      });

      if (saveResponse.ok) {
        const { url: savedUrl } = await saveResponse.json();
        return NextResponse.json({
          imageUrl: savedUrl,
          originalUrl: imageUrl,
          message: "Here's your custom design! You can refine it or proceed with this concept.",
          type: moodBoardImages?.length > 0 ? 'image-to-image' : 'text-to-image'
        });
      }
    } catch (error) {
      console.error('Failed to save image, using original URL:', error);
    }

    // Fallback to proxy if save fails
    return NextResponse.json({
      imageUrl: `/api/proxy-image?url=${encodeURIComponent(imageUrl)}`,
      originalUrl: imageUrl,
      message: "Here's your custom design! You can refine it or proceed with this concept.",
      type: moodBoardImages?.length > 0 ? 'image-to-image' : 'text-to-image'
    });

  } catch (error) {
    const err = error as any;
    const safeMessage = err?.message || 'Unknown error';
    const safeStatus = err?.status || err?.response?.status;
    console.error('Custom design generation error', { status: safeStatus, message: safeMessage });
    // Handle Replicate rate limits explicitly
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
        error: 'Failed to generate custom design',
        message: 'Sorry, I had trouble generating your custom design. Please try with a different description.'
      },
      { status: 500 }
    );
  }
}