import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // PhoneMockup renders at quality={100}; keep 75 (default) plus 100 allowed.
    qualities: [75, 100],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
