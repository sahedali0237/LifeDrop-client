import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Proxy API requests to the backend (port 5000) during development
  // Only proxy what the frontend needs - auth and dashboard routes.
  // Better Auth is in the Express backend, so we proxy /api/auth/:path*.
  // Dashboard routes (users, funding) are also in the Express backend.
  async rewrites() {
    return [
      // Proxy Better Auth routes (session cookie -> JWT exchange)
      {
        source: '/api/auth/:path*',
        destination: 'http://localhost:5000/api/auth/:path*',
      },
      // Proxy dashboard API routes
      {
        source: '/api/dashboard/:path*',
        destination: 'http://localhost:5000/api/dashboard/:path*',
      },
      // Proxy user API routes
      {
        source: '/api/users/:path*',
        destination: 'http://localhost:5000/api/users/:path*',
      },
      // Proxy funding API routes
      {
        source: '/api/funding/:path*',
        destination: 'http://localhost:5000/api/funding/:path*',
      },
      // Proxy donation requests API routes
      {
        source: '/api/requests/:path*',
        destination: 'http://localhost:5000/api/requests/:path*',
      },
      // Proxy Stripe donation API routes (checkout, webhook is backend-only)
      {
        source: '/api/stripe/:path*',
        destination: 'http://localhost:5000/api/stripe/:path*',
      },
    ];
  },
  // Also support redirects for auth routes
  async redirects() {
    return [
      {
        source: '/api/auth/sign-in',
        destination: 'http://localhost:5000/api/auth/sign-in',
        permanent: false,
      },
      {
        source: '/api/auth/sign-up',
        destination: 'http://localhost:5000/api/auth/sign-up',
        permanent: false,
      },
      {
        source: '/funding',
        destination: '/donate',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
