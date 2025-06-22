import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [
        // Handle subdomain routing (exclude www)
        {
          source: '/:path*',
          has: [
            {
              type: 'host',
              value: '(?<subdomain>(?!www)[^.]+)\\.getelevyn\\.com',
            },
          ],
          destination: '/sites/:subdomain/:path*',
        },
        {
          source: '/',
          has: [
            {
              type: 'host',
              value: '(?<subdomain>(?!www)[^.]+)\\.getelevyn\\.com',
            },
          ],
          destination: '/sites/:subdomain',
        },
      ],
    };
  },
};

export default nextConfig;
