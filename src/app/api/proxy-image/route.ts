import { NextRequest, NextResponse } from 'next/server';

const ALLOWED_HOSTS = new Set([
  'images-api.printify.com',
  'images.printify.com',
  'cdn.printify.com',
  'printify.com',
]);

async function fetchWithTimeout(
  url: string,
  init: RequestInit & { timeoutMs?: number } = {}
) {
  const { timeoutMs = 8000, ...rest } = init;
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...rest, signal: controller.signal });
    return res;
  } finally {
    clearTimeout(id);
  }
}

async function retry<T>(fn: () => Promise<T>, attempts = 2, backoffMs = 500) {
  let lastError: unknown;
  for (let i = 0; i <= attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (i < attempts) {
        await new Promise((r) => setTimeout(r, backoffMs * (i + 1)));
      }
    }
  }
  throw lastError;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const imageUrl = searchParams.get('url');

    if (!imageUrl) {
      return NextResponse.json({ error: 'No image URL provided' }, { status: 400 });
    }

    // Basic SSRF guard
    let parsed: URL;
    try {
      parsed = new URL(imageUrl);
    } catch {
      return NextResponse.json({ error: 'Invalid image URL' }, { status: 400 });
    }

    if (!ALLOWED_HOSTS.has(parsed.hostname)) {
      return NextResponse.json({ error: 'Host not allowed' }, { status: 400 });
    }

    const upstream = await retry(
      () => fetchWithTimeout(imageUrl, { timeoutMs: 8000 }),
      2,
      600
    );

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json({ error: 'Failed to fetch image' }, { status: 502 });
    }

    // Stream response to the client; set aggressive caching at edge/CDN
    const contentType = upstream.headers.get('content-type') || 'image/png';
    const res = new NextResponse(upstream.body as ReadableStream, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
        'Access-Control-Allow-Origin': '*',
      },
    });
    return res;
  } catch (error) {
    console.error('Proxy image error:', error);
    // Transparent 1x1 PNG as hard fallback
    const transparentPng = Uint8Array.from(
      atob(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMB/ftqB1UAAAAASUVORK5CYII='
      ),
      (c) => c.charCodeAt(0)
    );
    return new NextResponse(transparentPng, {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=60',
        'Access-Control-Allow-Origin': '*',
      },
      status: 200,
    });
  }
}