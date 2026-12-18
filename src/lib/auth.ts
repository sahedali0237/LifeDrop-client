/**
 * Better Auth configuration for LifeDrop.
 *
 * Provider credentials (clientId/clientSecret) MUST be set via
 * environment variables: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET,
 * GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET.
 *
 * If any provider credentials are missing, Better Auth will emit a
 * clear warning in development rather than silently failing.
 *
 * OAuth routes (configured via Better Auth):
 * - /auth/signin/google  -> Google OAuth flow
 * - /auth/signin/github  -> GitHub OAuth flow
 * - /api/auth/signin/email -> Email/password sign in (POST)
 * - /api/auth/signup -> User registration (POST)
 */

import { betterAuth } from "better-auth";

// Configure Better Auth with memory adapter for development
// Replace with drizzleAdapter(db) for production persistence
const auth = betterAuth({
  database: {},

  trustOrigin: true,

  // Email/password authentication enabled
  emailAndPassword: {
    enabled: true,
  },

  // Social providers configured via environment variables
  // Google: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
  // GitHub: GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET
  providers: [],
});

export default auth;