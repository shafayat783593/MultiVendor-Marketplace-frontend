import type { NextConfig } from 'next';

// When NEXT_PUBLIC_API_URL is empty the browser calls /api/* on this site and Next
// forwards it to the backend, so auth cookies stay first-party (Vercel + Render).
const backend = process.env.API_PROXY_TARGET ?? 'http://localhost:4000';

const config: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${backend}/api/:path*` }];
  },
};

export default config;
