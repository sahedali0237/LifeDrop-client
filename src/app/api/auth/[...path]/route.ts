import { NextResponse } from 'next/server';
import {
  parseSetCookie,
  serializeCookie,
  adjustCookieDomain,
  getFrontendOrigin,
} from '@/lib/api/auth/proxy';

const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === 'development'
    ? 'http://localhost:5000'
    : 'https://life-drop-server-three.vercel.app');

// Named GET handler for Next.js App Router [..path] route pattern
export async function GET(request: Request): Promise<NextResponse> {
  const { pathname, search } = new URL(request.url);
  const targetUrl = new URL(pathname + search, BACKEND_URL);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete('host');
  requestHeaders.delete('connection');
  requestHeaders.delete('content-length');

  let upstream: Response;
  try {
    upstream = await fetch(targetUrl, {
      method: request.method,
      headers: requestHeaders,
      body: ['GET', 'HEAD'].includes(request.method)
        ? undefined
        : await request.arrayBuffer(),
      redirect: 'manual', // pass redirects to the browser
      cache: 'no-store',
    });
  } catch (error) {
    console.error('Auth proxy error:', error);
    return new NextResponse(
      JSON.stringify({ success: false, message: 'Backend unreachable' }),
      { status: 502 }
    );
  }

  const responseHeaders = new Headers(upstream.headers);
  responseHeaders.delete('content-encoding');
  responseHeaders.delete('content-length');
  responseHeaders.delete('transfer-encoding');

  // Forward each cookie after adjusting domain to frontend origin
  const frontendOrigin = getFrontendOrigin();
  responseHeaders.delete('set-cookie');
  for (const cookie of upstream.headers.getSetCookie()) {
    // Adjust cookie domain to frontend origin and serialize
    const parsed = parseSetCookie(cookie);
    const adjusted = adjustCookieDomain(parsed, frontendOrigin);
    responseHeaders.append('set-cookie', serializeCookie(adjusted));
  }

  return new NextResponse(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}