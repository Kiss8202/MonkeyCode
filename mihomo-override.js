const main = (config, profileName) => {
  // 修复：config 为 null/非对象时不再抛错，退化为空配置继续生成
  if (!config || typeof config !== "object" || Array.isArray(config)) config = {};
  // ================= 0. 快捷自定义区：自定义直连 =================
  let customDirectList = [
    // 国内常用服务兜底直连（规则集漏网时用）
    "deepseek.com",
    // 腾讯 / 微信
    "qq.com", "qpic.cn", "qlogo.cn", "gtimg.com", "servicewechat.com", "tenpay.com",
    // 阿里 / 淘宝
    "taobao.com", "tmall.com", "alicdn.com", "aliyun.com", "aliyuncs.com",
    // 京东
    "jd.com", "360buyimg.com", "jdstatic.com",
    // B 站
    "bilibili.com", "bilivideo.com", "bilivideo.cn", "b23.tv",
    // 抖音 / 字节核心
    "douyin.com", "douyincdn.com", "douyinvod.com", "douyinpic.com", "douyinstatic.com",
    "iesdouyin.com", "snssdk.com", "amemv.com", "pstatp.com", "byteimg.com",
    "bytedance.com", "bytedance.net", "bytecdn.cn", "toutiao.com", "toutiaoimg.com",
    "toutiaostatic.com", "ixigua.com", "zijieapi.com", "feelgood.cn", "douyinliving.com",
    // 知乎 / 网易 / 新浪
    "zhihu.com", "zhimg.com", "163.com", "netease.com", "weibo.com", "weibo.cn", "sinaimg.cn",
    // 百度
    "baidu.com", "bdstatic.com", "baidupcs.com",
    // 国内 CDN / 长尾服务（geosite 收录不全，漏判会走代理）
    "szbdyd.com", "zjcdn.com", "cdntips.net", "123pan.com", "vzuu.com",
    "pddpic.com", "dbankcdn.com", "hdslb.com"
  ];
  // 广告白名单：被广告规则误伤导致视频卡住/功能异常的域名填这里，直连放行且优先于广告规则
  let adWhitelist = [
    // "example-ads.com",
  ];
  // ================= 自定义分流组配置（数组驱动，可无限扩展） =================
  // 每个条目 = 一个独立分流组：组名 + 域名列表（含全部子域名）。
  // 加新组只需添一个 { name, domains } 条目，策略组 / 分流规则 / DNS policy / 组名占位全自动生成。
  // 各组默认跟随总出口，在客户端里各自独立切换（自动/手动/落地/地区/单节点/直连），互不影响。
  // 注意：
  // 1. 与 AI 域名列表重叠时 AI 优先，与流媒体列表重叠时自定义组优先；
  // 2. 同一域名写进多个组时，排在前面的组优先；
  // 3. 域名默认按境外处理（固定走境外 DoH 防污染），组内切 DIRECT 也不落国内 DNS。
  let customRouteGroups = [
  { name: "🎯 YouTube 分流", domains: [
    "youtube.com",
    "youtu.be",
    "googlevideo.com",
    "ytimg.com",
    "ggpht.com",
    "youtube-nocookie.com",
    "yt.be",
    "ytstatic.com",
    "youtubei.googleapis.com",     // YouTube API，不属于 youtube.com
    "yt3.ggpht.com",
    "yt4.ggpht.com",
  ] },
    // 注意：不要把 googleapis.com 整域加进分流组，各子域名归属不同
    // （youtubei 走 YouTube 组、generativelanguage 走 AI 组），保持子域名单独归组
    { name: "🎯 Google 分流", domains: [
      "google.com",
      "gstatic.com",
      "googleusercontent.com",
    ] },
    { name: "🎯 PikPak 分流", domains: [
      "mypikpak.com", "mypikpak.net", "pikpakdrive.com", "pikpak.me",
    ] },
    // 注意：下面两组组名被规则区的 GEOSITE/IP 规则引用，改名会使兜底规则自动失效；
    // 整组删掉也可以，兜底规则会随之消失，不会留悬空引用
    { name: "🎯 Telegram 分流", domains: [
      "t.me", "tdesktop.com", "telegra.ph", "telegram.me", "telegram.org", "telesco.pe",
    ] },
    { name: "🎯 GitHub 分流", domains: [
      "github.com", "githubusercontent.com", "github.io", "githubassets.com", "ghcr.io",
    ] },
    // { name: "🎯 自定义分流 2", domains: [
      // 以后需要时加，例如：
      // "example.com",
    // ] },
  ];

  // ================= AI 域名列表（手动维护） =================
  // 新 AI 服务出来时往这里加域名即可（含全部子域名），规则与 DNS policy 自动生成，统一走「🤖 智能 AI」。
  // 只写主域名，不用带 www.；写错格式会自动清洗/丢弃。同一域名也写进自定义分流组时，AI 优先。
  let aiDomainList = [
    // OpenAI / ChatGPT / Sora
    "openai.com", "chatgpt.com", "oaistatic.com", "oaiusercontent.com", "sora.com",
    // Anthropic / Claude
    "anthropic.com", "claude.ai", "claude.com", "claudeusercontent.com", "anthropicusercontent.com",
    // Google Gemini / AI Studio / NotebookLM
    "gemini.google.com", "aistudio.google.com", "generativelanguage.googleapis.com",
    "ai.google.dev", "makersuite.google.com", "notebooklm.google.com",
    // Meta Muse
    "muse.ai", "meta.ai", "metaaivm.com", "metaaiusercontent.com",
    // xAI Grok
    "x.ai", "grok.com",
    // Microsoft Copilot
    "copilot.microsoft.com", "githubcopilot.com",
    // 其他 AI
    "perplexity.ai", "pplx.ai", "mistral.ai", "poe.com", "character.ai",
    "huggingface.co", "replicate.com", "openrouter.ai", "groq.com", "cohere.com",
    "cursor.com", "cursor.sh", "codeium.com",
    // 新 AI 域名加在这里，例如：
    // "newai.com",
  ];

  // ================= 流媒体域名列表（手动维护） =================
  // 新流媒体服务往这里加域名即可（含全部子域名），统一走「🎥 流媒体」组（Netflix/Disney 自动探测+手动）。
  // 与自定义分流组重叠时自定义组优先（如 YouTube 分流组先命中）；与 AI 列表重叠时 AI 优先。
  let streamDomainList = [
    // X / Twitter
    "x.com", "twitter.com", "t.co", "twimg.com", "pscp.tv",
    // YouTube（已被 YouTube 分流组先命中，这里作兜底：删掉该组后仍走流媒体）
    "youtube.com", "youtu.be", "googlevideo.com", "ytimg.com", "ggpht.com",
    // 新流媒体域名加在这里，例如：
    // "netflix.com", "disneyplus.com",
  ];

  // ================= 地区定义（手动维护） =================
  // 加一行就多一个地区组（+隐藏测速组）；kw 是节点名匹配关键词。AI 地区友好度排序复用这里。
  let regions = [
    { group: "🇭🇰 香港节点", speed: "⚡️ 🇭🇰 香港 - 自动测速", kw: ["香港", "HK", "Hong Kong", "HongKong"] },
    { group: "🇹🇼 台湾节点", speed: "⚡️ 🇹🇼 台湾 - 自动测速", kw: ["台湾", "TW", "Taiwan", "Taipei", "新北", "彰化"] },
    { group: "🇺🇸 美国节点", speed: "⚡️ 🇺🇸 美国 - 自动测速", kw: ["美国", "US", "United States", "America", "Los Angeles", "San Jose", "Seattle", "Dallas", "Chicago", "New York", "Silicon", "凤凰城", "圣何塞", "洛杉矶", "西雅图"] },
    { group: "🇩🇪 德国节点", speed: "⚡️ 🇩🇪 德国 - 自动测速", kw: ["德国", "DE", "Germany", "Frankfurt", "法兰克福"] },
    { group: "🇯🇵 日本节点", speed: "⚡️ 🇯🇵 日本 - 自动测速", kw: ["日本", "JP", "Japan", "Tokyo", "Osaka", "东京", "大阪"] },
    { group: "🇸🇬 新加坡节点", speed: "⚡️ 🇸🇬 新加坡 - 自动测速", kw: ["新加坡", "SG", "Singapore", "狮城"] },
    // 新地区加在这里，例如：
    // { group: "🇰🇷 韩国节点", speed: "⚡️ 🇰🇷 韩国 - 自动测速", kw: ["韩国", "KR", "Korea", "Seoul", "首尔"] },
  ];

  // ================= 开关选项（手动维护） =================
  let options = {
    ipv6: true,                // IPv6 总开关：false 时全局/DNS/TUN/fake-ip 的 v6 全部关闭（本地无 v6 时可关，省电防直连 v6 目标卡住）
    ipVersion: "ipv4-prefer",  // 节点连接 IP 版本：ipv4-prefer / ipv6-prefer / ipv4 / ipv6 / dual
    tunStack: "mips",          // TUN 协议栈：mips / mixed / system / gvisor
    tunMtu: 1500,              // TUN MTU，9000 吞吐略好但耗电/兼容性取舍，默认 1500
    tcpConcurrent: true,      // TCP 并发连接，true 更快但费电
    healthInterval: 900,       // 健康检查间隔（秒），越大越省电、故障发现越慢
    healthLazy: true,          // true=组内无流量时不探测（省电）
    urlTestTolerance: 50,      // 自动测速容差（ms）
    generalTestUrl: "http://www.gstatic.com/generate_204",
    // AI 探测端点：注意对机房 IP 可能返回 403，探测失败不完全等价于 AI 不可用
    aiTestUrl: "https://ios.chat.openai.com/public-api/mobile/server_status/v1",
    geoUpdateInterval: 168,    // geo 数据更新间隔（小时）
    ruleSetInterval: 86400,    // 规则集更新间隔（秒）
  };

  // ================= DNS 服务器（手动维护） =================
  let dnsServers = {
    // 海外 DoH（经 DNS 策略组代理查询，#DNS 后缀脚本自动加，不要自己写）
    overseas: ["https://8.8.8.8/dns-query", "https://1.1.1.1/dns-query"],
    // 国内 DoH（加密解析国内域名；末尾 IP 形式兜底，bootstrap 双挂时仍可加密）
    cnDoh: ["https://dns.alidns.com/dns-query", "https://doh.pub/dns-query", "https://223.5.5.5/dns-query"],
    // bootstrap 明文 DNS：仅用于解析 DoH 服务器自身域名，必须是 IP
    bootstrap: ["223.5.5.5", "119.29.29.29"],
  };

  // ================= 规则集（手动维护） =================
  // name 被规则区引用（ADS/AI/STREAM/TELEGRAM_IP/CN_IP 不要改名）；新规则集加一行，
  // 再到规则区加一条 RULE-SET,名字,策略组 即可。type: geosite=域名集 / geoip=IP集
  let ruleProviders = [
    { name: "ADS", type: "geosite", file: "category-ads-all" },
    { name: "AI", type: "geosite", file: "category-ai-!cn" },
    { name: "STREAM", type: "geosite", file: "category-media" },
    { name: "TELEGRAM_IP", type: "geoip", file: "telegram" },
    { name: "CN_IP", type: "geoip", file: "cn" },
  ];

  // ================= 流媒体探测组（手动维护） =================
  // 加一行就多一个隐藏探测组，并自动出现在「🎥 流媒体」组选项最前面
  let streamProbeGroups = [
    { name: "🎥 Netflix自动", url: "https://www.netflix.com/favicon.ico" },
    { name: "🎥 Disney自动", url: "https://www.disneyplus.com/favicon.ico" },
    // { name: "🎥 HBO自动", url: "https://www.max.com/favicon.ico" },
  ];

  // ================= AI 质量评分（手动维护） =================
  // [分数, 匹配正则]：对节点名+服务器域名匹配，命中累加。买了新商家把域名/关键词加进对应档。
  let aiScoreRules = [
    [100, /静态\s*(住宅|家宽)|static\s*residential/i],
    [80, /住宅|家宽|宽带|家庭宽带|residential|星链|starlink/i],
    [60, /(^|[^a-z])(comcast|xfinity|verizon|spectrum|charter|cox|frontier|centurylink|optimum|softbank|biglobe|hinet|chunghwa|seednet|singtel|starhub|unifi|maxis|telstra|optus|rogers|telus|shaw|virginmedia|talktalk|telekom|movistar|kpn|ziggo|telenor|telia|elisa)([^a-z]|$)/i],
    [40, /原生|native|(^|[^a-z])isp([^a-z]|$)/i],
    [20, /专线|iepl|iplc/i],
    [-80, /机房|数据中心|广播|datacenter|data\s*center|hosting|broadcast|(^|[^a-z])(vultr|digitalocean|linode|hetzner|ovh|amazonaws|azure|oraclecloud|aliyun|tencentcloud|bandwagon|dmit|racknerd|buyvm|hostdare|leaseweb|contabo|netcup|scaleway|upcloud|kamatera|hostinger|psychz|quadranet|colocrossing|sharktech|vps|cloud)([^a-z]|$)/i]
  ];
  // AI 排除地区：硬排除不被台湾豁免覆盖；软排除可被台湾豁免（含台湾字样的节点放行）
  let aiHardExcludeKw = ["香港", "HK", "Hong Kong", "HongKong", "澳门", "Macau", "俄罗斯", "RU", "Russia"];
  let aiSoftExcludeKw = ["中国", "China", "CN", "回国", "Domestic"];
  // AI 地区友好度排序（同分时靠前地区优先；名字须与 regions 里的组名对应）
  let aiPriorityRegions = ["美国", "日本", "新加坡", "台湾", "德国"];

  // ================= 信息节点过滤词（手动维护） =================
  // substring：名字里出现就判信息节点；ambiguous：仅开头或紧跟冒号时才判（防误杀正常节点）
  let infoNodeKeywords = {
    substring: ["剩余流量", "套餐到期", "距离下次", "expire", "traffic"],
    ambiguous: ["官网", "地址", "重置", "过期", "维护", "故障", "下线", "测试"],
  };

  // ================= fake-ip 白名单域名（手动维护） =================
  // 这些域名返回真实 IP 不走 fake-ip（推送/物联网等需要真实 IP 的服务），DNS 与嗅探两处自动同步
  let fakeIpWhitelist = ["push.apple.com", "mijia.iot.mi.com"];

  // ================= 拦截名单（手动维护） =================
  // 浏览器/应用自带 DoH 域名：拦截后强制回落本地 DNS，防泄露/绕过分流。某 App 异常时从这里删掉对应域名
  let dohBlockList = [
    "dns.google", "cloudflare-dns.com", "chrome.cloudflare-dns.com", "mozilla.cloudflare-dns.com",
    "security.cloudflare-dns.com", "family.cloudflare-dns.com", "one.one.one.one",
    "dns.quad9.net", "dns9.quad9.net", "dns10.quad9.net", "dns11.quad9.net",
    "doh.opendns.com", "dns.adguard-dns.com", "unfiltered.adguard-dns.com", "family.adguard-dns.com",
    "doh.cleanbrowsing.org", "dns.nextdns.io", "dns.controld.com", "doh.libredns.gr"
  ];
  // WebRTC STUN 域名：静默丢弃防真实 IP 泄露（stun*/turn* 子域名正则在规则区）
  let stunDomainList = [
    "stun.l.google.com", "stun1.l.google.com", "stun2.l.google.com",
    "stun3.l.google.com", "stun4.l.google.com", "stun.cloudflare.com"
  ];


  // ================= 顶部配置校验兜底 =================
  // 手改顶部配置写错格式时回退安全默认值，避免整份配置加载失败
  {
    const d = { ipv6: true, ipVersion: "ipv4-prefer", tunStack: "mips", tunMtu: 1500,
      tcpConcurrent: true, healthInterval: 900, healthLazy: true, urlTestTolerance: 50,
      generalTestUrl: "http://www.gstatic.com/generate_204",
      aiTestUrl: "https://ios.chat.openai.com/public-api/mobile/server_status/v1",
      geoUpdateInterval: 168, ruleSetInterval: 86400 };
    options = (options && typeof options === "object") ? options : {};
    for (const k of Object.keys(d)) if (options[k] === undefined) options[k] = d[k];
    if (!["ipv4-prefer", "ipv6-prefer", "ipv4", "ipv6", "dual"].includes(options.ipVersion)) options.ipVersion = d.ipVersion;
    if (!["mips", "mixed", "system", "gvisor"].includes(options.tunStack)) options.tunStack = d.tunStack;
    for (const k of ["tunMtu", "healthInterval", "urlTestTolerance", "geoUpdateInterval", "ruleSetInterval"]) {
      const n = Number(options[k]);
      options[k] = Number.isFinite(n) && n > 0 ? n : d[k];
    }
    for (const k of ["ipv6", "tcpConcurrent", "healthLazy"])
      if (typeof options[k] !== "boolean") options[k] = d[k];
    for (const k of ["generalTestUrl", "aiTestUrl"])
      if (typeof options[k] !== "string" || !/^https?:\/\//.test(options[k])) options[k] = d[k];
    const strList = (v, fb) => (Array.isArray(v) && v.some((x) => typeof x === "string" && x.trim()))
      ? v.filter((x) => typeof x === "string" && x.trim()) : fb;
    dnsServers = (dnsServers && typeof dnsServers === "object") ? dnsServers : {};
    const cleanDoH = (list, fb) => {
      const cleaned = strList(list, fb).map((x) => x.trim().replace(/#.*$/, ""))
        .filter((x) => /^https?:\/\/[^\s]+$/.test(x));
      return cleaned.length ? cleaned : fb;
    };
    dnsServers.overseas = cleanDoH(dnsServers.overseas, ["https://8.8.8.8/dns-query", "https://1.1.1.1/dns-query"]);
    dnsServers.cnDoh = cleanDoH(dnsServers.cnDoh, ["https://dns.alidns.com/dns-query"]);
    const isIpLiteral = (x) => /^(\d{1,3}\.){3}\d{1,3}$/.test(x) || /^[0-9a-f]*:[0-9a-f:]+$/i.test(x);
    dnsServers.bootstrap = strList(dnsServers.bootstrap, ["223.5.5.5"]).filter(isIpLiteral);
    if (!dnsServers.bootstrap.length) dnsServers.bootstrap = ["223.5.5.5"];
    regions = (Array.isArray(regions) ? regions : [])
      .map((r) => r && ({ ...r, kw: Array.isArray(r.kw) ? r.kw.filter((k) => typeof k === "string" && k.trim()) : [] }))
      .filter((r) => r && typeof r.group === "string" && r.group.trim() &&
        typeof r.speed === "string" && r.speed.trim() && r.kw.length);
    streamProbeGroups = (Array.isArray(streamProbeGroups) ? streamProbeGroups : []).filter((g) =>
      g && typeof g.name === "string" && g.name.trim() && !/[,\r\n]/.test(g.name) &&
      typeof g.url === "string" && /^https?:\/\//.test(g.url));
    aiScoreRules = (Array.isArray(aiScoreRules) ? aiScoreRules : []).filter((r) =>
      Array.isArray(r) && typeof r[0] === "number" && r[1] instanceof RegExp &&
      !r[1].global && !r[1].sticky);
    aiHardExcludeKw = strList(aiHardExcludeKw, []);
    aiSoftExcludeKw = strList(aiSoftExcludeKw, []);
    aiPriorityRegions = strList(aiPriorityRegions, []);
    infoNodeKeywords = (infoNodeKeywords && typeof infoNodeKeywords === "object") ? infoNodeKeywords : {};
    infoNodeKeywords.substring = strList(infoNodeKeywords.substring, []);
    infoNodeKeywords.ambiguous = strList(infoNodeKeywords.ambiguous, []);
    // 规则区引用的规则集缺失时自动补回，避免删了提供者却留着 RULE-SET 引用让内核报错。
    // 注意：此列表与顶部 ruleProviders 默认值同步维护；独立硬编码是为了保证
    // 用户删掉顶部必需规则集时仍能补回，不要为了去重合并两处
    const requiredProviders = [
      { name: "ADS", type: "geosite", file: "category-ads-all" },
      { name: "AI", type: "geosite", file: "category-ai-!cn" },
      { name: "STREAM", type: "geosite", file: "category-media" },
      { name: "TELEGRAM_IP", type: "geoip", file: "telegram" },
      { name: "CN_IP", type: "geoip", file: "cn" },
    ];
    const seenProvider = new Set();
    ruleProviders = (Array.isArray(ruleProviders) ? ruleProviders : []).filter((r) => {
      if (!r || typeof r.name !== "string" || !r.name.trim() || typeof r.file !== "string" || !r.file.trim()) return false;
      if (seenProvider.has(r.name)) return false;
      seenProvider.add(r.name);
      return true;
    });
    requiredProviders.forEach((r) => { if (!seenProvider.has(r.name)) ruleProviders.push(r); });
  }

  // 固定策略组名 + 内置策略：预先占位，防止节点改名后与组名撞名
  const builtinPolicies = ["DIRECT", "REJECT", "PASS"];
  const coreFixedNames = [
    "DNS", "🌍 总出口", "👋 手动切换", "🔗 链式落地", "🔀 链式中转", "🚀 链式前置",
    "♻️ 自动选择", "🔯 故障转移", "🎬 视频广告", "🎥 流媒体",
    "🤖 AI 自动降级", "🤖 智能 AI", "🐟 漏网之鱼",
    "🌐 其他地区", "⚡️ 🌐 其他 - 自动测速"
  ];
  // 组名冲突过滤（须在 fixedGroupNames 构建前）：探测组让位于固定组与地区组，
  // 地区组让位于固定组与已保留探测组，避免重复 proxy-groups 或误杀核心组
  {
    const coreFixed = new Set(coreFixedNames);
    const regionNames = new Set(regions.flatMap((r) => [r.group, r.speed]));
    const seenProbe = new Set();
    streamProbeGroups = streamProbeGroups.filter((g) => {
      if (builtinPolicies.includes(g.name) || coreFixed.has(g.name) || regionNames.has(g.name) || seenProbe.has(g.name)) return false;
      seenProbe.add(g.name);
      return true;
    });
    const seenRegion = new Set([...builtinPolicies, ...coreFixedNames, ...streamProbeGroups.map((g) => g.name)]);
    regions = regions.filter((r) => {
      if (seenRegion.has(r.group) || seenRegion.has(r.speed) || r.group === r.speed) return false;
      seenRegion.add(r.group);
      seenRegion.add(r.speed);
      return true;
    });
  }

  const fixedGroupNames = [...coreFixedNames, ...streamProbeGroups.map((g) => g.name)];

  // ================= 1.1 自定义区输入校验 =================
  // 修复：手写域名带空格/大写/+./*. 前缀或写错格式时，原样拼进规则会让内核整份配置加载失败；
  // 这里统一规范化（去空格、转小写、去前缀）并丢弃非法条目、去重。
  // 修复：同一域名同时出现在直连/分流组时规则与 DNS policy 优先级不一致，
  // 按 直连 > 分流组（排前组优先）只保留一处。
  // 修复：分流组名为空、含逗号/换行、与固定组重名或彼此重名时丢弃该组，避免生成非法规则/重名组。
  const normalizeDomain = (d) => {
    if (typeof d !== "string") return null;
    const s = d.trim().toLowerCase().replace(/^(\+\.|\*\.)/, "").replace(/\.$/, "");
    return /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(s) ? s : null;
  };
  const sanitizeDomains = (list, exclude) => [...new Set(
    (Array.isArray(list) ? list : []).map(normalizeDomain).filter((d) => d && !exclude.has(d))
  )];
  customDirectList = sanitizeDomains(customDirectList, new Set());
  adWhitelist = sanitizeDomains(adWhitelist, new Set());
  aiDomainList = sanitizeDomains(aiDomainList, new Set(customDirectList));
  streamDomainList = sanitizeDomains(streamDomainList, new Set([...customDirectList, ...aiDomainList]));
  fakeIpWhitelist = sanitizeDomains(fakeIpWhitelist, new Set());
  dohBlockList = sanitizeDomains(dohBlockList, new Set());
  stunDomainList = sanitizeDomains(stunDomainList, new Set());
  {
    const seenDomains = new Set([...customDirectList, ...aiDomainList]);
    const seenGroupNames = new Set([...builtinPolicies, ...fixedGroupNames,
      ...regions.flatMap((r) => [r.group, r.speed])]);
    customRouteGroups = (Array.isArray(customRouteGroups) ? customRouteGroups : [])
      .filter((g) => {
        if (!g || typeof g.name !== "string") return false;
        const name = g.name.trim();
        if (!name || /[,\r\n]/.test(name) || seenGroupNames.has(name)) return false;
        seenGroupNames.add(name);
        return true;
      })
      .map((g) => {
        const domains = sanitizeDomains(g.domains, seenDomains);
        domains.forEach((d) => seenDomains.add(d));
        return { name: g.name.trim(), domains };
      });
  }
  fixedGroupNames.push(...customRouteGroups.map((g) => g.name));

  // ================= 2. 关键词匹配（正则预编译缓存 + 三字母机场代码变体） =================
  // 修复：HKG/TWN/JPN/SGP/USA/DEU/RUS 等常见命名现在能正确命中地区
  // 修复：CN2 / CN-2 / CN 2 统一视为线路标签，不判定为中国节点
  const boundaryPatterns = {
    us: "us(?:a)?", de: "de(?:u)?", hk: "hk(?:g)?", tw: "tw(?:n)?",
    jp: "jp(?:n)?", sg: "sg(?:p)?", ru: "ru(?:s)?", cn: "cn(?![- ]?2)", isp: "isp"
  };
  const regexCache = new Map();
  const lowerCache = new Map(); // 节点名小写缓存，避免同一名字被反复 toLowerCase
  const matchKeywords = (name, kws) => kws.some((k) => {
    const lower = k.toLowerCase();
    let re = regexCache.get(lower);
    if (re === undefined) {
      const b = boundaryPatterns[lower];
      re = b ? new RegExp("(^|[^a-z])" + b + "($|[^a-z])", "i") : null;
      regexCache.set(lower, re);
    }
    if (re) return re.test(name);
    let nameLower = lowerCache.get(name);
    if (nameLower === undefined) { nameLower = name.toLowerCase(); lowerCache.set(name, nameLower); }
    return nameLower.includes(lower);
  });

  // ================= 3. 节点清洗 =================
  const rawProxies = Array.isArray(config.proxies) ? config.proxies : [];
  const infoSubstring = infoNodeKeywords.substring;
  const infoAmbiguous = infoNodeKeywords.ambiguous;
  const isInfoNode = (name) => {
    const lower = name.toLowerCase();
    if (infoSubstring.some((k) => lower.includes(k))) return true;
    const trimmed = name.trim();
    // 修复：歧义词在开头时要求紧跟分隔符，避免"故障转移-美国"这类正常节点被误杀
    return infoAmbiguous.some((k) =>
      trimmed === k ||
      (trimmed.startsWith(k) && "：: \t-|/·【[（(".includes(trimmed[k.length])) ||
      name.includes(k + "：") || name.includes(k + ":")
    );
  };
  // 修复：无 type 的条目不是合法节点，留着会让内核整份配置加载失败，直接过滤
  // 浅拷贝：宿主可能传入冻结对象（严格模式赋值抛错），也不应原地改宿主的 config
  const validProxies = rawProxies.filter(
    (p) => p && !Array.isArray(p) && typeof p.name === "string" && p.name.trim() &&
      typeof p.type === "string" && p.type.trim() && !isInfoNode(p.name)
  ).map((p) => ({ ...p }));

  // 修复：已带 [type] 标签时不重复追加，脚本重复执行保持幂等
  const tagProtocol = (p) => {
    if (!p.type) return p.name;
    const base = p.name.replace(/\s+#\d+$/, "");
    return base.endsWith(`[${p.type}]`) ? p.name : `${base} [${p.type}]${p.name.slice(base.length)}`;
  };
  const relayNodes = [], normalNodes = [], existingTransit = [];
  const usedNames = new Set([...builtinPolicies, ...fixedGroupNames, ...regions.flatMap((r) => [r.group, r.speed])]);
  const makeUnique = (n) => {
    if (!usedNames.has(n)) { usedNames.add(n); return n; }
    let i = 2;
    while (usedNames.has(n + " #" + i)) i++;
    const final = n + " #" + i;
    usedNames.add(final);
    return final;
  };

  const relayMarker = /链式代理|链式落地/;
  const renameMap = new Map(); // 旧名 -> 新名，用于修正订阅原有的 dialer-proxy 引用
  // 修复：多个节点同旧名时引用本身有歧义，不登记映射，dialer 回退统一前置组
  const oldNameCount = new Map();
  validProxies.forEach((p) => { const n = p.name.trim(); oldNameCount.set(n, (oldNameCount.get(n) || 0) + 1); });
  validProxies.forEach((p) => {
    p["ip-version"] = options.ipVersion; // 节点连接 IP 版本，顶部 options 可调
    if (p["udp"] === undefined) p["udp"] = true;
    const oldName = p.name.trim();
    p.name = oldName;
    // 脚本重复执行时，已生成的中转克隆原样保留，不当落地节点重命名、也不再克隆
    if (p.name.startsWith("🔀 中转 - ") && p["dialer-proxy"]) {
      p.name = makeUnique(p.name);
      existingTransit.push(p.name);
      if (oldNameCount.get(oldName) === 1) renameMap.set(oldName, p.name);
      return;
    }
    const isRelayByName = relayMarker.test(p.name);
    if (isRelayByName || p["dialer-proxy"]) {
      let cleanName = p.name;
      ["链式代理 - ", "链式落地 - ", "落地 - "].forEach((pre) => {
        if (cleanName.includes(pre)) cleanName = cleanName.split(pre).pop();
      });
      cleanName = cleanName.replace("手动节点 - ", "");
      p.name = makeUnique("🔗 链式落地 - " + tagProtocol({ ...p, name: cleanName.trim() }));
      if (!isRelayByName && p["dialer-proxy"]) {
        // 修复：订阅自带 dialer-proxy 的节点保留原链式语义，改名后再重映射
        p._originalDialer = p["dialer-proxy"];
      } else {
        // 落地经中转组拨号：中转组默认选「🚀 链式前置」即跳过中转（前置→落地），
        // 需要时在中转组选一个节点，链路变前置→中转→落地
        p["dialer-proxy"] = "🔀 链式中转";
      }
      relayNodes.push(p.name);
    } else {
      p.name = makeUnique(tagProtocol(p));
      normalNodes.push(p.name);
    }
    if (oldNameCount.get(oldName) === 1) renameMap.set(oldName, p.name);
  });
  // 第二遍：把原有 dialer-proxy 指向重映射到改名后的节点
  // 目标缺失 / 指向自身 / 指向另一个链式节点（可能成环）时，回退到统一前置组
  const relaySet = new Set(relayNodes);
  // dialer-proxy 指向策略组是合法的级联配置，保留原样；但只认成员不含落地节点的组，
  // 否则落地 -> 总出口 -> 链式落地 -> 落地 成环，内核报 proxy loop。
  // 安全集合：自动选择/故障转移/链式前置/链式中转（成员均为普通节点或中转克隆）
  // + 有匹配节点的地区组 + 其他地区组
  const activeRegionNames = regions
    .filter((r) => normalNodes.some((n) => matchKeywords(n, r.kw)))
    .flatMap((r) => [r.group, r.speed]);
  const validGroupSet = new Set(["♻️ 自动选择", "🔯 故障转移", "🚀 链式前置", "🔀 链式中转",
    ...activeRegionNames]);
  if (normalNodes.some((n) => !matchKeywords(n, regions.flatMap((r) => r.kw)))) {
    validGroupSet.add("🌐 其他地区");
    validGroupSet.add("⚡️ 🌐 其他 - 自动测速");
  }
  validProxies.forEach((p) => {
    if (p._originalDialer !== undefined) {
      const origDialer = typeof p._originalDialer === "string" ? p._originalDialer.trim() : p._originalDialer;
      const mapped = renameMap.get(origDialer);
      // 修复：订阅显式写 dialer-proxy: DIRECT 时保留原语义，不改成统一前置
      p["dialer-proxy"] = origDialer === "DIRECT" ? "DIRECT"
        : validGroupSet.has(origDialer) ? origDialer
        : (mapped && mapped !== p.name && !relaySet.has(mapped)) ? mapped : "🔀 链式中转";
      delete p._originalDialer;
    }
  });
  // 中转克隆：每个普通节点克隆一份并经前置组拨号，供「🔀 链式中转」组选择；
  // 原节点不受影响，平时仍可单独直连使用。无落地节点时不生成，避免节点列表翻倍。
  const transitNodes = [...existingTransit];
  if (relayNodes.length) {
    const byName = new Map(validProxies.map((p) => [p.name, p]));
    normalNodes.forEach((name) => {
      if (existingTransit.includes("🔀 中转 - " + name)) return;
      const src = byName.get(name);
      if (!src) return;
      const clone = { ...src, name: makeUnique("🔀 中转 - " + name), "dialer-proxy": "🚀 链式前置" };
      delete clone._originalDialer;
      transitNodes.push(clone.name);
      validProxies.push(clone);
    });
  }
  config.proxies = validProxies;

  const allNormal = normalNodes.length ? normalNodes : ["DIRECT"];
  const hasRelay = relayNodes.length > 0;
  // UDP 系节点检测：Hysteria/Hysteria2/TUIC 服务器监听 UDP（常见 UDP 443），
  // 订阅里存在这类节点时自动跳过 QUIC 拦截规则，避免断节点
  const hasUdpNodes = validProxies.some((p) => ["hysteria", "hysteria2", "tuic"].includes(String(p.type || "").toLowerCase()));

  // ================= 4. 地区分组 =================
  const generalTestUrl = options.generalTestUrl;
  const aiTestUrl = options.aiTestUrl;
  const builtinSet = new Set(builtinPolicies);
  // 组内成员去重（空订阅时 allNormal 的 DIRECT 与显式 DIRECT 会重复，重复成员可能让内核报错）
  const dedupe = (arr) => [...new Set(arr)];
  const createSelectGroup = (name, proxies) => ({ name, type: "select", proxies: dedupe(proxies), "interrupt-exist-connections": false });
  // 测速间隔/lazy 由顶部 options 控制（省电）；expected-status 显式声明，消除内核版本默认值差异
  const createTestGroup = (name, type, proxies, hidden = false, customUrl = generalTestUrl, extra = {}) => {
    proxies = dedupe(proxies);
    if (!proxies.length) proxies = ["DIRECT"]; // 空成员组会让内核报错，兜底 DIRECT
    // 修复：成员只剩内置策略（空订阅兜底 DIRECT）时降级为 select，避免内核对纯内置策略测速组报错
    if (proxies.every((p) => builtinSet.has(p))) {
      return { name, type: "select", proxies, hidden, "interrupt-exist-connections": false };
    }
    return {
      name, type, proxies, hidden, url: customUrl, interval: options.healthInterval, lazy: options.healthLazy,
      "expected-status": "200-299",
      ...(type === "url-test" ? { tolerance: options.urlTestTolerance } : {}),
      "interrupt-exist-connections": false,
      ...extra
    };
  };

  const activeRegionGroups = [], regionGroupObjects = [], allKnownKw = [];
  // 修复：无普通节点时 allNormal 是 DIRECT 兜底，不再生成只含 DIRECT 的地区/其他组
  const hasNormalNodes = normalNodes.length > 0;
  regions.forEach(({ group, speed, kw }) => {
    allKnownKw.push(...kw);
    const matched = hasNormalNodes ? allNormal.filter((n) => matchKeywords(n, kw)) : [];
    if (matched.length) {
      activeRegionGroups.push(group);
      regionGroupObjects.push(createSelectGroup(group, [speed, ...matched]));
      regionGroupObjects.push(createTestGroup(speed, "url-test", matched, true));
    }
  });
  const otherNodes = hasNormalNodes ? allNormal.filter((n) => !matchKeywords(n, allKnownKw)) : [];
  if (otherNodes.length) {
    activeRegionGroups.push("🌐 其他地区");
    regionGroupObjects.push(createSelectGroup("🌐 其他地区", ["⚡️ 🌐 其他 - 自动测速", ...otherNodes]));
    regionGroupObjects.push(createTestGroup("⚡️ 🌐 其他 - 自动测速", "url-test", otherNodes, true));
  }

  // ================= 5. AI 质量池 =================
  // AI 质量评分：覆写阶段无法逐节点实测落地 IP（需 Sub-Store+HTTP-META 在订阅层检测打标），
  // 这里用名字 + 服务器域名双信号估算：静态住宅 > 家宽/星链 > 运营商域名 > 原生 > 专线 > 普通 > 机房/广播。
  // 服务器域名是名字之外的真实信号：comcast/softbank/hinet 等运营商域名多为家宽落地，
  // vultr/hetzner/dmit 等机房商家域名基本是数据中心 IP。
  const aiServerByName = new Map(validProxies.map((p) => [p.name, String(p.server || "")]));
  const aiQualityScore = (name) => {
    const haystack = name + " " + (aiServerByName.get(name) || "");
    let score = 0;
    for (const [points, re] of aiScoreRules) if (re.test(haystack)) score += points;
    return score;
  };
  // 地区 AI 友好度排序：直接复用 regions 的关键词，不再重复维护一份美国列表
  const regionKw = (g) => (regions.find((r) => r.group.includes(g)) || { kw: [] }).kw;
  const aiPriorityOrder = aiPriorityRegions.map(regionKw).filter((kws) => kws.length);
  const getAiRank = (name) => {
    const idx = aiPriorityOrder.findIndex((kws) => matchKeywords(name, kws));
    return idx === -1 ? 99 : idx;
  };
  // 排序：质量分降序 > 地区友好度 > 名字（确定性），预计算避免比较器里反复匹配
  const byQuality = (arr) => {
    const scores = new Map(arr.map((n) => [n, aiQualityScore(n)]));
    const ranks = new Map(arr.map((n) => [n, getAiRank(n)]));
    return [...arr].sort((a, b) =>
      scores.get(b) - scores.get(a) || ranks.get(a) - ranks.get(b) || a.localeCompare(b));
  };
  // 台湾豁免：含 台湾/TW/Taiwan 的节点不因 "中国"/"CN"/"China" 被误排除，
  // 但修复：同时含香港/澳门/俄罗斯的节点仍排除（如"台湾 TW 香港中转"）
  const taiwanKw = ["台湾", "TW", "Taiwan", "Taipei"];
  // 候选含链式落地节点：家宽/原生落地正是 AI 最想要的出口，自动降级应能选中
  const aiCandidateNodes = [...relayNodes, ...allNormal].filter((n) => {
    if (matchKeywords(n, aiHardExcludeKw)) return false;
    if (matchKeywords(n, taiwanKw)) return true;
    return !matchKeywords(n, aiSoftExcludeKw);
  });
  const aiPool = aiCandidateNodes.length ? aiCandidateNodes : [...relayNodes, ...allNormal];
  // 单池质量序：全部 AI 候选按质量分排序（家宽/运营商 > 原生/专线 > 普通/机房），
  // 一个隐藏 fallback 组按序探测 AI 端点，选第一个能通过的最高质量节点，
  // 探测被拒（403 等）自动跳过；无家宽时自然降级到池中质量最高的可用 IP。
  // 相比 url-test 选最快，出口 IP 更稳定，不易触发 AI 风控。
  // lazy:true 仅 AI 组有流量时探测，闲置不唤醒射频，手机省电；间隔 900s。
  // 界面上只显示「🤖 智能 AI」一个组，自动降级组隐藏。
  const aiCascadeName = "🤖 AI 自动降级";
  const aiCascadeGroup = createTestGroup(
    aiCascadeName, "fallback", byQuality(aiPool), true, aiTestUrl,
    { "max-failed-times": 3, interval: options.healthInterval, lazy: options.healthLazy }
  );

  
  // ================= 6. 全局：低开销优先 =================
  config["mode"] = "rule";
  config["log-level"] = "warning";
  config["ipv6"] = options.ipv6;
  config["tcp-concurrent"] = options.tcpConcurrent;
  config["unified-delay"] = true;
  config["find-process-mode"] = "off";
  config["global-client-fingerprint"] = "chrome";
  // 安全修复：订阅自带的 allow-lan/bind-address 会把代理端口无鉴权暴露给局域网，强制关闭
  // （客户端 UI 里手动开启的局域网共享由客户端在覆写后另行设置，不受影响）
  config["allow-lan"] = false;
  delete config["bind-address"];
  // 安全修复：external-controller 只保留环回地址；通配/LAN IP/非法值一律锁定 127.0.0.1 并尽量保留原端口
  {
    const ec = typeof config["external-controller"] === "string" ? config["external-controller"].trim() : "";
    const m = ec.match(/^(?:\[([^\]]+)\]|([^:]*))(?::(\d{1,5}))?$/);
    const host = m ? (m[1] || m[2] || "") : "";
    const portOk = !!(m && m[3] && +m[3] >= 1 && +m[3] <= 65535);
    const port = portOk ? m[3] : "9090";
    const hostOk = ["127.0.0.1", "localhost", "::1"].includes(host.toLowerCase());
    if (!hostOk || !portOk) config["external-controller"] = "127.0.0.1:" + port;
    // 订阅自带的 TLS 控制器同理：非环回或端口非法直接移除，避免绕过上面的锁定
    const ect = typeof config["external-controller-tls"] === "string" ? config["external-controller-tls"].trim() : "";
    const ectm = ect.match(/^(127\.0\.0\.1|localhost|\[::1\])(?::(\d{1,5}))?$/i);
    if (ect && !(ectm && ectm[2] && +ectm[2] >= 1 && +ectm[2] <= 65535)) {
      delete config["external-controller-tls"];
    }
  }
  config["profile"] = Object.assign({}, config.profile, { "store-selected": true, "store-fake-ip": true });
  config["tun"] = Object.assign({}, config.tun, {
    enable: true,
    stack: options.tunStack,
    mtu: options.tunMtu,
    "auto-route": true,
    "auto-redirect": true, // 仅 Linux/OpenWrt 生效，其他平台忽略
    "auto-detect-interface": true,
    "strict-route": true,
    "dns-hijack": ["any:53", "tcp://any:53"],
    // 完全锥形 NAT，游戏联机/语音/P2P 打洞友好
    "endpoint-independent-nat": true,
    "inet4-address": ["172.19.0.1/30"],
    ...(options.ipv6 ? { "inet6-address": ["fdfe:dcba:9876::1/126"] } : {}),
    "route-address": options.ipv6
      ? ["0.0.0.0/1", "128.0.0.0/1", "::/1", "8000::/1"]
      : ["0.0.0.0/1", "128.0.0.0/1"]
  });
  if (!options.ipv6) delete config["tun"]["inet6-address"];
  const geoxBase = "https://fastly.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/";
  config["geox-url"] = {
    geoip: geoxBase + "geoip.dat",
    geosite: geoxBase + "geosite.dat",
    mmdb: geoxBase + "country.mmdb"
  };
  config["geo-auto-update"] = true;
  config["geo-update-interval"] = options.geoUpdateInterval;
  config["sniffer"] = {
    enable: true, "force-dns-mapping": false, "parse-pure-ip": true, "override-destination": false,
    // 开启 HTTP/TLS 嗅探提取域名供规则匹配，目标 IP 交由顶层 override-destination: false 统一保护
    sniff: {
      TLS: { ports: [443, 8443] }, HTTP: { ports: [80, "8080-8880"] },
      // 有 UDP 系节点时 QUIC 不拦截，嗅探 QUIC 域名供规则匹配；无 UDP 节点时 QUIC 已被规则丢弃无需嗅探
      ...(hasUdpNodes ? { QUIC: { ports: [443] } } : {})
    },
    "skip-domain": [...fakeIpWhitelist.map((d) => "+." + d), ...customDirectList.map((d) => "+." + d)],
    "skip-dst-address": [
      "127.0.0.0/8", "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16",
      "169.254.0.0/16", "100.64.0.0/10",
      "0.0.0.0/8",
      "224.0.0.0/4",
      "::1/128", "fc00::/7", "fe80::/10",
      "ff00::/8"
    ]
  };

  // ================= 7. DNS =================
  // DoH 末尾 "#DNS" 表示通过下方策略组 "DNS" 发起查询，不可删除该组；服务器名单在顶部 dnsServers
  const overseasDns = [...new Set(dnsServers.overseas.slice(0, 2).map((x) => x + "#DNS"))];
  const cnDns = dnsServers.bootstrap;
  const cnDoh = dnsServers.cnDoh;
  config["dns"] = {
    enable: true, ipv6: options.ipv6,
    "prefer-h3": false,
    "cache-algorithm": "arc",
    "enhanced-mode": "fake-ip", "fake-ip-range": "198.18.0.1/16",
    // 修复：ipv6 已开启但未设 fake-ip-range6 时 AAAA 不走 fake-ip 映射，补上与 TUN inet6 同段的范围
    ...(options.ipv6 ? { "fake-ip-range6": "fdfe:dcba:9876::1/64" } : {}),
    "fake-ip-filter-mode": "blacklist",
    "fake-ip-filter": [
      "geosite:private", "geosite:category-ntp", "*.lan", "*.local", "localhost",
      "*.arpa", "*.cn", "geosite:geolocation-cn", "geosite:cn", ...fakeIpWhitelist.map((d) => "+." + d),
      ...customDirectList.map((d) => "+." + d)
    ],
    "use-hosts": true, "use-system-hosts": true, "respect-rules": true,
    "default-nameserver": cnDns,
    // 安全优化：节点域名解析只走加密 DoH（含 IP 形式兜底），去掉明文 53 兜底防节点域名泄露给运营商
    "proxy-server-nameserver": cnDoh,
    // 安全修复：直连出口解析也用加密 DoH，不再有明文查询；
    // follow-policy 保持 true：命中下方 policy 的域名优先按 policy 解析
    "direct-nameserver": cnDoh,
    "direct-nameserver-follow-policy": true,
    nameserver: [...overseasDns],
    "nameserver-policy": {
      // 安全修复：私有/内网域名走系统解析，不再发给公网 DoH 泄露内网命名
      "geosite:private": ["system"],
      "geosite:geolocation-cn": cnDoh,
      "geosite:cn": cnDoh,
      ...Object.fromEntries(customDirectList.map((d) => ["+." + d, cnDoh])),
      // 自定义分流域名固定走境外 DoH（经代理、加密）——
      // 即使把某个自定义分流组切到 DIRECT，解析也不会落到国内 DNS（防泄露/防污染）
      ...Object.fromEntries(customRouteGroups.flatMap((g) => g.domains.map((d) => ["+." + d, [...overseasDns]]))),
      // AI 域名固定走境外 DoH，防污染且与 AI 出口一致
      ...Object.fromEntries(aiDomainList.map((d) => ["+." + d, [...overseasDns]])),
      ...Object.fromEntries(streamDomainList.map((d) => ["+." + d, [...overseasDns]])),
      "+.googleapis.com": [...overseasDns],
      "+.gstatic.com": [...overseasDns],
      // "+.netflix.com": ["5.5.5.5#🌍 总出口"],
      // "+.nflxvideo.net": ["5.5.5.5#🌍 总出口"],
      // "+.nflximg.net": ["5.5.5.5#🌍 总出口"],
      // "+.nflxext.com": ["5.5.5.5#🌍 总出口"],
    }
  };

  // ================= 8. 策略组 =================
  const aiRegionGroups = activeRegionGroups.filter((g) => !g.includes("香港"));
  const relayEntry = hasRelay ? ["🔗 链式落地"] : [];
  const aiSelectList = [
    aiCascadeName, "👋 手动切换", ...relayEntry, ...aiRegionGroups,
    ...(aiCandidateNodes.length ? aiCandidateNodes : allNormal)
  ];
  const appSelectList = ["♻️ 自动选择", "👋 手动切换", ...relayEntry, ...activeRegionGroups, ...allNormal, "DIRECT"];
  const relayGroups = hasRelay ? [
    createSelectGroup("🔗 链式落地", relayNodes),
    // 中转组默认选前置组=不走中转；选克隆节点则前置→中转→落地
    createSelectGroup("🔀 链式中转", ["🚀 链式前置", ...transitNodes]),
    createSelectGroup("🚀 链式前置", ["♻️ 自动选择", ...activeRegionGroups, ...normalNodes, "DIRECT"])
  ] : [];
  config["proxy-groups"] = [
    // 安全修复：DNS 组由隐藏 url-test 改为可见 select，默认跟随自动选择；
    // 手动把总出口切到某地区时，可把 DNS 组也切到同一地区，保证 DNS 出口与浏览出口一致
    // 修复：DNS 组补 DIRECT 兜底选项（默认仍跟随自动选择），节点全挂时可手动切直连 DoH 恢复解析
    createSelectGroup("DNS", ["♻️ 自动选择", "🔯 故障转移", ...activeRegionGroups, ...allNormal, "DIRECT"]),
    createSelectGroup("🌍 总出口", ["♻️ 自动选择", "🔯 故障转移", "👋 手动切换", ...relayEntry, ...activeRegionGroups, "DIRECT"]),
    createSelectGroup("👋 手动切换", [...relayEntry, ...allNormal]),
    ...relayGroups,
    // 自定义分流组：按配置数组自动生成、常驻显示；默认跟随总出口，
    // 每组可独立切成 自动/故障转移/手动/链式落地/地区/单个节点/直连；域名列表为空的组不接管任何流量
    ...customRouteGroups.map((g) =>
      createSelectGroup(g.name, ["🌍 总出口", "♻️ 自动选择", "🔯 故障转移", "👋 手动切换", ...relayEntry, ...activeRegionGroups, ...allNormal, "DIRECT"])
    ),
    createTestGroup("♻️ 自动选择", "url-test", allNormal, false),
    createTestGroup("🔯 故障转移", "fallback", allNormal, false),
    // 修复：默认 REJECT，广告拦截开箱即用；想放行广告可手动切 DIRECT
    createSelectGroup("🎬 视频广告", ["REJECT", "DIRECT"]),
    // 流媒体解锁探测（省电版）：隐藏 url-test 组，lazy 仅看视频时探测；名单在顶部 streamProbeGroups
    // 状态码判断为近似解锁检测（Disney 403 较准，Netflix 为可达性近似），不保证解锁
    ...streamProbeGroups.map((g) => createTestGroup(g.name, "url-test", [...relayNodes, ...allNormal], true,
      g.url, { "max-failed-times": 3, lazy: options.healthLazy, tolerance: 100 })),
    createSelectGroup("🎥 流媒体", [...streamProbeGroups.map((g) => g.name), ...appSelectList]),
    aiCascadeGroup,
    createSelectGroup("🤖 智能 AI", aiSelectList),
    createSelectGroup("🐟 漏网之鱼", ["🌍 总出口", "♻️ 自动选择", "🔯 故障转移", "👋 手动切换", ...relayEntry, ...activeRegionGroups, "DIRECT"]),
    ...regionGroupObjects
  ];

  // 修复：订阅只用 proxy-providers 提供节点时，原逻辑会把节点全部丢弃、只剩 DIRECT。
  // 此时给核心组挂 use 引用 provider 节点（地区/AI 分组无法预知 provider 节点名，不参与）；
  // proxies 与 providers 并存时不挂 use，避免 provider 里的信息节点/重名节点污染分组。
  {
    const providerNames = (config["proxy-providers"] && typeof config["proxy-providers"] === "object")
      ? Object.keys(config["proxy-providers"]) : [];
    if (providerNames.length && !validProxies.length) {
      config["proxy-groups"].forEach((g) => {
        const probe = streamProbeGroups.find((p) => p.name === g.name);
        if (["♻️ 自动选择", "🔯 故障转移", "👋 手动切换", "🌍 总出口", "DNS",
             "🎥 流媒体", "🤖 智能 AI", "🐟 漏网之鱼"].includes(g.name)
            || probe || g.name === aiCascadeName
            || customRouteGroups.some((c) => c.name === g.name)) {
          g.use = providerNames;
          // 手动切换/AI 组里的 DIRECT 是 allNormal 退化出的占位噪音（普通模式 AI 组无 DIRECT），清掉；
          // 流媒体组的 DIRECT 是有意保留的兜底选项，不动
          if ((g.name === "👋 手动切换" || g.name === "🤖 智能 AI") && Array.isArray(g.proxies)) {
            g.proxies = g.proxies.filter((x) => x !== "DIRECT");
            if (!g.proxies.length) delete g.proxies;
          }
        }
        // 测速/降级组恢复为探测类型（成员来自 provider，不再是纯 DIRECT）
        if (g.name === "♻️ 自动选择" || g.name === "🔯 故障转移" || probe || g.name === aiCascadeName) {
          g.type = (g.name === "🔯 故障转移" || g.name === aiCascadeName) ? "fallback" : "url-test";
          g.url = probe ? probe.url : g.name === aiCascadeName ? aiTestUrl : generalTestUrl;
          g.interval = options.healthInterval;
          g.lazy = options.healthLazy;
          g["expected-status"] = "200-299";
          if (g.type === "url-test") g.tolerance = probe ? 100 : options.urlTestTolerance;
          if (probe || g.name === aiCascadeName) g["max-failed-times"] = 3;
          delete g.proxies; // 只用 provider 节点参与测速/降级，DIRECT 不参与竞争
        }
      });
    }
  }

  // ================= 9. 规则集 =================
  const geositeBase = "https://fastly.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geosite/";
  const geoipBase = "https://fastly.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geoip/";
  const mrs = (base, file, behavior) => ({
    type: "http", format: "mrs", behavior,
    url: base + file + ".mrs", path: "./ruleset/" + file + ".mrs", interval: options.ruleSetInterval,
    // 规则集经总出口下载，避免 jsdelivr 直连被墙/污染导致更新失败；已有缓存时下载失败不影响现有规则
    proxy: "🌍 总出口"
  });
  config["rule-providers"] = Object.fromEntries(ruleProviders.map((r) => [
    r.name, mrs(r.type === "geoip" ? geoipBase : geositeBase, r.file, r.type === "geoip" ? "ipcidr" : "domain")
  ]));

  // ================= 10. 规则 =================
  config["rules"] = [
    // 修复：私网/环回直连排在端口拦截之前，局域网 DoT/STUN/QUIC（如 NAS、本地 DNS）不再被误拦
    "IP-CIDR,127.0.0.0/8,DIRECT,no-resolve",
    "IP-CIDR,10.0.0.0/8,DIRECT,no-resolve",
    "IP-CIDR,172.16.0.0/12,DIRECT,no-resolve",
    "IP-CIDR,192.168.0.0/16,DIRECT,no-resolve",
    "IP-CIDR,100.64.0.0/10,DIRECT,no-resolve",
    "IP-CIDR,169.254.0.0/16,DIRECT,no-resolve",
    "IP-CIDR6,::1/128,DIRECT,no-resolve",
    "IP-CIDR6,fc00::/7,DIRECT,no-resolve",
    "IP-CIDR6,fe80::/10,DIRECT,no-resolve",
    "DOMAIN-SUFFIX,local,DIRECT",
    "DOMAIN-SUFFIX,lan,DIRECT",
    "DOMAIN-SUFFIX,home.arpa,DIRECT",
    "DST-PORT,123,DIRECT", // NTP 校时直连
    // 安全修复：DoT（853）一并拦截，防止应用自带 DoT 直连绕过本地 DNS
    "DST-PORT,853,REJECT-DROP",
    // QUIC（UDP 443）拦截：仅当订阅全是 TCP 系节点时启用，强制回落 TCP/TLS、分流指纹统一；
    // 订阅含 Hysteria/Hysteria2/TUIC（UDP 系）节点时自动跳过，防止断节点。
    // 不想要 QUIC 拦截时直接删除下面这一行即可
    ...(hasUdpNodes ? [] : ["AND,((NETWORK,udp),(DST-PORT,443)),REJECT-DROP"]),
    // WebRTC：STUN 端口静默丢弃（REJECT-DROP 不回 ICMP/RST，探测方更难感知代理存在）
    "DST-PORT,3478,REJECT-DROP",
    "DST-PORT,5349,REJECT-DROP",
    "DST-PORT,19302-19309,REJECT-DROP",
    // 域名拦截(冗余保险,覆盖 Google/Cloudflare 常用 STUN)，名单在顶部 stunDomainList
    ...stunDomainList.map((d) => "DOMAIN-SUFFIX," + d + ",REJECT-DROP"),
    "DOMAIN-REGEX,^stun[0-9]*\\.,REJECT-DROP",
    "DOMAIN-REGEX,^turn[0-9]*\\.,REJECT-DROP",
    // 拦截浏览器/应用自带 DoH，强制回落本地 DNS（防 DNS 泄露/绕过分流）；REJECT 快速失败避免等超时
    ...dohBlockList.map((d) => "DOMAIN," + d + ",REJECT"),
    "DOMAIN-SUFFIX,dns.mullvad.net,REJECT",

    // 广告白名单优先放行（防误伤卡视频），其余广告规则排在自定义直连之前
    ...adWhitelist.map((d) => "DOMAIN-SUFFIX," + d + ",DIRECT"),
    "RULE-SET,ADS,🎬 视频广告",
    ...customDirectList.map((d) => "DOMAIN-SUFFIX," + d + ",DIRECT"),
    // 国内直连规则提前，避免国内音视频域名被 STREAM 截胡。
    // 用 geolocation-cn（比 cn 收录更全，含国内服务/CDN 长尾）减少漏判走代理。
    // 取舍说明：fake-ip 下末尾 GEOIP,CN,no-resolve 对域名连接基本不生效；
    // 去掉 no-resolve 会让未知域名经境外 DoH 解析，国内 CDN 仍可能判不出且增加延迟，
    // 故保留 no-resolve，漏判域名往 customDirectList 补
    "GEOSITE,geolocation-cn,DIRECT",
    "GEOSITE,cn,DIRECT", // 与 geolocation-cn 非严格包含关系，双留防边缘漏判
    "DOMAIN-SUFFIX,cn,DIRECT",
    "RULE-SET,CN_IP,DIRECT,no-resolve",
    // AI 域名列表（顶部 aiDomainList 手动维护）+ AI 规则集兜底
    ...aiDomainList.map((d) => "DOMAIN-SUFFIX," + d + ",🤖 智能 AI"),
    "RULE-SET,AI,🤖 智能 AI",
    // 自定义分流：放在 AI 规则之后、流媒体之前。
    // AI 子域名（gemini/aistudio/notebooklm 等）先被 AI 规则命中，仍走智能 AI；
    // 各分流组按数组顺序生成规则，同一域名出现在多个组时排前的组优先
    ...customRouteGroups.flatMap((g) => g.domains.map((d) => "DOMAIN-SUFFIX," + d + "," + g.name)),
    // 流媒体域名列表（顶部 streamDomainList 手动维护）+ geosite/规则集兜底
    "GEOSITE,twitter,🎥 流媒体",
    "GEOSITE,youtube,🎥 流媒体",
    ...streamDomainList.map((d) => "DOMAIN-SUFFIX," + d + ",🎥 流媒体"),
    "RULE-SET,STREAM,🎥 流媒体",
    // Telegram/GitHub 兜底规则仅在对应自定义组存在时生成，删组不留悬空引用
    ...(customRouteGroups.some((g) => g.name === "🎯 Telegram 分流") ? [
      "GEOSITE,telegram,🎯 Telegram 分流",
      "RULE-SET,TELEGRAM_IP,🎯 Telegram 分流,no-resolve",
    ] : []),
    ...(customRouteGroups.some((g) => g.name === "🎯 GitHub 分流") ? [
      "GEOSITE,github,🎯 GitHub 分流",
    ] : []),
    "GEOIP,CN,DIRECT,no-resolve",
    "MATCH,🐟 漏网之鱼"
  ];
  return config;
};
