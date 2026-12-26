import { NextResponse } from 'next/server';
import {
  proxyRequest,
  getFrontendOrigin,
} from '@/lib/api/auth/proxy';


/**
 * Proxy all /api/auth/* requests to the backend using the catch-all route
 * pattern. The path and query string are preserved exactly as-requested
 * by the browser, so Better Auth can route them correctly (e.g.
 * /api/auth/callback/google, /api/auth/token, /api/auth/signin, etc.).
 *
 * This replaces the old hardcoded-path approach (auth/signin, auth/token, etc.)
 * with a catch-all that preserves the full path and query string, matching the
 * behaviour of the [ ...path ] route handler.
 */
export async function GET(request: Request) {
  // Extract the path after /api/auth/ and forward it preserving query params
  const url = new URL(request.url);
  const targetPath = url.pathname.replace('/api/auth/', '') || 'auth/token';
  return proxyRequest(request, targetPath);
}

export async function POST(request: Request) {
  // Extract the path after /api/auth/ and forward it preserving query params
  const url = new URL(request.url);
  const targetPath = url.pathname.replace('/api/auth/', '') || 'auth/signin';
  return proxyRequest(request, targetPath);
}

export async function PUT(request: Request) {
  const url = new URL(request.url);
  const targetPath = url.pathname.replace('/api/auth/', '') || 'auth/update';
  return proxyRequest(request, targetPath);
}

export async function DELETE(request: Request) {
  const url = new URL(request.url);
  const targetPath = url.pathname.replace('/api/auth/', '') || 'auth/signout';
  return proxyRequest(request, targetPath);
}

export async function PATCH(request: Request) {
  const url = new URL(request.url);
  const targetPath = url.pathname.replace('/api/auth/', '') || 'auth/update';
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