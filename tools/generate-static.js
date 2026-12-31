// 静态生成完整 Mihomo 配置：把订阅 YAML 喂给 mihomo-override.js 的 main()，输出可直接导入的 YAML。
// 用法: node tools/generate-static.js <订阅.yaml> [输出.yaml]
// 依赖: js-yaml（npm i js-yaml，或 npx -p js-yaml node ...）。输入也可以是订阅链接下载后的文件。
// 注意: 输出含全部节点密钥，只存本地/私有位置，不要公开分享。
const fs = require("fs");
const path = require("path");

let yaml;
try { yaml = require("js-yaml"); }
catch { console.error("缺少 js-yaml，请先运行: npm i js-yaml"); process.exit(1); }

const [input, output = "mihomo-static.yaml"] = process.argv.slice(2);
if (!input) { console.error("用法: node tools/generate-static.js <订阅.yaml> [输出.yaml]"); process.exit(1); }

const overridePath = path.join(__dirname, "..", "mihomo-override.js");
const main = new Function(fs.readFileSync(overridePath, "utf8") + "\nreturn main;")();
const config = yaml.load(fs.readFileSync(input, "utf8"));
const result = main(config);
fs.writeFileSync(output, yaml.dump(result, { lineWidth: -1, noRefs: true }));
console.log(`已生成 ${output}：${(result.proxies || []).length} 个节点，${(result["proxy-groups"] || []).length} 个策略组，${(result.rules || []).length} 条规则`);
