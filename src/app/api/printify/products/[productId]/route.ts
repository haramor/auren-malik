import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

const PRINTIFY_API_BASE = 'https://api.printify.com/v1';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const apiKey = process.env.PRINTIFY_API_KEY;
    const { productId } = await params;
    const { searchParams } = new URL(request.url);
    const shopId = searchParams.get('shopId');
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Printify API key not configured' },
        { status: 500 }
      );
    }

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    if (!shopId) {
      return NextResponse.json(
        { error: 'Shop ID is required' },
        { status: 400 }
      );
    }

    // Fetch product details from Printify
    const response = await fetch(`${PRINTIFY_API_BASE}/shops/${shopId}/products/${productId}.json`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'Printify-Test-App/1.0'
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Printify API error:', response.status, errorText);
      return NextResponse.json(
        { error: `Printify API error: ${response.status}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    // Log the response for debugging
    console.log('Product details API response:', {
      productId,
      shopId,
      responseStatus: response.status,
      data: data
    });
    
    return NextResponse.json(data);

  } catch (error) {
    console.error('Error fetching product details:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product details' },
      { status: 500 }
    );
  }
} 