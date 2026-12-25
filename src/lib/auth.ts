/**
 * Better Auth is handled exclusively by the backend instance.
 * Auth routes are proxied through Next.js rewrites (see next.config.ts),
 * whose destination is resolved from NEXT_PUBLIC_API_URL (defaulting to the
 * local dev backend). No local database is used, since authentication is
 * handled server-side via the backend.
 *
 * This file was revised to avoid the "User not found" 401 error that occurred
 * when the frontend Better Auth instance was connected to a different database
 * ("LifeDrop-database") than the backend instance (MongoDB Atlas).
 */
import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins/jwt";

// Minimal Better Auth instance for next-js route handler.
// The actual authentication flow goes through the backend (Express + Better Auth),
// with all /api/auth/:path* requests proxied from the frontend to the backend.
// baseURL and trustedOrigins are read from the publicly available env var.
export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
    github: {
      clientId: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
    },
  },
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
  trustedOrigins: [process.env.NEXT_PUBLIC_BETTER_AUTH_URL!].filter(Boolean),
  secret: process.env.BETTER_AUTH_SECRET!,
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "donor",
        input: false,
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "active",
        input: false,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
  },
  // Note: No database adapter is configured. All authentication
  // flows through the backend, which is connected to MongoDB Atlas.
  // The next-js handler uses this minimal instance for type compatibility
  // only; real auth requests are proxied to the backend.
  plugins: [],
});