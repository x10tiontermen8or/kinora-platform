import fs from "node:fs";
import path from "node:path";

const migDir = "supabase/migrations";
const created = new Set();
const rlsEnabled = new Set();

for (const file of fs.readdirSync(migDir).filter((f) => f.endsWith(".sql")).sort()) {
  const txt = fs.readFileSync(path.join(migDir, file), "utf8");
  for (const m of txt.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?([a-z0-9_]+)/gi)) {
    created.add(m[1].toLowerCase());
  }
  for (const m of txt.matchAll(/alter\s+table\s+(?:public\.)?([a-z0-9_]+)\s+enable\s+row\s+level\s+security/gi)) {
    rlsEnabled.add(m[1].toLowerCase());
  }
}

const missing = [...created].filter((t) => !rlsEnabled.has(t));
if (missing.length) {
  console.error("Tables missing ENABLE ROW LEVEL SECURITY:", missing);
  process.exit(1);
}
console.log(`PASS: All ${created.size} migration tables enable Row Level Security.`);
