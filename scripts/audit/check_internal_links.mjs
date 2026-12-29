import fs from "node:fs";
import path from "node:path";

const validRoutes = new Set(["/"]);
function collectRoutes(dir, prefix = "") {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory() && !e.name.startsWith("_")) {
      if (e.name.startsWith("[")) continue;
      collectRoutes(path.join(dir, e.name), `${prefix}/${e.name}`);
    } else if (e.name === "page.tsx") {
      validRoutes.add(prefix || "/");
    }
  }
}
collectRoutes("apps/web/src/app");

const bad = [];
function scan(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) scan(p);
    else if (/\.tsx$/.test(e.name)) {
      const txt = fs.readFileSync(p, "utf8");
      for (const m of txt.matchAll(/href="(\/[a-z0-9\/-]*)"/g)) {
        const clean = m[1].split("?")[0].split("#")[0];
        if (!clean || clean.startsWith("/api/") || clean.startsWith("/u/")) continue;
        if (!validRoutes.has(clean)) bad.push(`${p} -> ${clean}`);
      }
    }
  }
}
scan("apps/web/src");
if (bad.length) {
  console.error("Broken internal links:", bad);
  process.exit(1);
}
console.log(`PASS: All static internal links match ${validRoutes.size} known routes.`);
