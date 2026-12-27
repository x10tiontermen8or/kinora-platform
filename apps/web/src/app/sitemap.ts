import type { MetadataRoute } from "next";
import { BRAND } from "@kinora/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = `https://${BRAND.domain}`;
  const routes = ["/", "/dashboard", "/discover", "/exchanges", "/missions", "/opportunities", "/auth"];
  return routes.map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "/" ? 1 : 0.7,
  }));
}
