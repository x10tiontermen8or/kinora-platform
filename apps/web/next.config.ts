import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Silence local-network dev origin warnings in Next.js 15 without weakening production CORS.
  allowedDevOrigins: ["localhost", "127.0.0.1", "192.168.*.*", "10.*.*.*"],
  transpilePackages: [
    "@kinora/config",
    "@kinora/types",
    "@kinora/validation",
    "@kinora/matching",
  ],
};

export default nextConfig;
