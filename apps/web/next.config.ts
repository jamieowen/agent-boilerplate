import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ADK and its AG-UI bridge are server-only Node packages: keep them out of the bundle.
  serverExternalPackages: ["@google/adk", "@ag-ui/adk-js"],
  // Workspace packages ship TypeScript source.
  transpilePackages: ["@repo/ui", "@repo/schemas"],
};

export default nextConfig;
