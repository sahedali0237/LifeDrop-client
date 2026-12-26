import type { NextConfig } from "next";


const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const nextConfig: NextConfig = {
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

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.ibb.co',
        pathname: '/**',
      },
    ],
  },

  async rewrites() {
    return [

      // Better Auth
      {
        source: '/api/auth',
        destination: `${API_URL}/api/auth`,
      },
      {
        source: '/api/auth/:path*',
        destination: `${API_URL}/api/auth/:path*`,
      },

      // Dashboard
      {
        source: '/api/dashboard/:path*',
        destination: `${API_URL}/api/dashboard/:path*`,
      },
      {
        source: '/api/users/:path*',
        destination: `${API_URL}/api/users/:path*`,
      },
      {
        source: '/api/imagebb/:path*',
        destination: `${API_URL}/api/users/imagebb/:path*`,
      },
      {
        source: '/api/funding/:path*',
        destination: `${API_URL}/api/funding/:path*`,
      },
      {
        source: '/api/requests/:path*',
        destination: `${API_URL}/api/requests/:path*`,
      },
      {
        source: '/api/stripe/:path*',
        destination: `${API_URL}/api/stripe/:path*`,
      },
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
