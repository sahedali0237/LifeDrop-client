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