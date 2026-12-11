import type { NextConfig } from "next";

const lanDevHost = process.env.EDDAT_MAHZAM_LAN_HOST;

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  devIndicators: false,
  allowedDevOrigins: lanDevHost ? ["127.0.0.1", lanDevHost] : undefined,
  partialPrefetching: true,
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
