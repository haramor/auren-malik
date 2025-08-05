import { NextRequest, NextResponse } from 'next/server';

const PRINTIFY_API_BASE = 'https://api.printify.com/v1';

export async function GET(_request: NextRequest) {
  try {
    const apiKey = process.env.PRINTIFY_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Printify API key not configured' },
        { status: 500 }
      );
    }

    const response = await fetch(`${PRINTIFY_API_BASE}/catalog/print_providers.json`, {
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
    
    // Return the full response
    return NextResponse.json(data);

  } catch (error) {
    console.error('Error fetching print providers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch print providers' },
      { status: 500 }
    );
  }
} 