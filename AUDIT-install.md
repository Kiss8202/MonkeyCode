# install.sh 全量审计与修复报告

审计对象：`Kiss8202/MonkeyCode` 仓库 `install.sh`（审计基线 HEAD `3ba9138`，4333 行；修复后 4728 行）。
审计方式：三段并行逐函数通读（161 个函数）+ 全局静态扫描 + 抽取函数/mock/临时目录实际测试。
**未**运行安装器主菜单/安装/卸载流程，未改系统路径/服务/防火墙/证书（按安全边界）。
本报告与测试为独立文件（`AUDIT-install.md`、`tests/run-tests-install.sh`），不覆盖此前
x-install.sh 的 `AUDIT.md` 与 `tests/run-tests.sh`。

## 1. 识别：语言 / 入口 / 依赖 / 运行方式 / 风险面

- **语言**：Bash（要求 >= 4.4，`set -euo pipefail`，关联数组按端口存多节点状态）。
- **入口**：文件末尾 `main_entry "$@"` → `check_root` → `detect_system` → `check_dependencies`
  → 加载持久化/中转 → `sync_nodes_on_startup` → `ensure_sb_shortcut` → 主菜单循环；
  CLI 子命令 `renew-anytls`（cron 续期）。修复后支持 `--help`、未知参数退出码 2、
  source 时只定义函数不执行。
- **功能**：sing-box 多协议节点管理：VLESS+Reality、VLESS+TLS(ws/grpc/httpupgrade+CDN)、
  Hysteria2（含 iptables UDP 端口跳跃）、AnyTLS（共享根 CA + pinning 导出）、SOCKS5 落地、
  多节点共存、中转分流（SOCKS5/Hy2/VLESS/VMess 链接解析）、域名分流、双栈、出站 IP 模式。
- **依赖**：bash、jq、openssl、curl、iproute2（`ip`/`ss`，缺失时退化探测）、
  sing-box 内核 >= 1.12、systemd 或 OpenRC、包管理器 apt/dnf/yum/apk；可选 qrencode、iptables。
- **运行方式**：root 交互式菜单；写 `/usr/local/etc/sing-box/config.json`（600）、
  持久化 `.last_singbox_script_info`（600，白名单解析不 source）、`relays.conf`（600）、
  `/etc/sing-box/certs/**`（目录 700/文件 600）、systemd/OpenRC 服务、`sb` 快捷命令、
  `/usr/local/lib/sing-box-manager/`（受保护副本 + hy2-hop helper）。
  配置变更统一先 `sing-box check` 校验后原子替换，并保留 `.bak.*` 备份。
- **风险面**：root 执行、远程下载官方安装脚本执行、密钥/密码持久化与终端展示、
  用户输入/中转链接拼入 JSON/URI/持久化文件、证书复用、并发多开、卸载删除路径、
  iptables 规则、明文 SOCKS5、第三方 IP 查询隐私、config/内存/持久化三方状态一致性。

## 2. 审计计划与覆盖

逐函数覆盖：语法与运行时错误、逻辑 bug、边界条件、空值/异常处理、输入校验、
文件路径与编码、配置与环境变量、依赖兼容、安全（命令注入、路径穿越、权限、
远程下载校验、密钥/证书）、性能与资源泄漏、并发/竞态、幂等重试、日志、
兼容性（发行版/init/架构/Bash 版本）、可维护性、测试缺口（原无 install.sh 测试，本次新增）。
特别对照 x-install.sh 已确认的同类问题模式逐项核查（改端口覆盖、双栈监听、临时文件、
卸载残留、Alpine/OpenRC、防火墙提示等），以 install.sh 实际代码为准。
原则：只修确认问题、最小 diff、保持原接口与业务语义；不确定项列入剩余风险，不乱改。

原脚本整体质量较高（白名单持久化、jq 构造 JSON 防注入、先校验后落盘、回滚逻辑、
输入校验较全），确认问题以校验缺口/一致性/数据丢失类为主，无 P0。

## 3. 问题清单（已修复）

行号为修复后行号。验证统一为 `bash tests/run-tests-install.sh`（见第 4 节）对应断言。

### P1-1 更新内核永远跳过（force 参数不一致）
- 文件/函数：`install.sh:4232 maintenance_menu` 传 `"force"`，`install_singbox_core:778`
  只认 `"true"`（调用链：系统维护 → 更新内核 → install_singbox_core）。
- 根因/触发：已装内核时 `force != true` 成立，直接“已安装，跳过”，菜单宣称更新实际从不下载。
- 影响：内核停留在旧版本，用户以为已更新。修复：`install_singbox_core` 同时接受 `force|true`。
- 回归：mock curl 已装跳过 / force 真正执行下载脚本，两项通过。

### P1-2 VLESS 中转未知 security 静默降级为明文
- 文件/函数：`parse_relay_vless:3387`（同类 `parse_relay_vmess`、`parse_relay_hy2`）。
- 根因：只对精确小写 `reality`/`tls` 分支，`security=REALITY`/拼写错误落入
  `else {tls:{enabled:false}}` 不报错；`type=foo` 静默变 tcp，uuid/pbk/sid/flow/fp/sni 不校验。
- 影响：用户以为走 Reality/TLS 加密，实际生成无 TLS 明文出站。
- 修复：security/net/flow/fp 白名单、uuid 格式、pbk 43 位 base64url、sid 偶数位 hex、
  sni/host 域名校验，未知值直接报错；VMess net/tls/security 白名单（httpupgrade 补 transport）；
  Hy2 sni 域名、obfs 类型/密码配对校验；SOCKS5 空用户名带密码报错。
- 回归：中转校验 s1–s12 全部通过，合法中转才入表。

### P1-3 unset 下标命令注入 + relays.conf/reload 无 schema 校验
- 文件/函数：全脚本 34 处 `unset "ARR[$var]"`；`load_relays_from_file:3252`；
  `reload_nodes_from_config:3997`。
- 根因：bash 对双引号 unset 参数的下标做命令替换（实测 `unset "A[x$(touch /tmp/pwn)]"` 会执行）；
  relays.conf 的 tag/JSON 不验 schema 就原样拼进 config outbounds；
  reload 以 config 的 listen_port 为键不校验数字/tag 一致性，`listen_port="../../x"` 时
  delete_node 的 `rm -rf "${CERT_ROOT}/../../x"` 以 root 删任意目录。
- 修复：全部 unset 改单引号形式 `unset 'ARR[$var]'`（下标不做命令替换，实测安全）；
  relays 加载校验 tag 正则、JSON `.tag` 一致、type 白名单、server/server_port 类型，
  BIND tag 格式校验；reload 校验 port 合法且与 tag 后缀一致，不一致跳过并 warn。
- 回归：恶意 relays 被跳过且无注入执行；reload 只导入一致节点，通过。

### P2-4 url_decode 畸形 % 阻断后续解码
- 文件/函数：`url_decode:241`。旧正则 `^([^%]*)%XX` 遇 `%zz%41` 整体不匹配。
- 修复：逐字符扫描，畸形保留、控制字符拒绝、+ 不转空格语义不变。
- 回归：`%zz%41%42` → `%zzAB` 等 3 项通过。

### P2-5 证书复用不查过期/私钥配对；AnyTLS CA 不查配对
- 文件/函数：新增 `_cert_reusable:870`，`generate_hy2/vless_tls_cert` 共用；
  `generate_anytls_cert:916`。
- 根因：旧逻辑只比 CN+SAN（AnyTLS 多查 checkend），过期证书、证书与私钥不配对也复用，
  内核启动/握手才失败。CA 的 pem/key 不配对时签发必败或回退自签，pinning 静默失效。
- 修复：复用条件增加 checkend 30 天 + 证书公钥==私钥公钥；AnyTLS 服务器证书另验
  `openssl verify` 由当前 CA 签发；CA 过期/不配对时重生成 CA 并重签服务器证书（warn 需重新导入）。
- 回归：真实 openssl 生成验证复用/不配对重生成/临近到期不复用/CA 换钥重签，g1–g8 通过。

### P2-6 cfg_load_inbounds 不校验 JSON 结构类型
- 文件/函数：`cfg_load_inbounds:1056`。`{"inbounds":{...}}`/顶层数组也“成功”，后续才晦涩失败。
- 修复：jq 内校验顶层 object 且 inbounds 为 array。回归：两种坏结构拒绝、正常通过。

### P2-7 删除节点无确认
- 文件/函数：`delete_node:2676`。误选序号即删节点+证书目录不可恢复。
- 修复：删除前 y/N 确认（显示协议/端口）。回归：取消保留、确认删除、路由无悬空，通过。

### P2-8 卸载残留与误删 sb
- 文件/函数：`uninstall_all:2890`、`_remove_shortcut_files:2812`。
- 根因：完全卸载不删 `/root/certs-export/` 导出证书；`rm -f /usr/local/bin/sb` 与
  `rm -rf /usr/local/lib/sing-box-manager` 无签名校验，用户自有 sb 会被删。
- 修复：完全卸载增加 certs-export 并在警告清单中明示；sb/manager 删前验签名
  （sb 内容含 sing-box-manager、manager 含本脚本文件），不符保留并 warn。
- 回归：静态审查（硬编码系统路径无法在测试环境实跑，见剩余风险真机验证项）。

### P2-9 cleanup 备份计数 pipefail bug + 无确认破坏性清理
- 文件/函数：`cleanup_backups_and_logs:4064`。
- 根因：`n=$(ls A B | wc -l) || n=0` 只有一类备份时 ls 非 0 退出，pipefail 使计数清零，
  最常见的只有 config.json.bak.* 时清理被跳过、含密钥备份无限堆积（实测）；
  菜单选 2 立即删备份/临时文件/journal 瘦身无确认；`ls|xargs rm` 对含空格文件名拆分误删。
- 修复：glob 数组计数/按 mtime 保留最新 1 份/数组删除；执行前汇总警告并 y/N 确认；
  生成的 cleanbak 同步改数组实现并加签名，预置他人 cleanbak 拒绝挂载为 root cron。
- 回归：静态断言无 `ls|wc`、无 `xargs rm`；helper/cleanbak 抽取后 `bash -n` 通过（手工验证）。

### P2-10 sync 启动无条件重写 relays.conf 静默丢绑定
- 文件/函数：`sync_nodes_on_startup:4064` 前段。save 按内存节点过滤 BIND，
  节点未被 reload 载入（非标准 tag 等）时仅启动一次绑定就被永久删除。
- 修复：仅当确有悬空绑定清理时才落盘。回归：构造场景启动后 relays.conf 不变，通过。

### P2-11 中转先落盘后校验，坏中转污染 relays.conf
- 文件/函数：`_relay_add_ui:3628`。check 失败时坏中转已写入，此后每次 rebuild 都失败。
- 修复：rebuild 失败回滚刚添加的中转（内存+文件）；配合 P1-2 解析校验降低触发概率。
  bind/unbind/delete/domain_route 仍先 save 后 rebuild，见剩余风险。
- 回归：mock rebuild 失败后内存与文件均无新中转，通过。

### P2-12 修改 Reality SNI 不同步 handshake
- 文件/函数：`modify_node_config:2395`。只改 `tls.server_name`，默认派生的
  `handshake.server` 仍为旧 SNI，客户端新 SNI 与回落证书 CN 不符握手失败。
- 修复：handshake.server 等于旧 SNI（默认派生）时同步更新；自定义回落（127.0.0.1 等）保留。
- 回归：两种场景均通过。

### P2-13 HY2 跳跃范围未校验可杀脚本/挂死 helper
- 文件/函数：`load_persistent_info:506`、`hy2_hop_iptables_apply/remove_one:1359/1403`、
  生成的 hy2-hop helper。
- 根因：持久化 HOP 值任意字符串，`(( hop_end - hop_start ))` 对非数字在 `set -u` 下
  unbound variable 直接终止脚本（实测）；helper 对超大范围逐端口循环可挂死 ExecStartPre。
- 修复：加载时校验 HOP 格式/范围并剔除畸形值；apply/remove 入口守卫；
  helper 增加端口边界校验与旧 iptables 跨度 >100 跳过（与主脚本一致）。
- 回归：畸形 HOP 剔除、apply/remove 非法范围返回 1 且脚本存活，通过。

### P2-14 服务启动固定 sleep 判活误报
- 文件/函数：`start_singbox_service:1310` 及 9 处 `svc_restart; sleep 1`。
- 修复：`_wait_svc_active` 轮询最多约 10 秒；启动成功后提示安全组/防火墙放行
  （Hy2 UDP、其余 TCP）——原脚本无任何防火墙提示。
- 回归：mock 第 3 次才 active 仍成功，通过。

### P3-15 日志 echo -e 解释用户数据转义序列
- 文件/函数：`info/warn/error/success:93`。`echo -e "...$1"` 解释 `\033[...]`、`\c`。
- 修复：`printf '%b...%s\n'` 颜色走 %b、消息走 %s。回归：转义原样输出，通过。
  （展示层多处 echo -e 拼节点字段仍有同类问题，见剩余风险。）

### P3-16 菜单 clear 在 TERM=dumb/非 TTY 下杀脚本；入口参数与 source
- 根因：`set -e` 下裸 `clear` 失败（实测 TERM=dumb 退出码 1）终止脚本，共 12 处；
  未知 CLI 参数忽略直接进交互菜单（装依赖、写 sb）；source 即执行菜单并杀调用方 shell。
- 修复：`clear 2>/dev/null || true`；`--help` 打印用法退出 0、未知参数退出 2；
  入口守卫 source 时只定义函数（pipe 运行时仍执行）。
- 回归：静态断言 + source/--help/未知参数实测通过。

### P3-17 其他小修复（打包）
- `OUTBOUND_MODE`/`LINK_IP_MODE` 环境变量与持久化非法值归一化，避免模式漂移。
- `is_safe_secret` 增加 256 字符上限；`hex2bin` 校验 hex 字符集，非法返回 1。
- `add_hy2_inbound` 带宽环境变量只设一个/非法时明确 warn，不再静默忽略。
- 配置备份文件名加 `$$` 防同秒覆盖，备份 chmod 600（`_cfg_commit_checked`、edit_config）。
- `relay_gen_tag` 32-bit tag 碰撞时重试，避免覆盖已有中转。
- 快捷方式/helper/cleanbak/导出文件写前删除预置符号链接，不跟随链接写任意文件；
  AnyTLS 客户端导出改 umask 077 先建文件（原 chmod 在后有 world-readable 窗口）；
  证书导出 0 个时 warn 不再报 success。
- `apply_outbound_mode` 持久化失败明确 warn 且不回滚已生效配置；
  io_mode 选仅 IPv4 时同样检查公网 IPv4（原只查 v6）。
- `detect_system` 支持非 Alpine 的 OpenRC；Alpine apk 安装失败明确报错退出；
  `check_dependencies` 缺 ss/netstat 时 warn 端口检测退化。
- `install_singbox_core` 的 `SINGBOX_INSTALL_SHA256` 比较大小写不敏感。
- `save_persistent_info`/`save_relays_to_file` 写入块末尾加 `# end` 标记，
  磁盘满等 echo 失败不再被掩盖后用截断文件覆盖；relays 临时文件改 mktemp。
- `cfg_commit` 检测 `bindv6only=1` 时 warn 双栈监听实际仅 IPv6 并给出 sysctl 建议。
- `manage_singbox` 查看配置不依赖内核二进制；start 前同样做 config check（原只有 restart）。
- `_export_anytls_menu` 序号用 `10#`，`08`/`010` 不再八进制误判。
- `relay_parse_server_port` 方括号形式锚定结尾，`[::1]:443junk` 不再被接受。

### 第二轮分段审计补充修复（第 1–2620 行子审计吸收后）

- **P1 持久化注入**：`save_persistent_info` 原样拼 `KEY="value"`，值含 `"`+换行可注入伪造键
  （实测注入 SOCKS5 用户）。修复：落盘前扫描全部标量/数组值，含双引号/换行/控制字符拒绝保存；
  目录 chmod 700、写后 `sync -f`。`load_persistent_info` 剥 CRLF 的 `\r`、端口键用
  `is_valid_port` 校验、LAST_SERVER_IP4/6 校验公网 IP。
- **P1 HY2 跳跃冲突域**：原只查 HY2 主端口，跳跃段可劫持 SOCKS5/系统 UDP 监听，
  新 UDP 节点可建在跳跃段内被吞。修复：新增 `_hop_range_conflict`（已有 UDP/both 节点 +
  `ss -uln` 监听）与 `_port_in_hop_range`，`prompt_hop_range`/`manage_hy2_port_hop`/
  `prompt_port`（udp/both）/`modify_node_config`（udp/both，含 SOCKS5）统一拦截。
- **P1 状态↔config 脱节假成功**：`modify_node_config`/`manage_reality_handshake` 的 jq
  无匹配也返回 0。修复：操作前断言 tag 在 config 中恰好匹配 1 次，否则中止。
- **P2 TMPDIR TOCTOU**：裸 `mktemp` 尊重环境 TMPDIR，下载脚本/OpenSSL 配置/服务文件/
  规则文件可被替换。修复：全部改显式 `/tmp/.singbox-*.XXXXXX` 模板；
  配置临时文件统一 `_cfg_tmp` 生成 `.json` 后缀（内核按扩展名判格式时亦安全）。
- **P2 sb 快捷方式**：`cp -f` 非原子、chown 失败被吞、sb 截断写跟随符号链接、
  符号链接别名自调用。修复：同目录临时文件+mv 原子替换、chown 失败中止、
  源文件 readlink 解析并验脚本标记。
- **P2 证书**：SAN 改为精确匹配 `DNS:<cn>`（原仅查存在任意 SAN）；
  `_make_self_signed`/`generate_*_cert` 入口校验 port/domain 防路径穿越与 subj 注入；
  生成时 umask 077、目录 chmod 失败中止。
- **P2 cfg/add**：空 config.json 按损坏/无节点处理不连环失败；`add_*_inbound` 入口校验
  port/SNI/transport 白名单；`_port_used_in_config` 对字符串型 listen_port 用 tostring 比较；
  备份删预置符号链接并提示备份路径；`format -w` 改临时文件格式化+校验后原子替换。
- **P2 服务单元**：`SINGBOX_CMD` 路径字符集校验防 unit 注入；覆盖他人 unit 前备份；
  mv/enable 失败如实报错；内容未变时仍修正属主/权限；`LimitNOFILE` 行内注释移出
  （systemd 不支持行内注释，原设置被丢弃，systemd-analyze 实测）；
  新增 `ExecStopPost`/OpenRC `stop_post` 停服清理跳跃规则；helper 安装失败明确 warn。
- **P2 iptables 假成功**：apply 缺 iptables/ip6tables 或添加失败如实返回 1 并 warn
  （原 IPv6 静默失败仍报成功发 mport 链接）；remove 范围+逐端口两种形态都清理
  （跨度 ≤1000），防版本变化后旧规则残留；探测命令输出丢弃防刷屏。
- **P2 回落回车陷阱**：`manage_reality_handshake` 回车原默认改 127.0.0.1:8443，
  与全脚本"回车保持不变"惯例相反。修复：回车保持当前值。
- **P2 链接生成**：主键缺失在 set -u 下报错、空值生成无效链接照常展示、
  sni/fp/type/host 未编码可注入链接参数。修复：必填非空校验 + 全部 query 值 url_encode；
  无可用 IP 时明确 warn；Hy2 展示补 insecure=1 安全提示。
- **P2 弱口令**：Hy2 密码/混淆熵 8→16 字节；`prompt_secret` 改 `read -s` 不回显、
  生成值不打印、自定义密码 <12 位需确认。
- **P3 校验器**：CIDR 掩码限 1–3 位防整数溢出回绕；`is_public_ipv6` 仅放行 2000::/3
  全球单播；域名末段纯数字拒绝；证书指纹对缺失文件返回失败不输出空串哈希；
  prompt 变量名白名单防 `printf -v` 下标注入；`check_root` 在 id 失败时不放行；
  apt 安装加 `DEBIAN_FRONTEND=noninteractive`；DEFAULT_*_PORT 非法值归一化；
  AnyTLS padding 的 od 失败明确报错不退化为确定性方案；版本比较 10# 防八进制；
  内核发现要求普通文件；远程脚本下载加 `--max-filesize 1MiB`；
  IP 检测优先默认路由源地址（`ip route get` src）。

## 4. 测试结果（真实运行）

环境：本机 Bash 5.2.21、jq 1.7、OpenSSL 3.0.13；**无 shellcheck、无 sing-box 内核**。

```bash
bash -n install.sh                  # 通过
bash tests/run-tests-install.sh     # PASS=126 FAIL=0，退出码 0
bash install.sh --help              # 退出码 0；--bogus 退出码 2
```

测试覆盖：校验器（IP/端口/域名/CIDR/密钥长度）、URL 编解码边界、hex2bin、日志转义、
持久化/中转往返与恶意文件跳过、HOP 畸形剔除、中转链接白名单校验、cfg 结构校验与提交、
证书过期/配对/复用/CA 重签（真实 openssl）、链接生成与编码、hop 守卫、内核 force 更新
（mock curl）、服务慢启动轮询（mock）、reload 一致性、sync 不丢绑定、删除确认、
Reality SNI/handshake 同步、中转添加回滚、出站模式、路由规则构建、source 守卫。

**未运行/不能运行**：真实安装/卸载流程与 `sing-box check` 内核校验——本机无 sing-box，
且按安全边界不改系统路径/服务/防火墙。本地验证命令（目标 VPS，root）：
`bash install.sh` 安装任一节点后 `sing-box check -c /usr/local/etc/sing-box/config.json`
预期无报错；再分别用 IPv4/IPv6 链接导入客户端应能连通（验证双栈监听）；
完全卸载后 `find /etc /usr/local /root -name '*sing-box*' -o -name 'sb' -o -name 'cleanbak'`
预期无本脚本残留（自备的假 sb 应被保留）。

## 5. 剩余风险 / 未修建议

1. **并发多开无锁**：两个 sb 会话并发改配置/持久化/中转 last-writer-wins；
   cleanup 可能删另一会话的 config.json.tmp.*。未加 flock：锁 fd 会被 OpenRC
   supervise-daemon 继承导致误判，需专门设计后实施。
2. **远程安装脚本完整性**：`install_singbox_core` 未设 `SINGBOX_INSTALL_SHA256` 时靠人工
   确认执行 sing-box.app 下载脚本；建议发布时固定哈希或改走发行版包/签名校验。
   已实际核对官方 https://sing-box.app/install.sh（2026-12-30 抓取）：支持
   pacman/dpkg/dnf/rpm/apk（含 Alpine，下载 .apk 后 apk add --allow-untrusted）/opkg，
   故 Alpine 装内核路径成立；OpenRC 服务定义细节仍需 Alpine 真机验证。
3. **bindv6only/IPv6 禁用**：已加 bindv6only=1 警告；内核完全禁用 IPv6 时
   `get_listen_address` 依据 /proc/net/if_inet6 回退 0.0.0.0，但双栈预期落空。
4. **状态三方一致性**：安装在 cfg_commit 后、服务启动失败时节点已落盘；
   bind/unbind/delete/domain_route 仍先 save relays 后 rebuild，rebuild 失败时
   relays.conf 与 config.json 可能不一致（add 已回滚，其余靠解析校验降低概率）。
5. **展示层 echo -e**：节点详情多处 `echo -e` 拼用户字段（path/svc/中转描述等）
   仍可注入终端转义；影响限于本机终端展示，建议后续统一 printf。
6. **ensure_sb_shortcut** 每次启动静默覆盖 `/usr/local/bin/sb` 与受保护副本，
   若用户自有同名命令会被顶替（卸载已加签名保护，安装侧未加）；建议检测非本脚本文件时提示。
7. **明文与隐私**：SOCKS5 明文协议（脚本已警告）；IP 检测会向 ifconfig.me 等第三方
   发 HTTPS 请求（本地检测失败时），泄露服务器 IP 与在线状态。
8. **输入校验余项**：域名不支持 IDN/尾随点/单标签（内网中转主机受限）；
   relay 端口前导零（如 0443）被拒；
   菜单序号超大数字算术溢出回绕（如 18446744073709551617 被当 1），需用户自输，风险低。
9. **delete_node** 在找不到 sing-box 命令时写配置不经内核校验；备份文件靠维护菜单手动清理；
   修改节点 SNI 同端口重生成证书后若 config 提交失败，证书已换而配置未换（pin 变化）。
10. **死代码**：`hy2_hop_rules_sync` 无调用方（`generate_random_password` 为 Hy2 密码生成，熵已升至 16 字节）；
    卸载不移除脚本安装的依赖包（jq 等）与 `/etc/sing-box` 父目录，是否属预期需产品确认。
11. **测试缺口**：菜单交互全流程、systemd/OpenRC 真机、sing-box 内核 schema 兼容性、
    中转真实连通性、iptables 规则实机均未覆盖，需在目标 VPS 上做集成测试；建议 CI 加 shellcheck。

## 6. 变更文件

- `install.sh`：上述修复（4333 → 4728 行，diff 见仓库）。
- `tests/run-tests-install.sh`：新增 126 项回归测试（可重复运行，不碰系统路径）。
- `AUDIT-install.md`：本报告。

## 7. 2027-01-02 复查（对照 x-install.sh 中转格式事件 + sing-box 上游）

上游核查（2027-01-02）：stable 渠道最新 v1.14.13（2026-12-31 发布，
packages.sagernet.org/releases/stable.json），testing 渠道 v1.15.0-beta.8。
脚本默认装 stable latest（`SINGBOX_BETA=true` 切 testing），版本门槛仅 warn <1.12。
下载官方 linux-amd64 二进制到临时目录实测：用脚本函数生成全协议配置
（Hy2/Reality/VLESS-TLS/SOCKS5/AnyTLS 入站 + SOCKS5/VLESS/Hy2 中转），
1.14.13 `sing-box check` 通过且 `run` 成功启动全部入站；1.15.0-beta.8 check 通过。

逐项结论：
- **成立并已修（P2）block/dns 特殊出站弃用**：`_build_script_outbounds` 仍生成
  `{type:"block"}`，该格式 1.11 弃用、官方文档标注 1.13 移除（实测 1.14.13 与
  1.15 beta 仍接受，未立即炸）。已停止生成；存量 config 中引用 block/dns 的路由规则
  在 cfg_commit/rebuild/apply_outbound_mode 时迁移为 `action:"reject"`/`"hijack-dns"`，
  旧出站剔除，`route.final=block/dns` 回落 direct。新增 5 项回归。
- **成立并已修（P2）菜单 9 卸载与 x-install 不一致**：原为子菜单 + 完全卸载输大写 YES，
  且二进制无 marker 不删、服务备份 `.bak.*`、`/etc/sing-box` 父目录、pid、日志目录、
  包管理器包（官方 install.sh 走 apk/dpkg/rpm 装包）均残留。已改菜单 9 直达一键卸载：
  清单 + 单次 y/N、强制删服务/二进制（含 /usr/bin/sing-box 与 apk/dpkg/rpm 注销包）/
  配置/证书/快捷命令/cleanbak cron/导出文件，rm -rf 目标安全校验（任一不安全整体拒绝），
  删后残留复查（有残留列出并返回 1）；不删下载的 install.sh 原文件与系统依赖包。
  新增 7 项回归（n 不删、y 全删无残留、危险路径拒绝等，全部临时目录假路径）。
- **不成立/已修过（复核仍在）**：Alpine 官方 install.sh 当前版支持 apk
  （下载 linux .apk 后 `apk add --allow-untrusted`，2027-01-02 重新抓取核对）；
  配置临时文件 `_cfg_tmp` 已带 .json 后缀；改端口有 `_port_used_in_config` 拦截；
  listen 双栈 `::`（bindv6only 警告在）；证书复用查过期/配对；持久化/relays 以
  `# end` 结尾不掩盖写错误；url_decode 逐字符；日志函数 printf %s；clear 全部
  `|| true`；随机密码 16 字节；备份名带 $$；relay tag 碰撞重试；OUTBOUND_MODE
  归一化；慢启动轮询；--help/未知参数退出 2；DNS 已是新版 `{type:"local"}` +
  domain_resolver，无 geoip/geosite/sniff 旧字段（sniff 为现行 route action）。
- **剩余风险**：block/dns 迁移只覆盖脚本 patch 路径（cfg_commit/rebuild/出站模式），
  手工编辑配置后直接重启仍靠内核接受旧格式；卸载包注销依赖包管理器数据库状态，
  未真机验证 apk/dpkg/rpm 三条路径；1.15 正式版发布后需再核 deprecated 清单
  （legacy DNS 旧格式已于 1.14 移除，脚本不生成，但用户手工旧 DNS 配置会被内核拒）。

测试：`bash -n install.sh` 通过；`bash tests/run-tests-install.sh` PASS=138 FAIL=0
（原 126 + 新增 12）；真实二进制 check/run 见上。未运行安装器，未碰系统路径，未推送。
