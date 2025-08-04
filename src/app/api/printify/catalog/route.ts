import { NextRequest, NextResponse } from 'next/server';

const PRINTIFY_API_BASE = 'https://api.printify.com/v1';

export async function GET(request: NextRequest) {
  try {
    const apiKey = process.env.PRINTIFY_API_KEY;
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Printify API key not configured' },
        { status: 500 }
      );
    }

    // Build URL with query parameters (only search, no pagination)
    const url = new URL(`${PRINTIFY_API_BASE}/catalog/blueprints.json`);
    if (search) url.searchParams.set('search', search);

    const response = await fetch(url.toString(), {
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
    
    // Return the full response including pagination info
    return NextResponse.json(data);

  } catch (error) {
    console.error('Error fetching catalog:', error);
    return NextResponse.json(
      { error: 'Failed to fetch catalog' },
      { status: 500 }
    );
  }
} 