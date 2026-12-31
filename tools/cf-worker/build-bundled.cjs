// 生成单文件 Worker（Workers 禁止 new Function/eval，覆写脚本必须以真实函数形式打包）。
// 覆写脚本来源：环境变量 OVERRIDE_URL（构建时拉取）优先，否则用仓库根目录 mihomo-override.js。
// 用法: npm i js-yaml esbuild && node build-bundled.cjs
const fs = require("fs");
const { execSync } = require("child_process");

(async () => {
  let override;
  if (process.env.OVERRIDE_URL) {
    const res = await fetch(process.env.OVERRIDE_URL);
    if (!res.ok) throw new Error("fetch OVERRIDE_URL failed: " + res.status);
    override = await res.text();
    console.log("override from OVERRIDE_URL, bytes:", override.length);
  } else {
    override = fs.readFileSync("../../mihomo-override.js", "utf8");
    console.log("override from repo file, bytes:", override.length);
  }
  if (!override.includes("const main") && !override.includes("function main")) {
    throw new Error("override script does not define main()");
  }
  fs.writeFileSync("src/override.mjs", override + "\nexport { main };\n");
  try {
    execSync("npx esbuild src/index.js --bundle --format=esm --outfile=worker-bundled.js", { stdio: "inherit" });
    fs.mkdirSync("pages", { recursive: true });
    fs.copyFileSync("worker-bundled.js", "pages/_worker.js");
  } finally {
    fs.unlinkSync("src/override.mjs");
  }
  console.log("bundled OK");
})().catch((e) => { console.error(e); process.exit(1); });
