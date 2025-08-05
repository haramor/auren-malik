import { NextRequest, NextResponse } from 'next/server';

const PRINTIFY_API_BASE = 'https://api.printify.com/v1';

export async function POST(_request: NextRequest) {
  try {
    const apiKey = process.env.PRINTIFY_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Printify API key not configured' },
        { status: 500 }
      );
    }

    // Create a simple 1x1 pixel transparent PNG as base64
    const placeholderImageBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
    
    const uploadData = {
      file_name: "placeholder.png",
      contents: placeholderImageBase64
    };

    const response = await fetch(`${PRINTIFY_API_BASE}/uploads/images.json`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'Printify-Test-App/1.0'
      },
      body: JSON.stringify(uploadData)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Printify API error:', response.status, errorText);
      return NextResponse.json(
        { error: `Printify API error: ${response.status}`, details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Error uploading placeholder image:', error);
    return NextResponse.json(
      { error: 'Failed to upload placeholder image' },
      { status: 500 }
    );
  }
} 