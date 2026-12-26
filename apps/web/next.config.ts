import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@kinora/config",
    "@kinora/types",
    "@kinora/validation",
    "@kinora/matching",
  ],
};

export default nextConfig;
