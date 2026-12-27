import { locales } from "@/i18n/routing";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/auth/", "/login", "/search", ...locales.flatMap(lang => ["/" + lang + "/login", "/" + lang + "/my-list", "/" + lang + "/search"])] },
    sitemap: "https://kinomon.cc/sitemap.xml"
  };
}
