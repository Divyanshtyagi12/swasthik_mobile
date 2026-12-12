import path from "node:path";

import type { NextConfig } from "next";

// This API lives in backend/ beside the Expo app, which has its own
// package-lock.json. Pin the root here so Next.js doesn't pick the app's.
const backendRoot = path.resolve(__dirname);

const nextConfig: NextConfig = {
  reactCompiler: true,
  turbopack: {
    root: backendRoot,
  },
  outputFileTracingRoot: backendRoot,
};

export default nextConfig;
