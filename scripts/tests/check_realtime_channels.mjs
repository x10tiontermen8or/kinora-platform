// Scans apps/web/src for Supabase Realtime hooks that reuse static channel topics across multiple instances.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve("apps/web/src");
const hits = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(ts|tsx)$/.test(entry.name)) {
      const src = fs.readFileSync(full, "utf8");
      if (full.includes(`${path.sep}lib${path.sep}`) && src.includes(".channel(") && !src.includes("useId")) {
        hits.push(path.relative(process.cwd(), full));
      }
    }
  }
}

walk(root);
if (hits.length > 0) {
  console.error("FAIL: Reusable hook in lib/ creates Supabase channel without useId() isolation:", hits.join(", "));
  process.exit(1);
}
console.log("PASS: All shared Supabase Realtime hooks isolate channel topics safely.");
