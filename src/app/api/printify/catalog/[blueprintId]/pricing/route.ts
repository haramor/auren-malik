import { NextRequest, NextResponse } from 'next/server';

const PRINTIFY_API_BASE = 'https://api.printify.com/v1';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ blueprintId: string }> }
) {
  try {
    const apiKey = process.env.PRINTIFY_API_KEY;
    const { blueprintId } = await params;
    const { searchParams } = new URL(request.url);
    const printProviderId = searchParams.get('printProviderId');
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Printify API key not configured' },
        { status: 500 }
      );
    }

    if (!blueprintId) {
      return NextResponse.json(
        { error: 'Blueprint ID is required' },
        { status: 400 }
      );
    }

    if (!printProviderId) {
      return NextResponse.json(
        { error: 'Print Provider ID is required' },
        { status: 400 }
      );
    }

    // Fetch pricing information for the blueprint and print provider
    const response = await fetch(`${PRINTIFY_API_BASE}/catalog/blueprints/${blueprintId}/print_providers/${printProviderId}/variants.json`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'Printify-Test-App/1.0'
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Printify pricing API error:', response.status, errorText);
      return NextResponse.json(
        { error: `Printify API error: ${response.status}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    // Log the response for debugging
    console.log('Pricing API response:', {
      blueprintId,
      printProviderId,
      responseStatus: response.status,
      dataType: typeof data,
      isArray: Array.isArray(data),
      dataLength: Array.isArray(data) ? data.length : 'N/A'
    });
    
    // Extract pricing information from variants
    interface PricingVariant {
      id: number;
      title?: string;
      name?: string;
      base_price?: number;
      price?: number;
      cost?: number;
      is_enabled?: boolean;
    }

    if (Array.isArray(data)) {
      const pricingData = data.map((variant: PricingVariant) => ({
        id: variant.id,
        title: variant.title || variant.name || 'Unknown Variant',
        base_price: variant.base_price || variant.cost || variant.price || 2000,
        price: variant.price || variant.cost || variant.base_price || 2000,
        cost: variant.cost || variant.base_price || variant.price || 2000,
        is_enabled: variant.is_enabled !== false
      }));
      
      return NextResponse.json(pricingData);
    } else if (data && Array.isArray(data.data)) {
      const pricingData = data.data.map((variant: PricingVariant) => ({
        id: variant.id,
        title: variant.title || variant.name || 'Unknown Variant',
        base_price: variant.base_price || variant.cost || variant.price || 2000,
        price: variant.price || variant.cost || variant.base_price || 2000,
        cost: variant.cost || variant.base_price || variant.price || 2000,
        is_enabled: variant.is_enabled !== false
      }));
      
      return NextResponse.json(pricingData);
    } else if (data && Array.isArray(data.variants)) {
      const pricingData = data.variants.map((variant: PricingVariant) => ({
        id: variant.id,
        title: variant.title || variant.name || 'Unknown Variant',
        base_price: variant.base_price || variant.cost || variant.price || 2000,
        price: variant.price || variant.cost || variant.base_price || 2000,
        cost: variant.cost || variant.base_price || variant.price || 2000,
        is_enabled: variant.is_enabled !== false
      }));
      
      return NextResponse.json(pricingData);
    } else {
      console.warn('Unexpected pricing response format:', data);
      return NextResponse.json([]);
    }

  } catch (error) {
    console.error('Error fetching pricing:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pricing' },
      { status: 500 }
    );
  }
} 