// This file is kept for compatibility but does not create a second
// Better Auth server instance. The one true Better Auth server is
// initialized in backend/src/config/auth.ts. The frontend uses
// createAuthClient() (via ./auth-client) which proxies to the backend
// through the /api/auth/* route handlers (app/api/auth/route.ts).

// No server-side Better Auth instance is created here to avoid
// duplicating the backend auth configuration.
export {};