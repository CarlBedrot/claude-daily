import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages and API routes read data/ with fs at request time, so every
  // JSON file has to ship with the server bundle.
  outputFileTracingIncludes: {
    "/*": ["./data/**/*.json"],
  },
};

export default nextConfig;
