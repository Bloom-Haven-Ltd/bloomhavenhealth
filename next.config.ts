import type { NextConfig } from "next";

const CANONICAL_HOST = "bloomhavenhealth.com";
const WWW_HOST = `www.${CANONICAL_HOST}`;

const nextConfig: NextConfig = {
  images: {
    // PhoneMockup renders at quality={100}; keep 75 (default) plus 100 allowed.
    qualities: [75, 100],
    // Serve modern formats to browsers that accept them.
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async redirects() {
    return [
      // One canonical host: send www to the apex domain with a single 308.
      {
        source: "/:path*",
        has: [{ type: "host", value: WWW_HOST }],
        destination: `https://${CANONICAL_HOST}/:path*`,
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return {
      // IndexNow key verification file: /{key}.txt is served by a route
      // handler that checks the value against INDEXNOW_KEY. No key is
      // committed to the repository.
      beforeFiles: [
        {
          source: "/:key([A-Za-z0-9-]{8,128}).txt",
          destination: "/api/indexnow/key?key=:key",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    return [
      {
        source: "/sitemap.xml",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, s-maxage=86400" }],
      },
      {
        source: "/robots.txt",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, s-maxage=86400" }],
      },
    ];
  },
};

export default nextConfig;
