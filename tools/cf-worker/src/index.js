// Cloudflare Worker：拉订阅 -> 跑 mihomo-override.js 的 main() -> 返回完整 YAML。
// 环境变量（wrangler secret / dashboard 设置，不要写进代码）：
//   SUB_URL  订阅链接（Clash YAML 格式）
//   TOKEN    访问令牌，请求需带 ?token=xxx，防别人白嫖你的节点
import yaml from "js-yaml";
import overrideCode from "./override.txt";

const main = new Function(overrideCode + "\nreturn main;")();

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!env.TOKEN || url.searchParams.get("token") !== env.TOKEN) {
      return new Response("unauthorized", { status: 401 });
    }
    if (!env.SUB_URL) return new Response("SUB_URL not set", { status: 500 });

    const upstream = await fetch(env.SUB_URL, {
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
    // 透传流量信息，客户端能显示剩余流量/到期
    const userinfo = upstream.headers.get("subscription-userinfo");
    if (userinfo) headers["Subscription-Userinfo"] = userinfo;
    return new Response(yaml.dump(result, { lineWidth: -1, noRefs: true }), { headers });
  },
};
