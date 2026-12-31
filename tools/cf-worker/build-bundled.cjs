// 生成单文件 Worker（Workers 禁止 new Function/eval，覆写脚本必须以真实函数形式打包）。
// 用法: npm i js-yaml esbuild && node build-bundled.js
const fs = require("fs");
const { execSync } = require("child_process");
const override = fs.readFileSync("../../mihomo-override.js", "utf8");
fs.writeFileSync("src/override.mjs", override + "\nexport { main };\n");
try {
  execSync("npx esbuild src/index.js --bundle --format=esm --outfile=worker-bundled.js", { stdio: "inherit" });
  fs.mkdirSync("pages", { recursive: true });
  fs.copyFileSync("worker-bundled.js", "pages/_worker.js");
} finally {
  fs.unlinkSync("src/override.mjs");
}
console.log("bundled OK");
