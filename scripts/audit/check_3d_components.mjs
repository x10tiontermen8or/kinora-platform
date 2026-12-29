import fs from "node:fs";

const dir = "apps/web/src/components";
const threeDFiles = fs.readdirSync(dir).filter((f) => /3D\.tsx$/.test(f));
for (const f of threeDFiles) {
  const txt = fs.readFileSync(`${dir}/${f}`, "utf8");
  if (!txt.startsWith('"use client"')) {
    console.error(`Missing "use client" in ${f}`);
    process.exit(1);
  }
}
console.log(`PASS: All ${threeDFiles.length} 3D components declare "use client".`);
