// Verifies every key in the English i18n dictionary exists across hi, ta, te, mr, and bn.
import fs from "node:fs";
import path from "node:path";

const file = path.resolve("apps/web/src/components/I18nProvider.tsx");
const src = fs.readFileSync(file, "utf8");

const locales = ["en", "hi", "ta", "te", "mr", "bn"];
const blocks = {};
for (const loc of locales) {
  const start = src.indexOf(`  ${loc}: {`);
  if (start === -1) {
    console.error(`Missing locale block: ${loc}`);
    process.exit(1);
  }
  const end = src.indexOf("\n  },", start);
  const body = src.slice(start, end);
  blocks[loc] = new Set([...body.matchAll(/^\s*"([^"]+)":/gm)].map((m) => m[1]));
}

let missingTotal = 0;
for (const loc of locales.slice(1)) {
  const missing = [...blocks.en].filter((k) => !blocks[loc].has(k));
  if (missing.length > 0) {
    console.log(`WARN ${loc} missing ${missing.length} keys: ${missing.slice(0, 8).join(", ")}`);
    missingTotal += missing.length;
  } else {
    console.log(`PASS ${loc} (${blocks[loc].size}/${blocks.en.size} keys)`);
  }
}

console.log(`en baseline: ${blocks.en.size} keys; total gaps: ${missingTotal}`);
if (missingTotal > 0 && process.argv.includes("--strict")) process.exit(1);
