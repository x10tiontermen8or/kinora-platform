import fs from "node:fs";
import path from "node:path";

const hits = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(ts|tsx|mjs)$/.test(e.name)) {
      const txt = fs.readFileSync(p, "utf8");
      if (/\beval\s*\(|\bnew\s+Function\s*\(|document\.write\s*\(/.test(txt)) {
        hits.push(p);
      }
    }
  }
}
walk("apps/web/src");
if (hits.length) {
  console.error("Unsafe dynamic execution detected:", hits);
  process.exit(1);
}
console.log("PASS: Zero eval / new Function / document.write sinks found.");
