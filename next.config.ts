import type { NextConfig } from 'next'

// Basic protections for every page of the published site.
const securityHeaders = [
  // The site can't be shown inside another site (stops "clickjacking" tricks).
  { key: 'X-Frame-Options', value: 'DENY' },
  // The browser doesn't guess file types.
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Links to other sites don't carry the full address of the page.
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // The app doesn't use camera, microphone or location.
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
  images: {
    remotePatterns: [
      {
        // Family photos on Supabase Storage (private bucket, signed links).
        protocol: 'https',
        hostname: '**.supabase.co',
      },
      {
        protocol: 'https',
        hostname: '**.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: '**.r2.cloudflarestorage.com',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
    ],
  },
}

export default nextConfig
