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

/**
 * Extract the target path from the request URL.
 * For catch-all routes, the full path after /api/auth/ is preserved.
 */
function getTargetPath(request: Request): string {
  const pathname = new URL(request.url).pathname;
  const path = pathname.replace('/api/auth/', '');
  return path || 'auth/token';
}

/**
 * Route handler for all Better Auth endpoints via catch-all.
 * Handles GET, POST, PUT, DELETE, PATCH, and OPTIONS methods.
 * All requests are proxied to the backend via the custom Route Handler,
 * which forwards Cookie headers and preserves Set-Cookie response headers.
 */

export async function GET(request: Request) {
  const targetPath = getTargetPath(request);
  return proxyRequest(request, targetPath);
}

export async function POST(request: Request) {
  const targetPath = getTargetPath(request);
  return proxyRequest(request, targetPath);
}

export async function PUT(request: Request) {
  const targetPath = getTargetPath(request);
  return proxyRequest(request, targetPath);
}

export async function DELETE(request: Request) {
  const targetPath = getTargetPath(request);
  return proxyRequest(request, targetPath);
}

export async function PATCH(request: Request) {
  const targetPath = getTargetPath(request);
  return proxyRequest(request, targetPath);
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