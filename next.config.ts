import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Subdomain routing is now handled in middleware.ts for better control
  // and to avoid conflicts with NextAuth
};

export default nextConfig;
