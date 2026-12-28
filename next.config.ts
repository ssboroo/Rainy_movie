import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/:path*", has: [{ type: "host", value: "www.kinomon.cc" }],
      destination: "https://kinomon.cc/:path*", permanent: true },
      { source: "/", has: [{ type: "cookie", key: "kinomon_lang", value: "(?<lang>mn|en|ru|zh|ko)" }],
        destination: "/:lang", permanent: false },
      { source: "/", destination: "/en", permanent: false },
      { source: "/home-isr/index", destination: "/en", permanent: true },
      { source: "/:section(kino|kinonuud|series|tv-show|iluu-uzsen|medeelel|search|login|my-list|movie|watch)/:path*",
        destination: "/en/:section/:path*", permanent: true }
    ];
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
