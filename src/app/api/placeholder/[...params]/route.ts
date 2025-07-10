import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ params: string[] }> }
) {
  // Await the params Promise to get the actual segments
  const { params: segments } = await params;
  const [width, height] = segments;

  // Parse dimensions
  const w = parseInt(width) || 400;
  const h = parseInt(height) || 400;

  // Limit dimensions for security
  const maxDimension = 2000;
  const finalWidth = Math.min(w, maxDimension);
  const finalHeight = Math.min(h, maxDimension);

  // Generate SVG placeholder
  const svg = `<svg width="${finalWidth}" height="${finalHeight}" xmlns="http://www.w3.org/2000/svg">
    <rect width="100%" height="100%" fill="#f3f4f6"/>
    <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="16" fill="#9ca3af" text-anchor="middle" dy=".3em">
      ${finalWidth} × ${finalHeight}
    </text>
  </svg>`;

  return new NextResponse(svg, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}