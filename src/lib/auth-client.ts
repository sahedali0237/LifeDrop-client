import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

// The auth client baseURL points to the frontend origin.
// All Better Auth API calls (sign in, sign out, token, etc.) will be
// routed through the custom Route Handler proxy at /api/auth/...,
// which forwards them to the backend while preserving session cookies.
// NEXT_PUBLIC_APP_URL is the publicly exposed frontend URL (e.g. Vercel domain).
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  plugins: [jwtClient()],
  fetchOptions: {
    credentials: "include",
  },
});

export type AuthClient = typeof authClient;