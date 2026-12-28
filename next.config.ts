import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Ships only as ES modules, which Jest cannot load unless it is transpiled.
  transpilePackages: ["@garmin/fitsdk"],
  // Never bundle private activities or keys with a deployment.
  outputFileTracingExcludes: { "/*": [".data/**/*", ".env*"] },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
