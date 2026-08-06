import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: process.env.NEXT_BASE_PATH || "/p/country-hop",
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
