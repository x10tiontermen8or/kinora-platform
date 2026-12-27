import type { MetadataRoute } from "next";
import { BRAND } from "@kinora/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/wallet", "/messages", "/onboarding"] }],
    sitemap: `https://${BRAND.domain}/sitemap.xml`,
  };
}
