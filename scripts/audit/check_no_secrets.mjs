import fs from "node:fs";
import path from "node:path";

const PATTERNS = [
  /sk_live_[0-9a-zA-Z]{16,}/,
  /rzp_live_[0-9a-zA-Z]{12,}/,
  /ghp_[0-9a-zA-Z]{24,}/,
  /AIza[0-9A-Za-z\-_]{30,}/,
  /re_[0-9a-zA-Z_]{24,}/,
];

const hits = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", ".next", ".git"].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(ts|tsx|js|mjs|json|md|sql|yml)$/.test(e.name)) {
      const txt = fs.readFileSync(p, "utf8");
      for (const re of PATTERNS) {
        if (re.test(txt)) hits.push(`${p} matched ${re}`);
      }
    }
  }
}
walk("apps/web/src");
walk("packages");
if (hits.length) {
  console.error("Secret patterns found:", hits);
  process.exit(1);
}
console.log("PASS: Zero hardcoded secret patterns detected.");
