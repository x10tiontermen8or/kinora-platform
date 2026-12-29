import fs from "node:fs";
import path from "node:path";

const envExample = fs.readFileSync("apps/web/.env.example", "utf8");
const documented = new Set(
  envExample.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#") && l.includes("=")).map((l) => l.split("=")[0].trim()),
);

const found = new Set();
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else if (/\.(ts|tsx|mjs)$/.test(entry.name)) {
      const txt = fs.readFileSync(p, "utf8");
      for (const m of txt.matchAll(/process\.env\.([A-Z0-9_]+)/g)) {
        if (!["NODE_ENV", "NEXT_RUNTIME"].includes(m[1])) found.add(m[1]);
      }
    }
  }
}
walk("apps/web/src");

const missing = [...found].filter((k) => !documented.has(k)).sort();
if (missing.length > 0) {
  console.error("Undocumented env keys:", missing.join(", "));
  process.exit(1);
}
console.log(`PASS: All ${found.size} referenced env keys are documented in apps/web/.env.example.`);
