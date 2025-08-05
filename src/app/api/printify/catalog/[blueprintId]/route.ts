import { NextRequest, NextResponse } from 'next/server';

const PRINTIFY_API_BASE = 'https://api.printify.com/v1';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ blueprintId: string }> }
) {
  try {
    const apiKey = process.env.PRINTIFY_API_KEY;
    const { blueprintId } = await params;
    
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

    // Fetch blueprint details
    const blueprintResponse = await fetch(`${PRINTIFY_API_BASE}/catalog/blueprints/${blueprintId}.json`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'Printify-Test-App/1.0'
      }
    });

    if (!blueprintResponse.ok) {
      const errorText = await blueprintResponse.text();
      console.error('Printify API error:', blueprintResponse.status, errorText);
      return NextResponse.json(
        { error: `Printify API error: ${blueprintResponse.status}` },
        { status: blueprintResponse.status }
      );
    }

    const blueprintData = await blueprintResponse.json();

    // Fetch print providers for this blueprint
    const providersResponse = await fetch(`${PRINTIFY_API_BASE}/catalog/blueprints/${blueprintId}/print_providers.json`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'Printify-Test-App/1.0'
      }
    });

    let providersData = [];
    if (providersResponse.ok) {
      providersData = await providersResponse.json();
    }

    return NextResponse.json({
      blueprint: blueprintData,
      print_providers: providersData
    });

  } catch (error) {
    console.error('Error fetching blueprint details:', error);
    return NextResponse.json(
      { error: 'Failed to fetch blueprint details' },
      { status: 500 }
    );
  }
} 