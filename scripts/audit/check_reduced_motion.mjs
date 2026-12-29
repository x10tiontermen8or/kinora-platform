import fs from "node:fs";

const files = ["apps/web/src/styles/three-d.css", "apps/web/src/styles/themes.css"];
for (const f of files) {
  const txt = fs.readFileSync(f, "utf8");
  if (!txt.includes("prefers-reduced-motion")) {
    console.error(`Missing prefers-reduced-motion guard in ${f}`);
    process.exit(1);
  }
}
console.log("PASS: Core motion stylesheets guard prefers-reduced-motion.");
