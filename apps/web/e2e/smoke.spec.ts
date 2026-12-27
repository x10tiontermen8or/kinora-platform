/**
 * Playwright E2E smoke test spec.
 * Run with: npx playwright test apps/web/e2e/smoke.spec.ts
 */
export const SMOKE_ROUTES = [
  { path: "/", expectText: "Skills connect." },
  { path: "/dashboard", expectText: "Command Center" },
  { path: "/discover", expectText: "SmartMatch Discovery" },
  { path: "/exchanges", expectText: "Exchange Hub" },
  { path: "/missions", expectText: "Missions Workspace" },
  { path: "/messages", expectText: "Keep every swap" },
  { path: "/opportunities", expectText: "Opportunities Board" },
  { path: "/wallet", expectText: "Immutable transaction ledger" },
  { path: "/u/gaurav", expectText: "Gaurav Sharma" },
  { path: "/auth", expectText: "Create your account" },
] as const;
