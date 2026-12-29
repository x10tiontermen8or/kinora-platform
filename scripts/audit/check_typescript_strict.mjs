import fs from "node:fs";

const files = [
  "apps/web/tsconfig.json",
  "apps/mobile/tsconfig.json",
];
for (const f of files) {
  const json = JSON.parse(fs.readFileSync(f, "utf8"));
  if (json.compilerOptions?.strict !== true) {
    console.error(`strict: true missing in ${f}`);
    process.exit(1);
  }
}
console.log("PASS: All app TypeScript configs enforce strict mode.");
