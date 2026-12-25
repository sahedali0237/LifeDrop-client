import type { NextConfig } from "next";

// Backend base URL. Defaults to the local dev backend so local development
// keeps working without any env var. In production this must be set to the
// deployed backend (e.g. https://api.lifedrop.example.com) so browser-side
// API requests never target localhost.
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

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
  // Allow Next.js Image to load remote images from ImgBB (i.ibb.co), used for
  // profile photo uploads. All other image hosts remain blocked by default.
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.ibb.co',
        pathname: '/**',
      },
    ],
  },
  // Proxy API requests to the backend.
  // The destination comes from NEXT_PUBLIC_API_URL so production requests
  // use the deployed backend instead of hardcoded localhost.
  // Only proxy what the frontend needs. Better Auth and all API routes live
  // in the Express backend, so we proxy /api/auth/:path* and the resource routes.
  async rewrites() {
    return [
      // Note: Better Auth routes are now handled by a custom Route Handler proxy
      // at frontend/src/app/api/auth/route.ts. The rewrite below is kept as a
      // fallback but will not be used since the route handler takes precedence
      // in the Next.js app directory.
      // Proxy dashboard API routes
      {
        source: '/api/dashboard/:path*',
        destination: `${API_URL}/api/dashboard/:path*`,
      },
      // Proxy user API routes
      {
        source: '/api/users/:path*',
        destination: `${API_URL}/api/users/:path*`,
      },
      // Proxy ImageBB avatar upload. The Express handler lives under
      // /api/users/imagebb/upload (userRoutes mounted at /api/users), so the
      // frontend-facing /api/imagebb/:path* is rewritten accordingly. Without
      // this rewrite Next.js intercepts POST /api/imagebb/upload itself and
      // returns 409 "Failed to find Server Action" instead of proxying to
      // the Express backend.
      {
        source: '/api/imagebb/:path*',
        destination: `${API_URL}/api/users/imagebb/:path*`,
      },
      // Proxy funding API routes
      {
        source: '/api/funding/:path*',
        destination: `${API_URL}/api/funding/:path*`,
      },
      // Proxy donation requests API routes
      {
        source: '/api/requests/:path*',
        destination: `${API_URL}/api/requests/:path*`,
      },
      // Proxy Stripe donation API routes (checkout, webhook is backend-only)
      {
        source: '/api/stripe/:path*',
        destination: `${API_URL}/api/stripe/:path*`,
      },
      // Proxy AI chat routes
      {
        source: '/api/ai/:path*',
        destination: `${API_URL}/api/ai/:path*`,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/funding',
        destination: '/donate',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
