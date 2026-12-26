import { NextResponse } from 'next/server';


export function getFrontendOrigin(): string {
  const frontendOrigin = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  return frontendOrigin;
}


export function extractTargetPath(request: Request, isCatchAll: boolean): string {
  const url = new URL(request.url);
  const pathname = url.pathname;

  if (isCatchAll) {
    // For catch-all: remove /api/auth/ prefix and keep the rest
    const path = pathname.replace('/api/auth/', '');
    return path || 'auth/token';
  } else {
    // For direct route: extract the first path segment
    // e.g., /api/auth/token -> "token", /api/auth/callback/google -> "callback/google"
    const pathParts = pathname.split('/api/auth/')[1];
    return pathParts || 'auth/token';
  }
}


export function buildBackendUrl(targetPath: string): string {
  // Use NEXT_PUBLIC_API_URL in all environments, falling back to localhost
  // in development and the production Vercel backend in production.
  // Never allow localhost to leak into production.
  const backendBase = process.env.NEXT_PUBLIC_API_URL
    ? process.env.NEXT_PUBLIC_API_URL
    : process.env.NODE_ENV === 'production'
      ? 'https://life-drop-server-three.vercel.app'
      : 'http://localhost:5000';

  return new URL(`/api/auth/${targetPath}`, backendBase).toString();
}


export function buildBackendHeaders(request: Request): Headers {
  const backendHeaders = new Headers();

  for (const [key, value] of request.headers) {
    const lowerKey = key.toLowerCase();
    if (lowerKey === 'cookie') {
      // Forward the browser's Cookie header explicitly
      backendHeaders.set('Cookie', String(value));
    } else if (lowerKey === 'host') {
      // Set host header to reflect the backend - do NOT trust client-supplied host
      const backendBase = process.env.NEXT_PUBLIC_API_URL
        ? process.env.NEXT_PUBLIC_API_URL
        : process.env.NODE_ENV === 'production'
          ? 'https://life-drop-server-three.vercel.app'
          : 'http://localhost:5000';
      backendHeaders.set('Host', new URL(backendBase).host);
    } else if (lowerKey === 'origin') {
      // Forward origin
      backendHeaders.set('origin', String(value));
    } else if (lowerKey === 'content-type') {
      // Forward content-type
      backendHeaders.set('Content-Type', String(value));
    } else {
      // Pass through other headers
      try {
        backendHeaders.set(key, String(value));
      } catch {
        // Ignore headers that can't be set
      }
    }
  }

  return backendHeaders;
}


/**
 * Parse a Set-Cookie header string into its attributes.
 */
export function parseSetCookie(cookieHeader: string): {
  name: string;
  value: string;
  domain?: string;
  path?: string;
  expires?: string;
  maxAge?: number;
  secure?: boolean;
  httpOnly?: boolean;
  sameSite?: string;
} {
  const result = {
    name: '',
    value: '',
    domain: undefined as string | undefined,
    path: undefined as string | undefined,
    expires: undefined as string | undefined,
    maxAge: undefined as number | undefined,
    secure: false,
    httpOnly: false,
    sameSite: undefined as string | undefined,
  };

  if (!cookieHeader) return result;

  let firstSemicolon = -1;
  const nameValueEnd = cookieHeader.indexOf(';');
  if (nameValueEnd !== -1) {
    firstSemicolon = nameValueEnd;
  }

  const attrString = firstSemicolon !== -1
    ? cookieHeader.substring(0, firstSemicolon)
    : cookieHeader;

  const eqIdx = attrString.indexOf('=');
  if (eqIdx === -1) return result;
  result.name = attrString.substring(0, eqIdx);
  result.value = attrString.substring(eqIdx + 1);

  if (firstSemicolon !== -1) {
    const remaining = cookieHeader.substring(firstSemicolon + 1);
    const attrs = remaining.split(';');
    for (const attr of attrs) {
      const trimmed = attr.trim();
      if (!trimmed) continue;

      if (trimmed.toLowerCase().startsWith('domain=')) {
        result.domain = trimmed.substring('domain='.length).trim();
      } else if (trimmed.toLowerCase().startsWith('path=')) {
        result.path = trimmed.substring('path='.length).trim();
      } else if (trimmed.toLowerCase().startsWith('expires=')) {
        result.expires = trimmed.substring('expires='.length).trim();
      } else if (trimmed.toLowerCase().startsWith('max-age=')) {
        const parsed = parseInt(trimmed.substring('max-age='.length), 10);
        if (!isNaN(parsed)) result.maxAge = parsed;
      } else if (trimmed.toLowerCase() === 'secure') {
        result.secure = true;
      } else if (trimmed.toLowerCase() === 'httponly') {
        result.httpOnly = true;
      } else if (trimmed.toLowerCase().startsWith('samesite=')) {
        result.sameSite = trimmed.substring('samesite='.length).trim();
      }
    }
  }

  return result;
}


/**
 * Serialize cookie attributes back into a Set-Cookie header string.
 */
export function serializeCookie(attrs: {
  name: string;
  value: string;
  domain?: string;
  path?: string;
  expires?: string;
  maxAge?: number;
  secure?: boolean;
  httpOnly?: boolean;
  sameSite?: string;
}): string {
  let str = `${attrs.name}=${attrs.value}`;

  if (attrs.domain) str += `; Domain=${attrs.domain}`;
  if (attrs.path) str += `; Path=${attrs.path}`;
  if (attrs.expires) str += `; Expires=${attrs.expires}`;
  if (attrs.maxAge !== undefined) str += `; Max-Age=${attrs.maxAge}`;
  if (attrs.secure) str += '; Secure';
  if (attrs.httpOnly) str += '; HttpOnly';
  if (attrs.sameSite) str += `; SameSite=${attrs.sameSite}`;

  return str;
}


/**
 * Adjust cookie domain from backend domain to frontend origin.
 * Only rewrites Domain when necessary - preserves existing correct domains.
 * Preserves HttpOnly, Secure, SameSite, Path, Expilation and Max-Age.
 * Only rewrite Domain when necessary. Do not introduce duplicate or conflicting cookies.
 */
export function adjustCookieDomain(
  cookie: {
    name: string;
    value: string;
    domain?: string;
    path?: string;
    expires?: string;
    maxAge?: number;
    secure?: boolean;
    httpOnly?: boolean;
    sameSite?: string;
  },
  frontendOrigin: string
): {
  name: string;
  value: string;
  domain?: string;
  path?: string;
  expires?: string;
  maxAge?: number;
  secure?: boolean;
  httpOnly?: boolean;
  sameSite?: string;
} {
  const result = { ...cookie };

  const frontendHost = new URL(frontendOrigin).host;

  // A cookie with no Domain attribute is host-only: it is scoped to the exact
  // host that set it (the frontend origin when served through this proxy).
  // Host-only cookies are already correct for the frontend and must be kept
  // host-only. Adding a Domain attribute here would create a SECOND, separate
  // cookie with the same name (one host-only, one domain-scoped), causing the
  // browser to send duplicate cookies and Better Auth to read a stale value.
  // Do not add a Domain attribute to host-only cookies.
  if (result.domain) {
    // If the domain is the frontend host or a parent domain, keep it as-is.
    if (result.domain === frontendHost || result.domain.endsWith(`.${frontendHost}`)) {
      // Already correct for frontend - keep as-is
    } else {
      // Domain points at a different (e.g. backend) host - rewrite to frontend.
      result.domain = frontendHost;
    }
  }
  // else: no domain - keep host-only, do NOT inject frontendHost.

  return result;
}

/**
 * Adjust and serialize a Set-Cookie header value to the frontend origin.
 * Takes a raw Set-Cookie header string, parses it, adjusts the domain,
 * and returns a new serialized Set-Cookie header string ready for the browser.
 */
function adjustAndSerializeSetCookie(
  setCookie: string,
  frontendOrigin: string
): string {
  const parsed = parseSetCookie(setCookie);
  const adjusted = adjustCookieDomain(parsed, frontendOrigin);
  return serializeCookie(adjusted);
}


/**
 * Proxy a single Better Auth request to the backend.
 * Forwards Cookie headers from the browser to the backend.
 * Forwards Set-Cookie response headers from the backend to the browser,
 * adjusting cookie domains to the frontend origin.
 * Preserves:
 * - HTTP method
 * - Query parameters
 * - Cookie headers
 * - Content-Type
 * - Request body (forwarded without corruption)
 *
 * Does not consume the request body more than once.
 *
 * @param request - The incoming browser request
 * @param backendPath - The path to forward to the backend (e.g., 'auth/token')
 * @returns A NextResponse with the backend's response
 */
export async function proxyRequest(
  request: Request,
  backendPath: string
): Promise<NextResponse> {
  // Use the supplied backendPath parameter directly
  const targetPath = backendPath;

  // Construct the full backend URL
  let backendUrl = buildBackendUrl(targetPath);

  // Preserve query parameters from the original request
  const originalUrl = new URL(request.url);
  if (originalUrl.searchParams.size > 0) {
    const searchString = originalUrl.searchParams.toString();
    backendUrl += (backendUrl.includes('?') ? '&' : '?') + searchString;
  }

  // Build headers for the backend request
  const backendHeaders = buildBackendHeaders(request);

  // For non-GET requests, read and forward the body (only once!)
  let body: string | null = null;

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    // Read the request body once - this is the ONE and only read
    body = await request.text();
  }

  // Build the backend request, passing body and method together so it
  // doesn't reject a body-bearing request without a body argument
  const backendRequest = new Request(backendUrl, {
    method: request.method,
    headers: backendHeaders,
    body: body || undefined,
  });

  // If we have a body and it's not a GET request, ensure Content-Type is set
  if (body && request.method !== 'GET' && request.method !== 'HEAD') {
    const contentType = request.headers.get('content-type') || undefined;
    if (contentType) {
      backendRequest.headers.set('Content-Type', contentType);
    }
  }

  // Fetch from the backend — use redirect: "manual" so that Better Auth
  // redirects (e.g. OAuth callback) are passed to the browser instead of
  // being followed automatically, which would replace the response body.
  let backendResponse: Response;
  try {
    backendResponse = await fetch(backendRequest, {
      credentials: 'include',
      redirect: 'manual',
    });
  } catch (err) {
    // If the backend is unreachable, return a 502 error
    return new NextResponse(
      JSON.stringify({ success: false, message: 'Backend unreachable' }),
      { status: 502, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // Read the backend response body as text (needed for NextResponse body)
  const responseBody = await backendResponse.text();
  const ct = backendResponse.headers.get('content-type') || 'application/json';

  // Parse Set-Cookie headers from the backend response
  const setCookieHeaders = backendResponse.headers.getSetCookie();

  // Build the response headers manually
  const responseHeaders = new Headers();

  // Forward each Set-Cookie header after adjusting domain to frontend origin.
  // Deduplicate by cookie name: if the backend emits multiple Set-Cookie headers
  // for the same cookie name, only forward the LAST one (matching browser
  // last-wins semantics). This prevents duplicate cookies with the same name
  // (e.g. __Secure-better-auth.session_token) from reaching the browser.
  const frontendOrigin = getFrontendOrigin();
  const cookiesByName = new Map<string, string>();
  const cookieOrder: string[] = [];
  if (setCookieHeaders && Array.isArray(setCookieHeaders)) {
    for (const setCookie of setCookieHeaders) {
      const parsed = parseSetCookie(setCookie);
      const name = parsed.name;
      const adjustedCookie = adjustAndSerializeSetCookie(setCookie, frontendOrigin);
      if (!cookiesByName.has(name)) {
        cookieOrder.push(name);
      }
      cookiesByName.set(name, adjustedCookie);
    }
    for (const name of cookieOrder) {
      responseHeaders.append('Set-Cookie', cookiesByName.get(name)!);
    }
  }

  // Forward other response headers (exclude Set-Cookie since we handle it above,
  // and exclude content-encoding/content-length that were already transmitted)
  backendResponse.headers.forEach((value: string, key: string) => {
    const lowerKey = key.toLowerCase();
    if (lowerKey !== 'set-cookie' && lowerKey !== 'set-cookie') {
      // Do not forward content-encoding or content-length; let the browser
      // decompress/process the body naturally.
      if (lowerKey === 'content-encoding' || lowerKey === 'content-length') {
        return;
      }
      responseHeaders.set(key, value);
    }
  });

  // Build the NextResponse with body, status, and headers
  const response = new NextResponse(responseBody, {
    status: backendResponse.status,
    headers: responseHeaders,
    statusText: backendResponse.statusText,
  });

  // Ensure Content-Type is set correctly
  responseHeaders.set('Content-Type', ct);

  return response;
}