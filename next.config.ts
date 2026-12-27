import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    // Defer the first render until PostgreSQL is available at runtime.
    return [{ source: "/", destination: "/home-isr/index" }];
  },
  async redirects() {
    return [{ source: "/:path*", has: [{ type: "host", value: "www.kinomon.cc" }],
      destination: "https://kinomon.cc/:path*", permanent: true }];
  },
  cacheMaxMemorySize: 4 * 1024 * 1024,
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "images.metahub.space" },
      { protocol: "https", hostname: "image.tmdb.org" },
      { protocol: "https", hostname: "images.unsplash.com" }
    ]
  }
};

export default nextConfig;
