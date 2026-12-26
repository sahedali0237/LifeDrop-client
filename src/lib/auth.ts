
// This file is kept for type/import compatibility but does not create
// a second Better Auth server instance. The one true Better Auth server
// is initialized in backend/src/config/auth.ts. The frontend uses
// createAuthClient() (via ./auth-client) which proxies to the backend
// through the /api/auth/* route handlers.

// The following export preserves any import paths that may reference this module
// without creating a duplicate Better Auth server instance.
export {};
