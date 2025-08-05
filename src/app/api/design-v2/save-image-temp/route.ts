import { NextRequest, NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import { existsSync, mkdirSync } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  try {
    const { imageUrl } = await request.json();

    // Fetch the image
    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.statusText}`);
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    const fileName = `${uuidv4()}.png`;
    
    // Save to public directory (temporary solution)
    const publicDir = path.join(process.cwd(), 'public', 'temp-designs');
    const filePath = path.join(publicDir, fileName);
    
    // Create directory if it doesn't exist
    if (!existsSync(publicDir)) {
      mkdirSync(publicDir, { recursive: true });
    }
    
    await writeFile(filePath, buffer);

    // Return the public URL
    const publicUrl = `/temp-designs/${fileName}`;

    return NextResponse.json({
      url: publicUrl,
      fileName,
      message: 'Image saved temporarily',
    });

  } catch (error) {
    console.error('Image save error:', error);
    
    // Fallback to proxy if saving fails
    const url = request.nextUrl.searchParams.get('imageUrl');
    if (url) {
      return NextResponse.json({
        url: `/api/proxy-image?url=${encodeURIComponent(url)}`,
        message: 'Using proxy fallback',
      });
    }
    
    return NextResponse.json(
      { error: 'Failed to save image' },
      { status: 500 }
    );
  }
}