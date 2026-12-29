import fs from "node:fs";

const REQUIRED = [
  "dashboard", "discover", "exchanges", "missions", "messages", "community",
  "feed", "opportunities", "bounties", "wallet", "profile", "settings", "workspaces", "admin",
];
const missing = [];
for (const slug of REQUIRED) {
  for (const file of ["layout.tsx", "loading.tsx", "error.tsx"]) {
    const p = `apps/web/src/app/${slug}/${file}`;
    if (!fs.existsSync(p)) missing.push(p);
  }
}
if (missing.length) {
  console.error("Missing route boundary files:", missing);
  process.exit(1);
}
console.log(`PASS: All ${REQUIRED.length} core routes define layout.tsx, loading.tsx, and error.tsx.`);
