import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Keep Prisma as an external package (not bundled into .next). This
  // prevents the standalone output from creating a wrapper that can't
  // resolve @prisma/client/runtime/library.js at runtime.
  serverExternalPackages: ["@prisma/client", ".prisma/client"],
  reactStrictMode: false,
};

export default nextConfig;
