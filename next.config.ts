import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [
        // Handle subdomain routing
        {
          source: '/:path*',
          has: [
            {
              type: 'host',
              value: '(?<subdomain>.*)\\.ave-main\\.vercel\\.app',
            },
          ],
          destination: '/sites/:subdomain/:path*',
        },
        {
          source: '/',
          has: [
            {
              type: 'host',
              value: '(?<subdomain>.*)\\.ave-main\\.vercel\\.app',
            },
          ],
          destination: '/sites/:subdomain',
        },
      ],
    };
  },
};

export default nextConfig;
