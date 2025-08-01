import { NextRequest, NextResponse } from 'next/server';

const PRINTIFY_API_BASE = 'https://api.printify.com/v1';

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.PRINTIFY_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Printify API key not configured' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { shopId, productData } = body;

    if (!shopId) {
      return NextResponse.json(
        { error: 'Shop ID is required' },
        { status: 400 }
      );
    }

    if (!productData) {
      return NextResponse.json(
        { error: 'Product data is required' },
        { status: 400 }
      );
    }

    const response = await fetch(`${PRINTIFY_API_BASE}/shops/${shopId}/products.json`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'Printify-Test-App/1.0'
      },
      body: JSON.stringify(productData)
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
    console.error('Error creating product:', error);
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    );
  }
} 