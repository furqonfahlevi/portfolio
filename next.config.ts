import type { NextConfig } from 'next';

const dev = process.env.NODE_ENV === 'development';

// shortcut: 'unsafe-inline' for scripts, because Next.js writes small scripts into its pages. Use nonces when the site takes input from visitors
const policy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''} https://va.vercel-scripts.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  `connect-src 'self'${dev ? ' ws:' : ''} https://va.vercel-scripts.com https://vitals.vercel-insights.com`,
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'"
].join('; ');

const config: NextConfig = {
  poweredByHeader: false,
  experimental: { reactDebugChannel: false }, // for npm run dev: with it on, the page stays black until the live-reload connection works
  devIndicators: { position: 'bottom-right' }, // the menu lives in the bottom left corner
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'Content-Security-Policy', value: policy },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }
      ]
    },
    {
      // their names have no version in them, so a new file can take a day to reach someone who was here before
      source: '/:folder(stone|works|vid|audio|stills)/:file+',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }]
    }
  ]
};

export default config;
