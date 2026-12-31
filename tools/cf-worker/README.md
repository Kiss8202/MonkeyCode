# Cloudflare Worker 后端

请求时拉取订阅、运行仓库根目录 `mihomo-override.js` 的 `main()`、返回完整 YAML，
给不支持 JS 覆写的客户端用。功能与本地覆写完全一致。

## 部署（电脑或 Termux 均可）

```bash
cd tools/cf-worker
npm install
npx wrangler login
npx wrangler secret put SUB_URL   # 粘贴订阅链接（Clash YAML 格式）
npx wrangler secret put TOKEN     # 自己设一个随机字符串
npm run deploy
```

部署后得到 `https://mihomo-override.<你的子域>.workers.dev`，
客户端订阅地址填 `https://mihomo-override.<你的子域>.workers.dev/?token=你的TOKEN`。

## 注意

- 订阅链接和节点密钥经 Worker 处理，TOKEN 务必保密，泄露就换一个重新 `secret put`。
- 脚本更新后重新 `npm run deploy`（build 会自动复制最新版覆写脚本）。
- 免费版每天 10 万次请求，个人用绰绰有余；订阅拉取有 5 分钟边缘缓存。
- 订阅必须是 Clash YAML 格式；base64 节点链接需先转换（或给订阅链接加 `&flag=clash`）。
