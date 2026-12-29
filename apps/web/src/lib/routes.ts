/** Canonical route path constants shared across links, navbars, and SEO helpers. */

export const ROUTES = {
  home: "/",
  dashboard: "/dashboard",
  discover: "/discover",
  exchanges: "/exchanges",
  missions: "/missions",
  messages: "/messages",
  community: "/community",
  feed: "/feed",
  opportunities: "/opportunities",
  bounties: "/bounties",
  wallet: "/wallet",
  profile: "/profile",
  settings: "/settings",
  workspaces: "/workspaces",
  admin: "/admin",
  auth: "/auth",
  onboarding: "/onboarding",
  manifesto: "/manifesto",
  offline: "/offline",
} as const;

export type AppRoutePath = (typeof ROUTES)[keyof typeof ROUTES];
