import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: "/p/country-hop",
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
