import fs from "node:fs";
import path from "node:path";

const broken = [];
function checkFile(filePath) {
  const txt = fs.readFileSync(filePath, "utf8");
  const dir = path.dirname(filePath);
  for (const m of txt.matchAll(/\]\(([^)#]+)(?:#[^)]*)?\)/g)) {
    const target = m[1].trim();
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const resolved = path.resolve(dir, target);
    if (!fs.existsSync(resolved)) broken.push(`${filePath} -> ${target}`);
  }
}
function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith(".md")) checkFile(p);
  }
}
checkFile("README.md");
walk("docs");
if (broken.length) {
  console.error("Broken markdown links:", broken);
  process.exit(1);
}
console.log("PASS: All relative documentation links resolve.");
