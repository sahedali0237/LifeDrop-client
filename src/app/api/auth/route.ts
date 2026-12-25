/**
 * Custom Next.js Route Handler proxy for Better Auth requests.
 *
 * This proxy ensures that:
 * - Browser-originated Cookie headers are forwarded to the backend
 * - Set-Cookie response headers from the backend are preserved and forwarded to the browser
 * - Cookies are stored under the frontend domain (domain attribute is adjusted if needed)
 * - All Better Auth routes (token, callback, session, etc.) work through the proxy
 *
 * Architecture:
 *   Browser --> /api/auth/:path* (Next.js route handler) --> Backend (Better Auth)
 *   Response cookies are forwarded back to the browser with domain adjusted
 *
 * Both /api/auth/route.ts and /api/auth/[...path]/route.ts share the proxy
 * implementation from src/lib/api/auth/proxy.ts for consistent behavior.
 */

import { NextResponse } from 'next/server';
import {
  proxyRequest,
  extractTargetPath,
  buildBackendUrl,
  buildBackendHeaders,
  parseSetCookie,
  serializeCookie,
  adjustCookieDomain,
  getFrontendOrigin,
} from '@/lib/api/auth/proxy';

// Backend URL is defined in the shared proxy module

/**
 * Route handler for all Better Auth endpoints.
 * Handles GET, POST, PUT, DELETE, PATCH, and OPTIONS methods.
 * All requests are proxied to the backend via the custom Route Handler,
 * which forwards Cookie headers and preserves Set-Cookie response headers.
 */

export async function GET(request: Request) {
  return proxyRequest(request, 'auth/token');
}

export async function POST(request: Request) {
  return proxyRequest(request, 'auth/signin');
}

export async function PUT(request: Request) {
  return proxyRequest(request, 'auth/update');
}

export async function DELETE(request: Request) {
  return proxyRequest(request, 'auth/signout');
}

export async function PATCH(request: Request) {
  return proxyRequest(request, 'auth/update');
}

/**
 * Handle OPTIONS preflight requests for CORS.
 */
export async function OPTIONS(request: Request) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': getFrontendOrigin(),
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Credentials': 'true',
    },
  });
}