# Cloudflare Worker 后端（当前线上方案）

给不支持 JS 覆写的客户端用：请求时拉订阅、运行仓库根目录
`mihomo-override.js` 的 `main()`、返回覆写完成的完整 YAML。
功能与客户端本地 JS 覆写完全一致，订阅自带模板会被丢弃，只取节点。

## 日常用法

```
https://<你的域名>/?url=<URL编码后的订阅链接>
```

- 订阅链接必须 URL 编码（`:`→`%3A`、`/`→`%2F`、`?`→`%3F`、`&`→`%26`），
  否则订阅自带的参数会被 Worker 吞掉。
- 订阅链接须返回 Clash YAML 格式（base64 节点链接需加 `&flag=clash` 之类参数）。
- CF 上不存订阅链接。想加一层保护可在环境变量设 `TOKEN`，
  访问时多带 `&token=xxx`；不设则任何人知道域名都能拿它转换（消耗免费额度）。

## 原理

Workers 禁止 eval/new Function，运行时拉取覆写脚本执行不可能
（加密、KV 存储都绕不过）。所以覆写脚本在**构建时**打包进 Worker：
构建脚本把 `mihomo-override.js` 复制为模块，用 esbuild 与入口代码、
js-yaml 打包成单文件 `worker-bundled.js`，再由 wrangler 部署。
运行时只做：拉订阅 → 解析 YAML → `main(config)` → 返回 YAML
（订阅拉取带 5 分钟边缘缓存，流量信息透传）。

## 重新部署（从零重建照此做）

1. CF 后台 → Workers 和 Pages → 创建 → 连接到 Git，选本仓库。
2. 构建设置：
   - 根目录：`tools/cf-worker`
   - 构建命令：`npm install && npm run build`
   - 部署命令：`npx wrangler deploy`
3. 部署成功后（可选）在设置 → 变量和机密添加 `TOKEN`。
4. （可选）绑定自定义域名（workers.dev 国内直连可能被墙）。
5. 浏览器访问 `https://<域名>/?url=<编码后的订阅链接>`，看到 YAML 即成功。

## 自动同步说明

- 仓库 main 分支任何文件推送都会触发 CF 重新构建部署
  （Workers Builds 默认监听整个分支，不只 `mihomo-override.js`；
  改其他文件也会触发，只是重新打包一遍，无副作用）。
- 构建命令会用仓库最新 `mihomo-override.js` 重新打包，
  所以改脚本推送后 CF 自动同步，不用碰 CF 后台。
- 构建变量 `OVERRIDE_URL`（可选）：设了就构建时从该链接拉覆写脚本，
  不设用仓库文件。脚本就在本仓库时不用设。

## 文件说明

- `src/index.js`：Worker 入口（参数解析、拉订阅、调用 main、返回 YAML）
- `build-bundled.cjs`：打包脚本（生成 `worker-bundled.js` 与 `pages/_worker.js`）
- `worker-bundled.js`：打包成品（wrangler 部署的就是它，勿手改）
- `pages/_worker.js`：Pages 部署变体（与 bundled 内容相同）
- `wrangler.toml`：Worker 名 `monkeycode`，入口 `worker-bundled.js`

本地手动打包：`npm install && npm run build`。
