const swc = require("next/dist/build/swc");
const fs = require("fs");
const path = require("path");

function walk(d, out = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(tsx|ts)$/.test(e.name)) out.push(p);
  }
  return out;
}

async function main() {
  await swc.loadBindings();
  const files = walk("src");
  let failed = 0;
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    try {
      await swc.transform(src, {
        filename: f,
        jsc: { parser: { syntax: "typescript", tsx: f.endsWith(".tsx") } },
      });
    } catch (e) {
      failed++;
      console.log("FAIL:", f);
      console.log(String(e.message).split("\n").slice(0, 8).join("\n"));
      console.log();
    }
  }
  console.log("checked", files.length, "files,", failed, "failed");
}
main();
