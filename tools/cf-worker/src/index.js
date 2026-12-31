// Cloudflare Worker：拉订阅 -> 跑 mihomo-override.js 的 main() -> 返回完整 YAML。
// 两种用法：
//   1. 参数模式（推荐，CF 不存订阅链接）：https://<worker>/?url=<URL编码后的订阅链接>
//   2. 环境变量模式：设置 SUB_URL + TOKEN，访问 https://<worker>/?token=xxx
// 若设置了 TOKEN 环境变量，两种模式都要求带正确 token。
import yaml from "js-yaml";
import { main } from "./override.mjs";

const isPrivateHost = (h) =>
  h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") ||
  /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h) || h === "::1";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (env.TOKEN && url.searchParams.get("token") !== env.TOKEN) {
      return new Response("unauthorized", { status: 401 });
    }
    const subUrl = url.searchParams.get("url") || env.SUB_URL;
    if (!subUrl) return new Response("missing ?url= subscription link", { status: 400 });
    let target;
    try { target = new URL(subUrl); } catch { return new Response("invalid url", { status: 400 }); }
    if (target.protocol !== "https:" || isPrivateHost(target.hostname)) {
      return new Response("only public https subscription links allowed", { status: 400 });
    }

    const upstream = await fetch(target.toString(), {
      headers: { "User-Agent": "clash.meta" },
      cf: { cacheTtl: 300, cacheEverything: true },
    });
    if (!upstream.ok) return new Response("upstream " + upstream.status, { status: 502 });

    let config;
    try {
      config = yaml.load(await upstream.text());
    } catch (e) {
      return new Response("subscription is not valid YAML: " + e.message, { status: 502 });
    }
    const result = main(config);
    const headers = {
      "Content-Type": "text/yaml; charset=utf-8",
      "Profile-Update-Interval": "24",
      "Content-Disposition": 'attachment; filename="mihomo.yaml"',
    };
    const userinfo = upstream.headers.get("subscription-userinfo");
    if (userinfo) headers["Subscription-Userinfo"] = userinfo;
    return new Response(yaml.dump(result, { lineWidth: -1, noRefs: true }), { headers });
  },
};
