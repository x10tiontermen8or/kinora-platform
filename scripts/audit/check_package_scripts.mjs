import fs from "node:fs";

const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
const required = ["dev", "build", "typecheck"];
const missing = required.filter((k) => !pkg.scripts?.[k]);
if (missing.length) {
  console.error("Missing root scripts:", missing);
  process.exit(1);
}
console.log("PASS: Root package.json defines required dev, build, and typecheck scripts.");
