import fs from "node:fs";
import path from "node:path";

const pages = [];
const apis = [];
function walk(dir, prefix = "") {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) walk(path.join(dir, e.name), `${prefix}/${e.name}`);
    else if (e.name === "page.tsx") pages.push(prefix || "/");
    else if (e.name === "route.ts") apis.push(prefix);
  }
}
walk("apps/web/src/app");
console.log(`Pages (${pages.length}):`, pages.sort().join(", "));
console.log(`APIs (${apis.length}):`, apis.sort().join(", "));
