# 审计报告：Mihomo/Clash JS 覆写脚本

- 对象：上传的 JS 脚本（508 行），入口 `main(config, profileName)`，无外部依赖，由 Clash/Mihomo 客户端在订阅配置上执行
- 功能：节点清洗/改名、链式落地识别、地区分组、AI 三层分组、全局/TUN/DNS/嗅探设置、策略组、规则集与分流规则生成
- 方法：逐段通读 + Node v24 实际运行回归测试（原版 21 通过 / 20 失败，修复版 41/41 通过）+ 6 种场景结构完整性校验
- 原则：最小修复、保持原接口与业务语义、无关重构一律不做

## 审计总览

脚本整体质量较高：关键词边界正则（HKG/SGP/CN2 等变体）、链式节点防环、空订阅 DIRECT 兜底、UDP 系节点自动跳过 QUIC 拦截、DNS 防泄露设计都已考虑。无 P0。确认问题 16 项（P1×1、P2×7、P3×8），全部已修复并有回归测试覆盖。

## 问题清单（行号为原版）

### P1
1. **订阅可暴露代理/管理端口**（第 6 节，L245-260）
   - 调用链：main → 全局设置。根因：只处理了 external-controller 通配写法，订阅自带的 `allow-lan: true`/`bind-address: *` 原样保留，`external-controller: 192.168.x.x:9090`（LAN IP）也保留，`external-controller-tls` 未处理。
   - 触发：订阅配置带上述字段。影响：局域网内无鉴权使用代理、调用管理 API。
   - 修复：强制 `allow-lan: false` 并删 `bind-address`；controller 只保留环回（127.0.0.1/localhost/::1），其余锁定 127.0.0.1 并保留原端口；非环回的 TLS 控制器移除。客户端 UI 手动开的局域网共享在覆写后设置，不受影响。

### P2
2. **自定义区输入未校验**（L3-53、L70-76）
   - 根因：手写域名带空格/大写/`+.`/`*.` 前缀或格式错误时原样拼进规则与 DNS policy；分流组名含逗号/换行、与固定组重名或彼此重名时生成非法规则/重名组；同一域名在直连/代理/分流组重复时规则与 DNS policy 优先级不一致。
   - 影响：内核整份配置加载失败，或解析与分流不一致（潜在 DNS 泄露）。
   - 修复：域名规范化（去空格/小写/去前缀/去尾点）+ 格式校验 + 去重；跨列表按直连 > 代理 > 分流组（排前优先）只保留一处；非法/重名组丢弃。
3. **proxy-providers 节点被整体丢弃**（第 3/8 节）
   - 根因：只读 `config.proxies`，策略组全量重写且不带 `use`。触发：订阅只用 proxy-providers 提供节点。影响：所有节点消失，只剩 DIRECT。
   - 修复：无 proxies 且有 providers 时，核心组（自动选择/故障转移/手动切换/总出口/DNS）挂 `use`，自动/故障组恢复测速类型。两者并存时不挂，避免信息节点/重名污染（见剩余风险）。
4. **台湾豁免覆盖香港排除、澳门未排除**（L213、L226-229）
   - 根因：含台湾关键词直接放行，不再查香港；排除表无澳门。触发：节点名如「台湾 TW 香港中转」「澳门 Macau」。影响：AI 流量可能落到不支持地区被拒。
   - 修复：拆硬排除（港/澳/俄，不可豁免）与软排除（中国/CN/回国，可被台湾豁免）。
5. **无 type 的无效节点保留**（L112-114）
   - 根因：只校验 name。影响：内核加载整份配置时报错。修复：要求 type 为非空字符串。
6. **重复旧名时 dialer-proxy 指向任意节点**（L129、L153、L159-162）
   - 根因：renameMap 以旧名为键，同名后写覆盖先写。触发：两个同名节点 + 另一节点 dialer 引用该名。影响：链式前置悄悄变成错误节点。
   - 修复：旧名不唯一时不登记映射，回退统一前置组；另保留订阅显式的 `dialer-proxy: DIRECT` 原语义。
7. **重复执行不幂等**（L116 tagProtocol）
   - 根因：无条件追加 `[type]` 标签。触发：客户端对已处理配置再次执行覆写。影响：名字叠加 `[vless] [vless]`，store-selected 失效。
   - 修复：已带同标签时不重复追加。
8. **geosite:private 走公网 DoH**（L330）
   - 根因：私有/内网域名 policy 指向阿里/腾讯 DoH。影响：内网命名泄露给公网解析商。
   - 修复：改为 `["system"]` 系统解析。

### P3
9. **config 为 null/非对象时抛错**（L1、L100）：加类型守卫，退化为空配置。
10. **信息节点误杀**（L104-111）：「故障转移-美国」因以「故障」开头被删。修复：歧义词在开头须紧跟分隔符。
11. **空订阅生成只含 DIRECT 的「其他地区」组**（L194-208）：无普通节点时跳过地区分组。
12. **境外 DoH 无冗余**（L304）：`dnsGoogle` 实际是 Cloudflare 的 1.0.0.1，与 1.1.1.1 同属一家。修复：改回 Google 8.8.8.8。
13. **缺 fake-ip-range6**（L315）：ipv6 已开但 AAAA 不走 fake-ip 映射。修复：补 `fdfe:dcba:9876::1/64`（与 TUN inet6 同段）。
14. **DNS 组无 DIRECT 兜底**（L361）：节点全挂时无法手动切直连恢复解析。修复：成员末尾加 DIRECT（默认不变）。
15. **私网直连排在端口拦截之后**（L400-428）：局域网 DoT/STUN/QUIC（NAS、本地 DNS）被 853/STUN/QUIC 规则误拦。修复：私网/环回/local 直连提到规则最前，公网拦截不变。
16. **组内成员可重复、测速组空成员**（L178-191）：空订阅时 allNormal 的 DIRECT 与显式 DIRECT 重复；createTestGroup 空数组生成空 select。修复：成员统一去重，空成员兜底 DIRECT。附带性能优化：节点名小写缓存、AI 排序预计算排名。

## 测试结果（实际运行，非编造）

- `node --check` 语法通过（原版与修复版）。
- 回归测试 `tests/run-tests-mihomo-override.js`（41 项断言）：原版 21 通过 / 20 失败（失败项即上述确认问题，逐项复现）；修复版 **41/41 通过**。
- 结构完整性校验 6 场景（混合节点/空订阅/仅落地/仅 providers/全信息节点/无 proxies 字段）：组名、节点名无重复，组内引用、规则目标、dialer-proxy 全部指向真实存在对象，全部 OK。
- 性能冒烟：3000 节点处理约 0.2 秒内完成（测试断言 <2000ms 通过）。
- 未做：未在真实 Mihomo 内核上加载验证（当前环境无内核），见剩余风险。

## 剩余风险

- **内核兼容**：`tun.stack: mips`、`REJECT-DROP`、mrs 规则集、AND 规则均为较新 Mihomo 特性，旧内核/非 Mihomo 客户端可能报错；`mips` 为当前官方推荐默认栈，故保留未改。
- **proxies 与 proxy-providers 并存**时 provider 节点仍不进分组（防信息节点/重名污染的取舍）；只用 providers 的订阅已修复。
- **规则集单点依赖** fastly.jsdelivr.net：CDN 不可达时规则集更新失败，ADS/AI/STREAM/TELEGRAM_IP/CN_IP 规则不生效（其余域名规则仍在）。
- **强制项可能与个人习惯冲突**：TUN 强制开启、mode 强制 rule、allow-lan 强制关闭；如需局域网共享请在客户端 UI 里开（覆写后生效），不要改订阅。
- **AI 探测端点** ios.chat.openai.com 对机房 IP 可能返回 403，「探测失败」不完全等价于 AI 不可用（原脚本注释已说明，保留）。
- **地区覆盖**仅港/台/美/德/日/新，其余进「其他地区」，AI 排序中韩/英/法等友好地区排在德国之后；属设计取舍，未改。
- 本地验证建议：在客户端导入修复版后看内核日志有无 `error`，并用 `mihomo -t -f <生成的config.yaml>` 做配置校验，预期输出 `configuration file ... test is successful`。

## 交付文件

- `mihomo-override.js`：修复版完整脚本（接口不变，仍是 `main(config, profileName)`）
- `tests/run-tests-mihomo-override.js`：回归测试，`node tests/run-tests-mihomo-override.js [脚本路径]`
- 本报告 `AUDIT-mihomo-override.md`

## 追加改进：AI 质量评分与自动降级（2026-12-30）

- 覆写阶段无法逐节点实测落地 IP（真检测需 Sub-Store + HTTP-META 在订阅层逐节点探测并查 ipapi.is 等接口打标，覆写脚本再按标签分组）。
- 本脚本改用名字 + 服务器域名双信号评分：静态住宅(100) > 家宽/星链(80) > 运营商域名如 comcast/softbank/hinet(60) > 原生/ISP(40) > 专线(20) > 普通(0) > 机房/广播/机房商家域名如 vultr/hetzner/dmit(-80)。
- 分层：AI-家宽(>=60) / AI-原生(20~59) / AI-其他(<20)，层内按质量分 > 地区友好度排序。
- 层内由 url-test（选最快）改为 fallback（选第一个能通过 AI 端点探测的最高质量节点，403 自动跳过），`lazy: true`（仅 AI 组有流量时探测，手机省电）、间隔 900s；无家宽时级联自动降级到下一层质量最高的可用 IP，出口更稳定。
- 回归测试增至 49 项，全部通过。

## 追加优化：DNS / WebRTC / TUN（2026-12-30）

- `proxy-server-nameserver` 去掉明文 `223.5.5.5` 兜底，改用加密 cnDoh（含 IP 形式 DoH），节点域名不再明文泄露给运营商。
- `fake-ip-filter` 补 `+.push.apple.com`、`+.mijia.iot.mi.com`，与 sniffer skip-domain 对齐。
- TUN 加 `auto-redirect: true`（仅 Linux/OpenWrt 生效）。
- 有 UDP 系节点（QUIC 不拦截）时开启 QUIC 嗅探，域名规则对 QUIC 流量生效。
- 规则补 `lan`/`home.arpa` 直连、NTP(123) 直连、STUN/TURN 子域名正则拦截（WebRTC 泄露面补齐）。
- 回归测试增至 57 项，全部通过。

## 追加优化：广告优先 + 拦截浏览器自带 DoH（2026-12-30）

- `RULE-SET,ADS` 移到自定义直连之前，直连域名下的广告域名也拦截；误伤时把 🎬 视频广告组切 DIRECT 放行。
- 拦截浏览器/应用自带 DoH 域名（dns.google、*.cloudflare-dns.com、quad9、adguard、nextdns、mullvad 等），用 REJECT 快速失败促其回落本地 DNS；不拦自用上游 dns.alidns.com/doh.pub 与 8.8.8.8/1.1.1.1 IP 形式 DoH。
- 回归测试增至 60 项，全部通过。

## 追加优化：配置外置 + 全面复审（2026-12-31）

- 顶部自定义区扩展：`aiDomainList`、`streamDomainList`、`regions`、`options`（含 IPv6 总开关、`ipVersion`、TUN 栈/MTU、TCP 并发、健康检查间隔/lazy、探测 URL、更新间隔）、`dnsServers`、`ruleProviders`、`streamProbeGroups`、`aiScoreRules`/排除词/地区优先级、`infoNodeKeywords`、`fakeIpWhitelist`、`dohBlockList`/`stunDomainList` 全部可手动维护；重构前后生成配置逐字一致。
- Telegram/GitHub 独立组删除，域名并入自定义分流组（geosite/IP 规则指向对应自定义组，组名不可改）。
- 新增可选链式中转层：`🔀 链式中转` 组默认选前置组（前置→落地），选克隆节点变前置→中转→落地；重复执行幂等。
- 复审修复：AI 自动降级池与流媒体探测池此前不含链式落地节点，家宽/原生落地无法被自动选中，现已纳入并按质量排序；所有测速/fallback 组默认 `lazy` 省电；顶部配置写错格式时回退安全默认值（options 枚举/数值、DNS 名单、地区/探测组/评分规则/规则集校验，规则区引用的规则集缺失自动补回）。
- TCP 并发默认开启（用户单位无 v6、家里/流量有 v6，耗电差异约 1%~3%）。
- 回归测试增至 89 项，全部通过；仍未在真实 Mihomo 内核验证。

## 外部审计第二轮复核修复（2027-01-01）

第二轮报告新发现逐项实测：provider-only 测速组残留 DIRECT 参与竞争、同名节点
`#N` 后缀重复执行不幂等、fixedGroupNames 构建顺序导致探测组误杀地区组、
bootstrap 未校验 IP、海外 DoH 只剩一个时重复，均确认成立并修复。
回归测试增至 104 项，全部通过。provider-only 测速组为 `{type, use}` 无 proxies
形态，仍待真实 Mihomo 内核 `mihomo -t` 验证。
