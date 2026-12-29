import fs from "node:fs";
import path from "node:path";

const hits = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(e.name)) {
      const txt = fs.readFileSync(p, "utf8");
      if (/\bconsole\.log\s*\(/.test(txt)) hits.push(p);
    }
  }
}
walk("apps/web/src");
if (hits.length) {
  console.error("Stray console.log found:", hits);
  process.exit(1);
}
console.log("PASS: Zero stray console.log statements in apps/web/src.");
