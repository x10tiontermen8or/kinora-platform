import type { MetadataRoute } from "next";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kinora.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/discover", "/missions", "/community", "/feed", "/opportunities", "/u/"],
        disallow: ["/admin", "/api/", "/settings", "/wallet", "/messages"],
      },
    ],
    sitemap: `${BASE}/sitemap.xml`,
  };
}
