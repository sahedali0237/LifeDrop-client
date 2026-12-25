import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

// The auth client baseURL points to the frontend origin.
// All Better Auth API calls (sign in, sign out, token, etc.) will be
// routed through the custom Route Handler proxy at /api/auth/...,
// which forwards them to the backend while preserving session cookies.
// In the browser, baseURL uses window.location.origin so that it always
// reflects the current deployment origin (including preview URLs),
// rather than being locked to an env variable pointing to production.
// NEXT_PUBLIC_APP_URL is the publicly exposed frontend URL (e.g. Vercel domain).
// Falls back to localhost for development when no browser context is available.
const isBrowser = typeof window !== 'undefined';
const browserOrigin = isBrowser ? window.location.origin : undefined;

export const authClient = createAuthClient({
  baseURL: browserOrigin || (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  plugins: [jwtClient()],
  fetchOptions: {
    credentials: "include",
  },
});

export type AuthClient = typeof authClient;