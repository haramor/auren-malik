import { NextRequest, NextResponse } from 'next/server';
import Replicate from 'replicate';
import { isBase64DataUrl } from '@/lib/image-helpers';
import { uploadBase64ToS3 } from '@/actions/upload-base64';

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
      // Use the first mood board image as the base. If it's base64, upload to S3 to get a CDN URL first.
      let referenceImage = moodBoardImages[0];
      if (typeof referenceImage === 'string' && isBase64DataUrl(referenceImage)) {
        const uploaded = await uploadBase64ToS3(referenceImage);
        if (uploaded) referenceImage = uploaded;
      }
      input.image = referenceImage;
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

    // Normalize output into a URL string or read from stream
    let imageUrl: string | null = null;
    let streamLike: any = null;

    let primary = output as any;
    if (Array.isArray(primary)) primary = primary[0];

    if (typeof primary === 'string') {
      imageUrl = primary;
    } else if (primary && typeof primary === 'object') {
      // Detect ReadableStream (WHATWG) or Node stream-like
      const looksLikeReadableStream =
        typeof (primary as any).getReader === 'function' ||
        typeof (primary as any).tee === 'function' ||
        typeof (primary as any)[Symbol.asyncIterator] === 'function' ||
        (primary as any).readable === true;
      if (looksLikeReadableStream) {
        streamLike = primary;
      } else if (typeof (primary as any).url === 'string') {
        imageUrl = (primary as any).url;
      }
    }

    if (!imageUrl && streamLike) {
      try {
        // Convert stream to base64 data URL, then upload to S3 for a stable URL
        const arrayBuffer = await new Response(streamLike as any).arrayBuffer();
        const base64 = Buffer.from(arrayBuffer).toString('base64');
        const dataUrl = `data:image/png;base64,${base64}`;
        const s3Url = await uploadBase64ToS3(dataUrl);
        if (s3Url) imageUrl = s3Url;
      } catch (e) {
        console.error('Failed to read image stream from model output', e);
      }
    }

    if (!imageUrl) {
      // As a last resort, try to extract a URL string from a serialized object
      try {
        const serialized = JSON.stringify(output);
        const match = serialized.match(/https?:[^"\s]+/);
        if (match) imageUrl = match[0];
      } catch {}
    }

    if (!imageUrl || typeof imageUrl !== 'string') {
      throw new Error('Unexpected output format from Replicate');
    }

    console.log('Generated custom design URL:', imageUrl);

    // If the image is a base64 data URL, upload to S3/CDN and return that URL to avoid huge query strings/CORS
    if (isBase64DataUrl(imageUrl)) {
      const s3Url = await uploadBase64ToS3(imageUrl);
      if (s3Url) {
        return NextResponse.json({
          imageUrl: s3Url,
          originalUrl: imageUrl,
          message: "Here's your custom design! You can refine it or proceed with this concept.",
          type: moodBoardImages?.length > 0 ? 'image-to-image' : 'text-to-image'
        });
      }
      // If upload fails, continue to best-effort save or return original below
    }

    // Otherwise, try to save remote URL to our storage to avoid CORS (best effort). If it fails, return original URL.
    try {
      const origin = request.nextUrl.origin;
      if (origin.startsWith('http')) {
        const saveResponse = await fetch(`${origin}/api/design-v2/save-image`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageUrl, type: 'custom' })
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
      }
    } catch (error) {
      console.warn('Image save failed, returning original URL.', (error as Error)?.message);
    }

    // Return the original URL if save/upload not possible
    return NextResponse.json({
      imageUrl,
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