import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Allow deployment even if ESLint has errors
  eslint: {
    ignoreDuringBuilds: true,
  },

  // Allow deployment even if TypeScript has type errors
  typescript: {
    ignoreBuildErrors: true,
  },

  // Recommended for smoother builds on Vercel
  reactStrictMode: true,
  swcMinify: true,

  // Optional but safe
  poweredByHeader: false,
}

export default nextConfig
