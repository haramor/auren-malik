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

    const response = await fetch(`${PRINTIFY_API_BASE}/catalog/blueprints/${blueprintId}/print_providers/${printProviderId}/variants.json`, {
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
    console.log('Variants API response:', {
      blueprintId,
      printProviderId,
      responseStatus: response.status,
      dataType: typeof data,
      isArray: Array.isArray(data),
      dataLength: Array.isArray(data) ? data.length : 'N/A',
      data: data
    });
    
    // If we have data, log the first item's structure to understand available fields
    if (Array.isArray(data) && data.length > 0) {
      console.log('First variant structure:', JSON.stringify(data[0], null, 2));
    }
    
    // Handle different response formats
    if (Array.isArray(data)) {
      return NextResponse.json(data);
    } else if (data && Array.isArray(data.data)) {
      return NextResponse.json(data.data);
    } else if (data && Array.isArray(data.variants)) {
      // The variants are nested in a 'variants' property
      return NextResponse.json(data.variants);
    } else {
      console.warn('Unexpected variants response format:', data);
      return NextResponse.json([]);
    }

  } catch (error) {
    console.error('Error fetching variants:', error);
    return NextResponse.json(
      { error: 'Failed to fetch variants' },
      { status: 500 }
    );
  }
} 