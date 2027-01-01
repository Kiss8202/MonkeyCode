// 回归测试: node tests/run-tests-mihomo-override.js [目标脚本路径]
// 默认测 ../mihomo-override.js; 传 ../original.js 可复现修复前失败项
const fs = require("fs");
const path = require("path");
const target = process.argv[2] || path.join(__dirname, "..", "mihomo-override.js");
const code = fs.readFileSync(target, "utf8");
const main = new Function(code + "\nreturn main;")();

let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; }
  else { fail++; failures.push(name + (extra ? " :: " + extra : "")); }
}
const node = (name, type = "vless", extra = {}) => ({ name, type, server: "example.com", port: 443, ...extra });
const group = (cfg, name) => (cfg["proxy-groups"] || []).find((g) => g.name === name);
const clone = (o) => JSON.parse(JSON.stringify(o));

// ---------- 基础结构 ----------
{
  const cfg = main({ proxies: [node("香港 01"), node("US Los Angeles 01"), node("日本 Tokyo 家宽"), node("剩余流量：100G")] });
  check("info节点被过滤", cfg.proxies.length === 3, JSON.stringify(cfg.proxies.map(p => p.name)));
  check("节点带协议标签", cfg.proxies.every(p => /\[vless\]$/.test(p.name)));
  check("香港地区组存在", !!group(cfg, "🇭🇰 香港节点"));
  check("美国地区组存在", !!group(cfg, "🇺🇸 美国节点"));
  check("总出口默认自动选择", group(cfg, "🌍 总出口").proxies[0] === "♻️ 自动选择");
  check("规则以MATCH结尾", cfg.rules[cfg.rules.length - 1] === "MATCH,🐟 漏网之鱼");
  check("AI自动降级池含日本家宽节点且排首位", group(cfg, "🤖 AI 自动降级").proxies[0].includes("Tokyo"), JSON.stringify(group(cfg, "🤖 AI 自动降级").proxies));
  check("AI只有一个可见组", cfg["proxy-groups"].filter(g => g.name.includes("AI") && !g.hidden).length === 1);
  check("香港节点不进AI候选", !group(cfg, "🤖 智能 AI").proxies.some(n => n.includes("香港")));
  check("TCP节点时拦截QUIC", cfg.rules.some(r => r.includes("NETWORK,udp") && r.includes("443")));
}
{
  const cfg = main({ proxies: [node("美国 01", "hysteria2")] });
  check("UDP系节点时不拦截QUIC", !cfg.rules.some(r => r.includes("NETWORK,udp")));
}
{
  const cfg = main({ proxies: [] });
  check("空订阅不崩溃且有DIRECT兜底", group(cfg, "♻️ 自动选择").proxies.includes("DIRECT"));
  check("空订阅不生成其他地区组", !group(cfg, "🌐 其他地区"));
}

// ---------- 修复项 ----------
{
  let threw = false, out;
  try { out = main(null); } catch { threw = true; }
  check("config为null不抛错", !threw && out && Array.isArray(out.rules));
  try { out = main(undefined); } catch { threw = true; }
  check("config为undefined不抛错", !threw && out && Array.isArray(out.rules));
}
{
  const cfg = main({ proxies: [node("美国 01")], "allow-lan": true, "bind-address": "*", "external-controller": "192.168.1.5:9091" });
  check("allow-lan被强制关闭", cfg["allow-lan"] === false);
  check("external-controller非环回被锁定且保留端口", cfg["external-controller"] === "127.0.0.1:9091", cfg["external-controller"]);
  const cfg2 = main({ proxies: [node("美国 01")], "external-controller": "127.0.0.1:9092" });
  check("external-controller环回保留", cfg2["external-controller"] === "127.0.0.1:9092");
  const cfg3 = main({ proxies: [node("美国 01")], "external-controller": "[::]:9093" });
  check("external-controller通配被锁定", cfg3["external-controller"] === "127.0.0.1:9093", cfg3["external-controller"]);
}
{
  // 幂等: 对已处理配置再跑一遍, 名字不应叠加标签
  const once = main({ proxies: [node("美国 01"), node("链式代理 - 香港落地")] });
  const names1 = once.proxies.map(p => p.name);
  const twice = main(clone(once));
  const names2 = twice.proxies.map(p => p.name);
  check("重复执行幂等(名字不变)", JSON.stringify(names1) === JSON.stringify(names2), names1 + " vs " + names2);
}
{
  // 重复旧名 + dialer-proxy 引用: 歧义时应回退统一前置, 而不是指向任意一个
  const cfg = main({ proxies: [
    node("同名", "vless"), node("同名", "trojan"),
    node("落地A", "vless", { "dialer-proxy": "同名" })
  ]});
  const relay = cfg.proxies.find(p => p.name.includes("落地A"));
  check("dialer引用歧义旧名时回退中转组", relay["dialer-proxy"] === "🔀 链式中转", relay["dialer-proxy"]);
  // 唯一旧名正常重映射
  const cfg2 = main({ proxies: [node("前置B"), node("落地C", "vless", { "dialer-proxy": "前置B" })] });
  const relay2 = cfg2.proxies.find(p => p.name.includes("落地C"));
  check("dialer唯一旧名正确重映射", relay2["dialer-proxy"] === "前置B [vless]", relay2["dialer-proxy"]);
  // dialer-proxy: DIRECT 应保留
  const cfg3 = main({ proxies: [node("落地D", "vless", { "dialer-proxy": "DIRECT" })] });
  check("dialer-proxy=DIRECT保留", cfg3.proxies[0]["dialer-proxy"] === "DIRECT", cfg3.proxies[0]["dialer-proxy"]);
}
{
  const cfg = main({ proxies: [node("台湾 TW 香港中转"), node("台湾 TW 01"), node("澳门 Macau 01")] });
  const ai = group(cfg, "🤖 智能 AI").proxies;
  check("含香港的台湾节点不进AI", !ai.some(n => n.includes("香港中转")), JSON.stringify(ai));
  check("纯台湾节点进AI", ai.some(n => n.includes("台湾 TW 01")));
  check("澳门节点不进AI", !ai.some(n => n.includes("Macau")), JSON.stringify(ai));
}
{
  const cfg = main({ proxies: [node("故障转移-美国 01"), node("官网：example.com"), node("测试：勿用")] });
  const names = cfg.proxies.map(p => p.name);
  check("故障转移节点不被误杀", names.some(n => n.includes("故障转移")), JSON.stringify(names));
  check("官网信息节点被过滤", !names.some(n => n.includes("官网")));
  check("测试信息节点被过滤", !names.some(n => n.includes("勿用")));
}
{
  const cfg = main({ proxies: [node("美国 01"), { name: "无类型节点", server: "x.com", port: 443 }] });
  check("无type的无效节点被过滤", cfg.proxies.length === 1, JSON.stringify(cfg.proxies.map(p => p.name)));
}
{
  const cfg = main({ proxies: [], "proxy-providers": { sub1: { type: "http", url: "https://example.com/sub" } } });
  const auto = group(cfg, "♻️ 自动选择");
  check("仅proxy-providers时自动选择组挂载use", Array.isArray(auto.use) && auto.use.includes("sub1"), JSON.stringify(auto));
  check("仅proxy-providers时手动切换挂载use", (group(cfg, "👋 手动切换").use || []).includes("sub1"));
}
{
  const cfg = main({ proxies: [node("美国 01")] });
  check("境外DoH含Google 8.8.8.8(非双Cloudflare)", cfg.dns.nameserver.some(s => s.includes("8.8.8.8")), JSON.stringify(cfg.dns.nameserver));
  check("geosite:private走system而非公网DoH", JSON.stringify(cfg.dns["nameserver-policy"]["geosite:private"]).includes("system"),
    JSON.stringify(cfg.dns["nameserver-policy"]["geosite:private"]));
  check("设置fake-ip-range6", typeof cfg.dns["fake-ip-range6"] === "string" && cfg.dns["fake-ip-range6"].includes("/"));
  check("DNS组有DIRECT兜底选项", group(cfg, "DNS").proxies.includes("DIRECT"));
  const idxPrivate = cfg.rules.findIndex(r => r.startsWith("IP-CIDR,192.168."));
  const idx853 = cfg.rules.findIndex(r => r.startsWith("DST-PORT,853"));
  const idxStun = cfg.rules.findIndex(r => r.startsWith("DST-PORT,3478"));
  check("私网直连规则在端口拦截之前", idxPrivate > -1 && idxPrivate < idx853 && idxPrivate < idxStun,
    `private=${idxPrivate} 853=${idx853} stun=${idxStun}`);
}
{
  // 地区代码变体与 CN2
  const cfg = main({ proxies: [node("HKG 01"), node("SGP 01"), node("美国 CN2 01"), node("中国 CN 01")] });
  check("HKG命中香港组", group(cfg, "🇭🇰 香港节点")?.proxies.some(n => n.includes("HKG")));
  check("SGP命中新加坡组", group(cfg, "🇸🇬 新加坡节点")?.proxies.some(n => n.includes("SGP")));
  const ai = group(cfg, "🤖 智能 AI").proxies;
  check("CN2线路美国节点进AI", ai.some(n => n.includes("CN2")));
  check("中国节点不进AI", !ai.some(n => n.includes("中国")));
}
{
  // AI 质量评分: 服务器域名信号 + 关键词分层 + fallback 质量序
  const cfg = main({ proxies: [
    node("美国 01", "vless", { server: "us1.comcast.net" }),       // 运营商域名 -> 家宽层
    node("美国 02", "vless", { server: "la.vultr.com" }),          // 机房商家 -> 其他层末尾
    node("美国 03 静态住宅", "vless", { server: "x.example.com" }), // 最高分排家宽层首位
    node("美国 04 原生", "vless", { server: "y.example.com" }),     // 原生层
    node("美国 05", "vless", { server: "z.example.com" })           // 普通 -> 其他层
  ]});
  const pool = group(cfg, "🤖 AI 自动降级");
  const pos = (kw) => pool.proxies.findIndex(n => n.includes(kw));
  check("静态住宅排AI池首位", pool.proxies[0].includes("静态住宅"), JSON.stringify(pool.proxies));
  check("运营商域名节点排原生之前", pos("美国 01") > -1 && pos("美国 01") < pos("美国 04"), JSON.stringify(pool.proxies));
  check("原生节点排普通之前", pos("美国 04") < pos("美国 05"), JSON.stringify(pool.proxies));
  check("机房域名节点沉到AI池末尾", pool.proxies[pool.proxies.length - 1].includes("美国 02"), JSON.stringify(pool.proxies));
  check("AI池为fallback质量序而非测速", pool.type === "fallback");
  check("AI池lazy探测省电且隐藏", pool.lazy === true && pool.hidden === true);
  // 无家宽时: 池内仍按质量降级, 原生排机房之前
  const cfg2 = main({ proxies: [node("日本 01", "vless", { server: "tokyo.hetzner.com" }), node("日本 02 原生")] });
  const pool2 = group(cfg2, "🤖 AI 自动降级").proxies;
  check("无家宽时原生节点排首位降级", pool2[0].includes("日本 02"), JSON.stringify(pool2));
}
{
  // DNS/WebRTC 优化项
  const cfg = main({ proxies: [node("美国 01")] });
  check("proxy-server-nameserver无明文DNS", cfg.dns["proxy-server-nameserver"].every(s => s.startsWith("https://")),
    JSON.stringify(cfg.dns["proxy-server-nameserver"]));
  check("fake-ip-filter含push.apple", cfg.dns["fake-ip-filter"].includes("+.push.apple.com"));
  check("TUN auto-redirect开启", cfg.tun["auto-redirect"] === true);
  check("TCP节点时不嗅探QUIC", !cfg.sniffer.sniff.QUIC);
  check("NTP直连规则存在", cfg.rules.includes("DST-PORT,123,DIRECT"));
  check("lan/home.arpa直连", cfg.rules.includes("DOMAIN-SUFFIX,lan,DIRECT") && cfg.rules.includes("DOMAIN-SUFFIX,home.arpa,DIRECT"));
  check("STUN/TURN子域名正则拦截", cfg.rules.some(r => r.startsWith("DOMAIN-REGEX,^stun")) && cfg.rules.some(r => r.startsWith("DOMAIN-REGEX,^turn")));
  const cfgUdp = main({ proxies: [node("美国 01", "hysteria2")] });
  check("UDP节点时嗅探QUIC", !!cfgUdp.sniffer.sniff.QUIC);
}
{
  // 广告优先 + 浏览器自带 DoH 拦截
  const cfg = main({ proxies: [node("美国 01")] });
  const idxAds = cfg.rules.indexOf("RULE-SET,ADS,🎬 视频广告");
  const idxDirect = cfg.rules.findIndex(r => r.startsWith("DOMAIN-SUFFIX,deepseek.com"));
  check("广告规则排在自定义直连之前", idxAds > -1 && idxAds < idxDirect, `ads=${idxAds} direct=${idxDirect}`);
  check("拦截Chrome/Firefox自带DoH", cfg.rules.includes("DOMAIN,dns.google,REJECT") &&
    cfg.rules.includes("DOMAIN,mozilla.cloudflare-dns.com,REJECT"));
  check("不拦截自用DoH上游", !cfg.rules.some(r => r.includes("dns.alidns.com") || r.includes("doh.pub")));
}
{
  const cfg = main({ proxies: [node("美国 01")] });
  check("规则集经总出口下载", Object.values(cfg["rule-providers"]).every(p => p.proxy === "🌍 总出口"),
    JSON.stringify(cfg["rule-providers"]));
}
{
  // 流媒体解锁探测（省电版）
  const cfg = main({ proxies: [node("美国 01"), node("香港 01")] });
  const nf = group(cfg, "🎥 Netflix自动"), dp = group(cfg, "🎥 Disney自动"), stream = group(cfg, "🎥 流媒体");
  check("Netflix探测组隐藏+lazy+900s", nf.hidden === true && nf.lazy === true && nf.interval === 900 && nf.url.includes("netflix.com"));
  check("Disney探测组隐藏+lazy+900s", dp.hidden === true && dp.lazy === true && dp.interval === 900 && dp.url.includes("disneyplus.com"));
  check("流媒体默认Netflix自动且保留手动选项", stream.proxies[0] === "🎥 Netflix自动" &&
    stream.proxies.includes("👋 手动切换") && stream.proxies.includes("DIRECT"));
}
{
  // AI 域名列表手动维护：规则与 DNS policy 自动生成
  const cfg = main({ proxies: [node("美国 01")] });
  check("AI域名列表生成智能AI规则", cfg.rules.includes("DOMAIN-SUFFIX,muse.ai,🤖 智能 AI") && cfg.rules.includes("DOMAIN-SUFFIX,openai.com,🤖 智能 AI"));
  check("AI规则集兜底保留", cfg.rules.includes("RULE-SET,AI,🤖 智能 AI"));
  check("AI域名DNS走海外DoH", !!cfg.dns["nameserver-policy"]["+.muse.ai"]);
  const idxAi = cfg.rules.indexOf("DOMAIN-SUFFIX,gemini.google.com,🤖 智能 AI");
  const idxGoogle = cfg.rules.findIndex(r => r.startsWith("DOMAIN-SUFFIX,google.com,"));
  check("AI子域名优先于Google分流组", idxAi > -1 && (idxGoogle === -1 || idxAi < idxGoogle), `ai=${idxAi} google=${idxGoogle}`);
}
{
  // 流媒体域名列表 + TG/GitHub 并入自定义分流
  const cfg = main({ proxies: [node("美国 01")] });
  check("流媒体域名列表生成规则", cfg.rules.includes("DOMAIN-SUFFIX,x.com,🎥 流媒体"));
  check("TG/GitHub独立组已删除", !group(cfg, "✈️ Telegram") && !group(cfg, "🐙 GitHub"));
  check("TG自定义分流组存在且接管域名", !!group(cfg, "🎯 Telegram 分流") && cfg.rules.includes("DOMAIN-SUFFIX,t.me,🎯 Telegram 分流"));
  check("TG IP段规则指向自定义组", cfg.rules.includes("RULE-SET,TELEGRAM_IP,🎯 Telegram 分流,no-resolve"));
  check("GitHub自定义分流组存在且接管域名", !!group(cfg, "🎯 GitHub 分流") && cfg.rules.includes("DOMAIN-SUFFIX,github.com,🎯 GitHub 分流"));
  check("所有规则目标组都存在", cfg.rules.every(r => {
    const target = r.split(",").slice(-1)[0] === "no-resolve" ? r.split(",").slice(-2)[0] : r.split(",").slice(-1)[0];
    return ["DIRECT", "REJECT", "REJECT-DROP", "PASS"].includes(target) || cfg["proxy-groups"].some(g => g.name === target);
  }));
}
{
  // 可选中转层：默认跳过，选克隆节点变前置→中转→落地
  const cfg = main({ proxies: [node("香港 01"), node("日本 01"), node("链式落地 - 美国住宅")] });
  const transit = group(cfg, "🔀 链式中转");
  check("中转组默认跳过中转", transit && transit.proxies[0] === "🚀 链式前置");
  check("中转组含克隆节点", transit.proxies.some(n => n.startsWith("🔀 中转 - 香港")));
  const relay = cfg.proxies.find(p => p.name.includes("链式落地"));
  check("落地经中转组拨号", relay["dialer-proxy"] === "🔀 链式中转");
  const clone = cfg.proxies.find(p => p.name.startsWith("🔀 中转 - 香港"));
  check("中转克隆经前置组拨号", clone && clone["dialer-proxy"] === "🚀 链式前置");
  const orig = cfg.proxies.find(p => p.name.startsWith("香港 01"));
  check("原节点不受克隆影响", orig && !orig["dialer-proxy"]);
  const cfg2 = main({ proxies: [node("香港 01")] });
  check("无落地时不生成中转组/克隆", !group(cfg2, "🔀 链式中转") && cfg2.proxies.length === 1);
}
{
  // 顶部配置区可编辑：加地区/探测组自动生成
  let injected = code
    .replace("// 新地区加在这里，例如：", '{ group: "🇰🇷 韩国节点", speed: "⚡️ 🇰🇷 韩国 - 自动测速", kw: ["韩国", "KR", "Seoul"] },')
    .replace('// { name: "🎥 HBO自动"', '{ name: "🎥 HBO自动"');
  const main2 = new Function(injected + "\nreturn main;")();
  const cfg = main2({ proxies: [node("韩国 Seoul 01"), node("美国 01")] });
  check("顶部加地区自动生成地区组", !!group(cfg, "🇰🇷 韩国节点"));
  check("顶部加探测组自动进流媒体选项", !!group(cfg, "🎥 HBO自动") && group(cfg, "🎥 流媒体").proxies.includes("🎥 HBO自动"));
}
{
  // options IPv6 总开关 + 节点 IP 版本
  const cfg = main({ proxies: [node("美国 01")] });
  check("默认IPv6开启且节点ipv4优先", cfg.ipv6 === true && cfg.proxies[0]["ip-version"] === "ipv4-prefer" && !!cfg.tun["inet6-address"]);
  const main2 = new Function(code.replace("ipv6: true,", "ipv6: false,") + "\nreturn main;")();
  const cfg2 = main2({ proxies: [node("美国 01")], tun: { "inet6-address": ["fd00::1/126"] } });
  check("关IPv6时全局/DNS/TUN/fake-ip全关", cfg2.ipv6 === false && cfg2.dns.ipv6 === false &&
    !cfg2.tun["inet6-address"] && !cfg2.dns["fake-ip-range6"] &&
    cfg2.tun["route-address"].length === 2);
}
{
  // 审计优化：落地节点进 AI/流媒体探测池、测速组 lazy、顶部配置兜底、并发默认开
  const cfg = main({ proxies: [node("香港 01"), node("链式落地 - 台湾家宽"), node("链式落地 - 美国原生")] });
  check("TCP并发默认开启", cfg["tcp-concurrent"] === true);
  const pool = group(cfg, "🤖 AI 自动降级").proxies;
  check("AI池含落地且台湾家宽排首位", pool[0].includes("台湾家宽") && pool.some(n => n.includes("美国原生")), JSON.stringify(pool));
  check("流媒体探测池含落地节点", group(cfg, "🎥 Netflix自动").proxies.some(n => n.includes("美国原生")));
  check("测速组默认lazy省电", group(cfg, "♻️ 自动选择").lazy === true);
  const main2 = new Function(code.replace('ipVersion: "ipv4-prefer"', 'ipVersion: "写错了"') + "\nreturn main;")();
  const cfg2 = main2({ proxies: [node("美国 01")] });
  check("options写错回退默认值不崩", cfg2.proxies[0]["ip-version"] === "ipv4-prefer");
}
{
  // 外部审计复核修复（2027-01-01）：顶部配置防呆与 provider-only 探测组
  const variant = (mutate) => new Function(mutate(code) + "\nreturn main;")();
  // regions kw 含非字符串不崩
  const cfgKw = variant(c => c.replace('kw: ["香港"', 'kw: [123, null, "香港"'))({ proxies: [node("香港 01")] });
  check("regions kw含非字符串不崩", !!group(cfgKw, "🇭🇰 香港节点"));
  // 组名冲突：自定义组=地区组名、探测组=流媒体，均无重复组名
  const dup = (cfg) => { const n = cfg["proxy-groups"].map(g => g.name); return n.filter((x, i) => n.indexOf(x) !== i); };
  const cfgDup1 = variant(c => c.replace('{ name: "🎯 YouTube 分流"', '{ name: "🇭🇰 香港节点"'))({ proxies: [node("香港 01")] });
  check("自定义组与地区组重名被丢弃", dup(cfgDup1).length === 0, JSON.stringify(dup(cfgDup1)));
  const cfgDup2 = variant(c => c.replace('{ name: "🎥 Netflix自动"', '{ name: "🎥 流媒体"'))({ proxies: [node("香港 01")] });
  check("探测组与固定组重名被丢弃", dup(cfgDup2).length === 0, JSON.stringify(dup(cfgDup2)));
  // provider-only：AI/流媒体探测组挂 use 并恢复探测类型
  const cfgP = main({ "proxy-providers": { p1: { type: "http", url: "https://example.com/sub" } } });
  const nf = group(cfgP, "🎥 Netflix自动"), ai = group(cfgP, "🤖 AI 自动降级");
  check("provider-only流媒体探测组带use", nf.type === "url-test" && JSON.stringify(nf.use) === '["p1"]', JSON.stringify(nf));
  check("provider-only AI降级组带use", ai.type === "fallback" && JSON.stringify(ai.use) === '["p1"]', JSON.stringify(ai));
  // external-controller 环回非法端口规范化
  const cfgEc = main({ proxies: [node("美国 01")], "external-controller": "127.0.0.1:99999" });
  check("controller非法端口被规范化", cfgEc["external-controller"] === "127.0.0.1:9090", cfgEc["external-controller"]);
  // options 类型：数字字符串转数字、布尔字符串回退默认
  const cfgOpt = variant(c => c.replace("tunMtu: 1500", 'tunMtu: "1500"').replace("ipv6: true,", 'ipv6: "false",'))({ proxies: [node("美国 01")] });
  check("options数字字符串转数字", cfgOpt.tun.mtu === 1500);
  check("options布尔字符串回退默认", cfgOpt.ipv6 === true);
  // dnsServers 带 #DNS 不双后缀
  const cfgDns = variant(c => c.replace('"https://8.8.8.8/dns-query"', '"https://8.8.8.8/dns-query#DNS"'))({ proxies: [node("美国 01")] });
  check("DoH带#DNS不双后缀", cfgDns.dns.nameserver[0] === "https://8.8.8.8/dns-query#DNS", cfgDns.dns.nameserver[0]);
  // aiScoreRules 带 g 标志被过滤，评分稳定
  const cfgG = variant(c => c.replace("residential|星链|starlink/i", "residential|星链|starlink/gi"))(
    { proxies: [node("台湾家宽"), node("美国家宽"), node("日本家宽")] });
  check("评分正则g标志被过滤", group(cfgG, "🤖 AI 自动降级").proxies.length === 3);
}
{
  // 外部审计第二轮复核修复（2027-01-01）
  const variant = (mutate) => new Function(mutate(code) + "\nreturn main;")();
  const cfgP = main({ "proxy-providers": { p1: { type: "http", url: "https://example.com/sub" } } });
  check("provider-only测速组无DIRECT残留",
    ["♻️ 自动选择", "🔯 故障转移", "🎥 Netflix自动", "🤖 AI 自动降级"]
      .every(n => !group(cfgP, n).proxies && JSON.stringify(group(cfgP, n).use) === '["p1"]'));
  const cfg1 = main({ proxies: [node("美国 A", "vmess"), node("美国 A", "vmess")] });
  const cfg2 = main(clone(cfg1));
  check("同名节点重复执行名字稳定",
    JSON.stringify(cfg2.proxies.map(p => p.name)) === JSON.stringify(cfg1.proxies.map(p => p.name)),
    JSON.stringify(cfg2.proxies.map(p => p.name)));
  const cfgR = variant(c => c.replace('{ name: "🎥 Netflix自动"', '{ name: "🇭🇰 香港节点"'))({ proxies: [node("香港 01")] });
  check("探测组与地区组重名时地区组保留",
    group(cfgR, "🇭🇰 香港节点").type === "select" && !cfgR["proxy-groups"].some(g => g.url && g.url.includes("netflix")));
  const cfgB = variant(c => c.replace('bootstrap: ["223.5.5.5", "119.29.29.29"]', 'bootstrap: ["dns.alidns.com"]'))({ proxies: [node("美国 01")] });
  check("bootstrap写域名回退IP", JSON.stringify(cfgB.dns["default-nameserver"]) === '["223.5.5.5"]');
  const cfgD = variant(c => c.replace('overseas: ["https://8.8.8.8/dns-query", "https://1.1.1.1/dns-query"]',
    'overseas: ["https://8.8.8.8/dns-query"]'))({ proxies: [node("美国 01")] });
  check("海外DoH只剩一个不重复", cfgD.dns.nameserver.length === 1, JSON.stringify(cfgD.dns.nameserver));
}
{
  // 外部审计第三轮：删自定义组不留悬空规则、fonts 不走流媒体
  const variant = (mutate) => new Function(mutate(code) + "\nreturn main;")();
  const cfgDel = variant(c => c.replace(/\{ name: "🎯 Telegram 分流"[^}]*\},/, ""))({ proxies: [node("美国 01")] });
  check("删Telegram组无悬空规则", !cfgDel.rules.some(r => r.includes("Telegram 分流")));
  const cfgKeep = main({ proxies: [node("美国 01")] });
  check("Telegram/GitHub兜底规则保留", cfgKeep.rules.includes("GEOSITE,telegram,🎯 Telegram 分流") &&
    cfgKeep.rules.includes("GEOSITE,github,🎯 GitHub 分流"));
  check("fonts.googleapis.com不走流媒体", !cfgKeep.rules.some(r => r.includes("fonts.googleapis.com")));
}
{
  // 外部审计第四轮复核修复（2027-01-01）
  const cfgP = main({ "proxy-providers": { p1: { type: "http", url: "https://example.com/sub" } } });
  check("provider-only手动切换无DIRECT噪音", !group(cfgP, "👋 手动切换").proxies &&
    JSON.stringify(group(cfgP, "👋 手动切换").use) === '["p1"]');
  check("provider-only流媒体/AI/漏网/自定义组挂use",
    ["🎥 流媒体", "🤖 智能 AI", "🐟 漏网之鱼", "🎯 Google 分流"]
      .every(n => JSON.stringify(group(cfgP, n).use) === '["p1"]'));
  check("provider-only AI组无DIRECT噪音", !group(cfgP, "🤖 智能 AI").proxies.includes("DIRECT"));
  const cfgD = main({ proxies: [node(" 节点A "), node("落地B", "vless", { "dialer-proxy": "节点A" })] });
  check("空格节点名dialer重映射命中",
    cfgD.proxies.find(p => p.name.includes("落地B"))["dialer-proxy"] === "节点A [vless]",
    JSON.stringify(cfgD.proxies.map(p => [p.name, p["dialer-proxy"]])));
  const cfgT = main({ proxies: [node("美国 01")], "external-controller-tls": "LOCALHOST:9443" });
  check("TLS控制器LOCALHOST不误删", cfgT["external-controller-tls"] === "LOCALHOST:9443");
}
{
  // 外部审计第五轮复核修复（2027-01-01）
  const cfgG = main({ proxies: [node("美国 01"), node("落地B", "vless", { "dialer-proxy": "♻️ 自动选择" })] });
  check("dialer指向策略组保留", cfgG.proxies.find(p => p.name.includes("落地B"))["dialer-proxy"] === "♻️ 自动选择");
  const cfgI = main({ proxies: [node("美国 01"), node("落地C", "vless", { "dialer-proxy": "🇩🇪 德国节点" })] });
  check("dialer指向未激活地区组回退中转", cfgI.proxies.find(p => p.name.includes("落地C"))["dialer-proxy"] === "🔀 链式中转");
  const frozen = Object.freeze(node("美国 01"));
  const cfgF = main({ proxies: [frozen] });
  check("冻结节点对象不抛错且改名生效", cfgF.proxies[0].name === "美国 01 [vless]" && frozen.name === "美国 01");
}
{
  // 外部审计第六轮：dialer 指向含落地组防环
  const cfgL = main({ proxies: [node("美国 01"), node("落地B", "vless", { "dialer-proxy": "🌍 总出口" })] });
  check("dialer指向总出口防环回退中转", cfgL.proxies.find(p => p.name.includes("落地B"))["dialer-proxy"] === "🔀 链式中转");
  const cfgS = main({ proxies: [node("美国 01"), node("落地B", "vless", { "dialer-proxy": "🇺🇸 美国节点" })] });
  check("dialer指向地区组保留", cfgS.proxies.find(p => p.name.includes("落地B"))["dialer-proxy"] === "🇺🇸 美国节点");
}
{
  const cfg = main({ proxies: [node("美国 01")] });
  check("国内直连用geolocation-cn", cfg.rules.includes("GEOSITE,geolocation-cn,DIRECT") &&
    !!cfg.dns["nameserver-policy"]["geosite:geolocation-cn"]);
  check("国内CDN长尾直连", cfg.rules.includes("DOMAIN-SUFFIX,baidupcs.com,DIRECT") &&
    cfg.rules.includes("DOMAIN-SUFFIX,szbdyd.com,DIRECT"));
}
{
  // 性能冒烟: 3000 节点
  const many = Array.from({ length: 3000 }, (_, i) => node(`美国 US ${i} 家宽`));
  const t0 = Date.now();
  const cfg = main({ proxies: many });
  const ms = Date.now() - t0;
  check(`3000节点处理耗时<2000ms (实际${ms}ms)`, ms < 2000 && cfg.proxies.length === 3000);
}

console.log(`目标: ${target}`);
console.log(`通过 ${pass}, 失败 ${fail}`);
failures.forEach(f => console.log("  FAIL: " + f));
process.exit(fail ? 1 : 0);
