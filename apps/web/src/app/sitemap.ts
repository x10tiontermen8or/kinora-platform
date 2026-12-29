import type { MetadataRoute } from "next";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kinora.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes = [
    "",
    "/discover",
    "/missions",
    "/exchanges",
    "/community",
    "/feed",
    "/opportunities",
    "/bounties",
    "/workspaces",
    "/manifesto",
    "/u/meera",
    "/u/kabir",
    "/u/ananya",
  ];
  return routes.map((path) => ({
    url: `${BASE}${path}`,
    lastModified: now,
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : path === "/discover" || path === "/opportunities" ? 0.9 : 0.7,
  }));
}
