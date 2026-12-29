// Zero-dependency live HTTP, SEO, Security Header, and API contract E2E smoke test.
const BASE = process.env.BASE_URL || "http://localhost:3000";

const ROUTES = [
  "/",
  "/dashboard",
  "/discover",
  "/exchanges",
  "/exchanges/ex-2/room",
  "/missions",
  "/messages",
  "/community",
  "/feed",
  "/opportunities",
  "/wallet",
  "/profile",
  "/settings",
  "/offline",
  "/u/glitzgauravxo_58d16c",
];

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failed++;
};

for (const route of ROUTES) {
  const res = await fetch(`${BASE}${route}`);
  const html = await res.text();
  check(`GET ${route}`, res.status === 200 && !html.includes("__next_error__"), `status=${res.status}`);
  if (route === "/") {
    check("Header X-Frame-Options", res.headers.get("x-frame-options") === "DENY");
    check("Header X-Content-Type-Options", res.headers.get("x-content-type-options") === "nosniff");
    check("Header CSP-Report-Only present", Boolean(res.headers.get("content-security-policy-report-only")));
  }
}

for (const seo of ["/sitemap.xml", "/robots.txt", "/u/meera/opengraph-image", "/opportunities/opengraph-image", "/missions/opengraph-image", "/feed/opengraph-image"]) {
  const res = await fetch(`${BASE}${seo}`);
  check(`SEO ${seo}`, res.status === 200, `status=${res.status} type=${res.headers.get("content-type")}`);
}

const copilotRes = await fetch(`${BASE}/api/v1/copilot`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ mode: "roadmap", topic: "ESP32 telemetry", partnerSkill: "Next.js" }),
});
const copilotJson = await copilotRes.json();
check("POST /api/v1/copilot", copilotRes.status === 200 && Array.isArray(copilotJson.items) && copilotJson.items.length >= 3, copilotJson.mode);

const orderRes = await fetch(`${BASE}/api/v1/payments/order`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ projectId: "smoke-1", amountInr: 10000, title: "Smoke milestone" }),
});
const orderJson = await orderRes.json();
check("POST /api/v1/payments/order", orderRes.status === 200 && orderJson.breakdown?.platformFeeInr === 500, `fee=${orderJson.breakdown?.platformFeeInr}`);

const invRes = await fetch(`${BASE}/api/v1/payments/invoice?invoice=SMOKE-1&amount=10000`);
const invHtml = await invRes.text();
check("GET /api/v1/payments/invoice", invRes.status === 200 && invHtml.includes("SMOKE-1"));

if (failed > 0) {
  console.error(`\n${failed} smoke check(s) failed.`);
  process.exit(1);
}
console.log("\nALL E2E SMOKE CHECKS PASSED.");
