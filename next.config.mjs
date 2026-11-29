// One id per deployment, baked into both the browser bundle and the server.
// Installed iPhone apps compare them to detect that a newer version is live.
// Next.js loads this config separately in each build worker (server and client), so the
// Date.now() fallback used on hosts like Hostinger must be computed once and shared via
// process.env. Otherwise the two bundles get different ids and the update checker reloads
// forever, which gets visitors blocked by the host firewall (403 Forbidden).
if (!process.env.NEXT_PUBLIC_BUILD_ID) {
  process.env.NEXT_PUBLIC_BUILD_ID =
    process.env.VERCEL_DEPLOYMENT_ID || process.env.VERCEL_GIT_COMMIT_SHA || String(Date.now())
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_BUILD_ID: process.env.NEXT_PUBLIC_BUILD_ID,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ['mysql2', 'bcryptjs', 'web-push'],
  experimental: {
    serverActions: {
      bodySizeLimit: '5mb',
    },
  },
  outputFileTracingIncludes: {
    '/**': ['./database/schema.sql'],
  },
  async headers() {
    return [
      {
        // Always fetch the latest service worker so updates reach installed apps.
        source: '/sw.js',
        headers: [{ key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' }],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
}

export default nextConfig
