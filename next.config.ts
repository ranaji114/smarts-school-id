import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  eslint: { ignoreDuringBuilds: true },
  allowedDevOrigins: [
    "tt229y1ok6-3004.agent37.app",
    "*.agent37.app",
    "localhost",
    "127.0.0.1",
  ],
};

initOpenNextCloudflareForDev();

export default nextConfig;
