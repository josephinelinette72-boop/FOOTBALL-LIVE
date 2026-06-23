import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(process.cwd()),
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "sports.bzzoiro.com",
        pathname: "/img/**",
      },
    ],
  },
};

export default nextConfig;
