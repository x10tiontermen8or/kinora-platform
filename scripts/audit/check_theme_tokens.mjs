import fs from "node:fs";

const css = fs.readFileSync("apps/web/src/styles/themes.css", "utf8");
const darkMatch = css.match(/\[data-theme="dark"\]\s*\{([\s\S]*?)\}/);
const lightMatch = css.match(/\[data-theme="light"\]\s*\{([\s\S]*?)\}/);

const extractVars = (block) => new Set([...block.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
const darkVars = extractVars(darkMatch?.[1] ?? "");
const lightVars = extractVars(lightMatch?.[1] ?? "");

const missingInLight = [...darkVars].filter((v) => !lightVars.has(v));
const missingInDark = [...lightVars].filter((v) => !darkVars.has(v));

if (missingInLight.length || missingInDark.length) {
  console.error({ missingInLight, missingInDark });
  process.exit(1);
}
console.log(`PASS: Theme tokens match across Light and Dark (${darkVars.size} variables each).`);
