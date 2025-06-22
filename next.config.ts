import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      // Use `afterFiles` so Next.js built-in routes (e.g. `/_next/*`, `/static/*`, `/favicon.ico`, etc.)
      // are checked **before** we perform the custom sub-domain rewrites. This prevents our catch-all
      // pattern from hijacking asset / API requests and breaking styling or script loading.
      afterFiles: [
        // Match requests to a wildcard sub-domain (excluding "www") and forward them to the
        // `[subdomain]` dynamic route under `/sites`.
        //   foo.getelevyn.com            -> /sites/foo
        //   foo.getelevyn.com/about      -> /sites/foo/about
        {
          // Exclude internal Next.js asset & API paths by using a negative look-ahead on `_next` and `api`.
          source: '/((?!_next|api).*)',
          has: [
            {
              type: 'host',
              value: '(?<subdomain>(?!www)[^.]+)\\.getelevyn\\.com',
            },
          ],
          destination: '/sites/:subdomain/$1',
        },
        // Special case for the index path. Without this, visits to `foo.getelevyn.com` (no trailing slash)
        // would be rewritten to `/sites/foo/` instead of `/sites/foo`.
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
