import fs from "node:fs";
import path from "node:path";

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"];
let count = 0;
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name === "route.ts") {
      count++;
      const txt = fs.readFileSync(p, "utf8");
      if (!METHODS.some((m) => txt.includes(`function ${m}`) || txt.includes(`const ${m}`))) {
        console.error(`No HTTP verb handler exported in ${p}`);
        process.exit(1);
      }
    }
  }
}
walk("apps/web/src/app/api");
console.log(`PASS: All ${count} API route handlers export explicit HTTP methods.`);
