import fs from "node:fs";
import path from "node:path";

const missing = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.tsx$/.test(e.name)) {
      const txt = fs.readFileSync(p, "utf8");
      for (const m of txt.matchAll(/<(img|Image)\b[^>]*>/g)) {
        if (!/\balt=/.test(m[0])) missing.push(p);
      }
    }
  }
}
walk("apps/web/src");
if (missing.length) {
  console.error("Missing alt attributes in:", missing);
  process.exit(1);
}
console.log("PASS: All <img> and <Image> elements specify alt attributes.");
