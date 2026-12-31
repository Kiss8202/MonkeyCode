// 通用转换器：订阅链接 + 覆写脚本链接都放参数里，部署一次永不修改。
// 用法: https://<项目>.vercel.app/api/convert?url=<编码后的订阅链接>&override=<编码后的覆写脚本链接>
// override 可省略，省略时只返回订阅原样 YAML（不做覆写）。
// 注意: 这会执行参数里给的任意 JS（覆写脚本），只用自己信任的脚本链接；
// 建议在 Vercel 环境变量设 TOKEN，访问时带 &token=xxx，防别人白嫖。
const yaml = require("js-yaml");

const isPrivateHost = (h) =>
  h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") ||
  /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h) || h === "::1";

async function fetchPublicHttps(raw, what) {
  let target;
  try { target = new URL(raw); } catch { throw new Error("invalid " + what + " url"); }
  if (target.protocol !== "https:" || isPrivateHost(target.hostname)) {
    throw new Error(what + " must be a public https url");
  }
  const res = await fetch(target.toString(), { headers: { "User-Agent": "clash.meta" } });
  if (!res.ok) throw new Error(what + " fetch failed: " + res.status);
  return res;
}

module.exports = async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (process.env.TOKEN && url.searchParams.get("token") !== process.env.TOKEN) {
      return res.status(401).send("unauthorized");
    }
    const sub = url.searchParams.get("url");
    if (!sub) return res.status(400).send("missing ?url= subscription link");
    const upstream = await fetchPublicHttps(sub, "subscription");
    let config = yaml.load(await upstream.text());

    const override = url.searchParams.get("override");
    if (override) {
      const code = await (await fetchPublicHttps(override, "override")).text();
      const main = new Function(code + "\nreturn main;")();
      config = main(config);
    }
    const userinfo = upstream.headers.get("subscription-userinfo");
    if (userinfo) res.setHeader("Subscription-Userinfo", userinfo);
    res.setHeader("Content-Type", "text/yaml; charset=utf-8");
    res.setHeader("Profile-Update-Interval", "24");
    return res.status(200).send(yaml.dump(config, { lineWidth: -1, noRefs: true }));
  } catch (e) {
    return res.status(502).send(String(e && e.message || e));
  }
};
