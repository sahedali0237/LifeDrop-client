import { NextResponse } from 'next/server';
import {
  parseSetCookie,
  serializeCookie,
  adjustCookieDomain,
  getFrontendOrigin,
  proxyRequest,
} from '@/lib/api/auth/proxy';

const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === 'development'
    ? 'http://localhost:5000'
    : 'https://life-drop-server-three.vercel.app');

// Named GET handler for Next.js App Router [..path] route pattern
export async function GET(request: Request): Promise<NextResponse> {
  const { pathname, search } = new URL(request.url);
  const targetPath = pathname.replace('/api/auth/', '') || 'auth/token';
  return proxyRequest(request, targetPath);
}

// POST handler – forward to the backend via the shared proxy
export async function POST(request: Request): Promise<NextResponse> {
  const url = new URL(request.url);
  const targetPath = url.pathname.replace('/api/auth/', '') || 'auth/signin';
  return proxyRequest(request, targetPath);
}

// PUT handler – forward to the backend via the shared proxy
export async function PUT(request: Request): Promise<NextResponse> {
  const url = new URL(request.url);
  const targetPath = url.pathname.replace('/api/auth/', '') || 'auth/update';
  return proxyRequest(request, targetPath);
}

// DELETE handler – forward to the backend via the shared proxy
export async function DELETE(request: Request): Promise<NextResponse> {
  const url = new URL(request.url);
  const targetPath = url.pathname.replace('/api/auth/', '') || 'auth/signout';
  return proxyRequest(request, targetPath);
}

// PATCH handler – forward to the backend via the shared proxy
export async function PATCH(request: Request): Promise<NextResponse> {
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