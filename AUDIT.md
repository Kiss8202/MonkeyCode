# x-install.sh 全量审计与修复报告

审计对象：`Kiss8202/MonkeyCode` 仓库 `x-install.sh`（审计基线 HEAD `f4d802e`，3507 行；修复后 3614 行）。
审计方式：通读全脚本（131 个函数逐个扫过，重点函数深读）+ 抽取函数/mock/临时目录实际测试。
**未**运行安装器主菜单/安装流程，未改系统路径/服务/防火墙（按用户确认的安全边界）。

## 1. 识别：语言 / 入口 / 依赖 / 运行方式 / 风险面

- **语言**：Bash（要求 >= 4.4，`set -euo pipefail`，关联数组按端口存多节点状态）。
- **入口**：文件末尾 `main_entry "$@"` → `check_root` → `detect_system` → `check_dependencies`
  → 加载持久化/中转 → `ensure_xr_shortcut` → 主菜单循环。修复后支持 `--help`，未知参数退出码 2。
- **功能**：Xray 多协议节点管理：VLESS+Reality、VLESS+TLS(ws/grpc/httpupgrade+CDN)、
  Hysteria2(udphop 客户端参数)、XHTTP+TLS / XHTTP+Reality(downloadSettings 三角形路由)、
  SOCKS5 落地、多节点共存、中转分流（SOCKS5/VLESS 链接解析）、双栈、出站 IP 模式。
- **依赖**：bash、jq、openssl、curl、iproute2(`ip`/`ss`，缺 `ss` 时退化探测)、
  Xray 内核 >= v26.1.23、systemd 或 OpenRC、包管理器 apt/dnf/yum/apk；可选 qrencode。
- **运行方式**：root 交互式菜单；写 `/usr/local/etc/xray/config.json`（600）、
  持久化 `.last_xray_script_info`（600，白名单解析不 source）、`relays.conf`（600）、
  `/etc/xray/certs/**`（目录 700/文件 600）、systemd/OpenRC 服务、`xr` 快捷命令。
  配置变更统一先 `xray run -test` 校验后原子替换，并保留 `.bak.*` 备份。
- **风险面**：root 执行、远程下载官方安装脚本执行、密钥/密码持久化与终端展示、
  用户输入拼入 JSON/URI/持久化文件、证书复用、并发多开、卸载删除路径、
  明文 SOCKS5、第三方 IP 查询服务隐私、配置与内存/持久化三方状态一致性。

## 2. 审计计划与覆盖

逐函数覆盖：语法与运行时错误、逻辑 bug、边界条件、空值/异常处理、输入校验、
文件路径与编码、配置与环境变量、依赖兼容、安全、性能与资源泄漏、并发/竞态、
幂等重试、日志、兼容性、可维护性、测试缺口（原仓库无任何测试，本次新增）。
原则：只修确认问题、最小 diff、保持原接口与业务语义；不确定项列入剩余风险，不乱改。

原脚本整体质量较高（白名单持久化、jq 构造 JSON 防注入、先校验后落盘、回滚逻辑、
输入校验较全），确认问题以边界/一致性/数据丢失类为主，无 P0。

## 3. 问题清单（已修复）

行号为修复后行号。验证统一为 `bash tests/run-tests.sh`（见第 4 节）对应断言。

### P1-1 改端口可静默覆盖/删除已有同协议节点
- 文件/函数：`x-install.sh:2247 modify_node_config`（调用链：节点管理菜单 → modify_node_config → prompt_port → add_*_inbound → cfg_commit）
- 根因：`prompt_port` 对同协议端口放行是为“同端口重装覆盖”，改端口复用了该放行；
  迁到已有同协议节点端口时 `cfg_remove_tag` 先删掉对方入站，内存状态再被覆盖。
- 触发：已有 Reality 443 与 8443，把 443 改到 8443。影响：8443 节点无警告丢失，客户端凭据失效。
- 修复：改端口前检查目标端口同协议节点是否存在，存在则报错返回（最小 diff，见 git diff）。
- 回归：测试“改端口不覆盖同协议节点(443/8443保留)”通过。

### P1-2 生成 IPv6 导入链接但入站只监听 IPv4
- 文件/函数：六个 `add_*_inbound`（`add_hy2_inbound:1109` 起）
- 根因：入站 `listen: "0.0.0.0"` 只绑 IPv4，而 `choose_link_ip_mode/link_ip_list` 会生成 IPv6 链接，
  脚本宣称双栈。触发：纯 IPv6 或选 v6/both 链接导入。影响：IPv6 链接必然连不上。
- 修复：六处 `listen` 改为 `"::"`（Linux 双栈 socket 同时接受 IPv4/IPv6）。
  注意：内核完全禁用 IPv6 的机器上绑 `::` 可能失败，见剩余风险。
- 回归：测试“inbound 双栈监听 ::”“add_*_inbound listen ::”通过。真实内核绑定未验证（无 xray 环境）。

### P2-3 端口冲突检测只看第一个同端口入站
- 文件/函数：`_port_conflict_tag:369`、`prompt_port:393`
- 根因：jq 取 `[0]` 后与自身 tag 比较；同端口多入站时若第一个是自身、第二个是冲突节点会被放行。
- 修复：`_port_conflict_tag` 新增 own_tag 参数在 jq 内排除自身，返回第一个“其他”冲突。
- 回归：测试“_port_conflict_tag 排除自身后报其他/udp 只看 hy2/无冲突为空”通过。

### P2-4 url_decode 畸形 % 阻断后续解码；_link_param 误报与 glob
- 文件/函数：`url_decode:303`、`_link_param:324`（调用链：parse_relay_vless/socks5 解析中转链接）
- 根因：旧正则 `^([^%]*)%XX` 遇到 `%zz%41` 整体不匹配，后续合法编码也不解；
  `_link_param` 用未加引号的 `for kv in $q`（glob 展开风险），且无 `=` 的参数返回键名本身。
- 触发：中转链接含畸形百分号、无值参数、`*` 等字符。影响：中转参数解析错误/误判 security 等。
- 修复：逐字符扫描解码（畸形保留、控制字符拒绝、+ 不转空格语义不变）；`_link_param` 手工切分且要求 `=`。
- 回归：url_decode/_link_param 共 10 项断言通过（含 `%zz%41%42` → `%zzAB`）。

### P2-5 证书复用不查过期/私钥配对
- 文件/函数：新增 `_cert_reusable:1010`，`generate_hy2/vless_tls/xhttp_cert` 共用
- 根因：旧逻辑只比 CN+SAN，过期证书、证书与私钥不配对也会复用，内核启动/握手才失败且难排查。
- 修复：复用条件增加 `openssl x509 -checkend 0` 与证书公钥==私钥公钥比对；不满足自动重生成。
- 回归：过期证书重生成、有效证书不换指纹、不配对拒绝，三项通过（真实 openssl 生成验证）。

### P2-6 relays.conf 悬空引用导致路由重建必败
- 文件/函数：`load_relays_from_file:2702`
- 根因：BIND/ROUTE 指向不存在的中转 tag 时不清理，`_relay_build_rules_json` 生成指向
  不存在出站的规则，`xray run -test` 必败，之后所有配置变更被堵死。
- 修复：加载后清理指向不存在中转的绑定与分流规则。
- 回归：手工追加悬空 BIND/ROUTE 后加载被清理、有效绑定保留，通过。

### P2-7 持久化写入错误被 `true` 掩盖，可能截断覆盖
- 文件/函数：`save_persistent_info:612`、`save_relays_to_file:2658`
- 根因：写入块以 `true` 结尾，磁盘满等 echo 失败被掩盖，随后 `mv` 用截断文件覆盖完好文件，
  凭据/中转配置丢失。修复：末尾改为无条件 `echo "# end"`，其失败即整块失败并保留原文件；
  加载端本就忽略 `#` 注释行，向后兼容。
- 回归：往返保存/加载、end 标记、权限 600 通过。（磁盘满场景未实测，属代码推理修复。）

### P2-8 完全卸载仍询问保留证书；卸载后内存状态残留
- 文件/函数：`_uninstall_xray:3335`、`_uninstall_all:3381`
- 根因：“一键完全卸载（删除全部数据）”调用 `_uninstall_xray` 时仍问“保留证书？”，
  答 y 则证书残留却提示已完全卸载；且内存节点数组不清，菜单仍展示已删节点链接。
- 修复：`_uninstall_xray force` 跳过保留询问；卸载后清空全部节点/中转内存状态。
- 回归：mock rm/svc 验证完全卸载删证书目录且不询问、内存清空，通过。

### P2-9 cfg_load_inbounds 不校验 JSON 结构类型
- 文件/函数：`cfg_load_inbounds:1090`
- 根因：`jq '.inbounds // []'` 对 `{"inbounds":{...}}` 或顶层数组也“成功”，
  后续 map/追加才以晦涩错误失败。修复：jq 内校验顶层为 object 且 inbounds 为 array，否则明确报错中止。
- 回归：两种坏结构拒绝、正常结构通过。

### P2-10 reload 假装加载配置中独有节点
- 文件/函数：`reload_nodes_from_config:3004`
- 根因：只剪除内存中多余节点，不导入 config.json 里有、持久化里没有的节点，
  却提示“已重新加载”，用户以为节点不存在。修复：检测此类脚本节点并逐个 warn 说明凭据缺失不会展示。
- 回归：代码路径审查；未单独加断言（需完整菜单上下文），列为弱验证。

### P2-11 服务启动固定 sleep 2 误报失败
- 文件/函数：`start_xray_service:1463`
- 根因：慢启动（>2s）时误报启动失败，安装流程中断但配置已落盘，状态不一致。
- 修复：轮询 `svc_is_active` 最多约 10 秒。回归：mock 第 3 次才 active 仍成功，通过。

### P3-12 日志 echo -e 解释用户数据转义序列
- 文件/函数：`info/warn/error/success:115`
- 根因：`echo -e "...$1"` 会解释参数中的 `\033[...]`、`\c` 等，中转描述/域名等用户数据
  可注入终端转义或截断日志。修复：`printf '%b...%s\n'`，颜色码走 %b、消息走 %s。
- 回归：`\033[31mX`、`\c` 原样输出，通过。（各处 `echo -e` 展示节点字段仍有同类问题，见剩余风险。）

### P3-13 菜单 clear 在 TERM=dumb/非 TTY 下杀脚本
- 根因：`set -e` 下裸 `clear` 失败（已实测 TERM=dumb 退出码 1）直接终止脚本。
- 修复：10 处 `clear` → `clear || true`。回归：静态 grep + TERM=dumb 菜单 EOF 正常退出，通过。

### P3-14 其他小修复（打包）
- `OUTBOUND_MODE` 环境变量非法值归一化为 both，避免持久化脏值后下次加载被忽略导致模式漂移（:70）。
- `prompt_secret:425` 改静默输入 `read -rsp`，密码不再回显到终端/录屏。
- `hex2bin:441` 校验 hex 字符集，非法输入返回 1（旧版输出字面 `\xzz` 且报错到 stderr）。
- `generate_random_password:825` 64-bit → 128-bit（Hy2 密码/混淆密码 32 hex）。
- `add_hy2_inbound` 带宽环境变量只设一个/非法时明确 warn，不再静默忽略。
- 配置备份文件名加 `$$`，避免同秒两次提交互相覆盖备份（`_cfg_commit_checked`、edit_config）。
- `relay_gen_tag:2634` 32-bit tag 碰撞时重试，避免覆盖已有中转（mock openssl 验证）。
- `install_script_shortcut:472` 写受保护副本/xr 前删除预置符号链接，不跟随链接写任意文件。
- `apply_outbound_mode:2941` 持久化失败明确 warn，不再 `|| true` 静默。
- `main_entry:3593` 支持 `--help`，未知参数报错退出 2（旧版忽略所有参数直接进菜单）。

## 4. 测试结果（真实运行）

环境：本机 Bash 5.2.21、jq 1.7、OpenSSL 3.0.13；**无 shellcheck、无 xray 内核**。

```bash
bash -n x-install.sh        # 通过
bash tests/run-tests.sh     # PASS=108 FAIL=0，退出码 0（含第 7 节真机 bug 回归）
bash x-install.sh --help    # 退出码 0；--bogus 退出码 2
```

测试覆盖：校验器（IP/端口/域名/UUID/CIDR/间隔/范围/密钥）、URL 编解码边界、
_link_param、hex2bin、日志转义、随机密码长度、prompt_secret、端口冲突、
cfg 结构校验、inbound 双栈、持久化/中转往返与悬空清理、tag 碰撞、
证书过期/配对/复用（真实 openssl）、服务慢启动轮询（mock）、
改端口覆盖拦截、完全卸载（mock rm/svc）、TERM=dumb 菜单。

**未运行/不能运行**：真实安装流程与 `xray run -test` 内核校验——本机无 xray，
且按安全边界不改系统路径/服务。本地验证命令（在目标 VPS 上，root）：
`bash x-install.sh` 进菜单安装任一节点后 `xray run -test -c /usr/local/etc/xray/config.json`
预期无报错；再用 IPv6 链接导入客户端应能连通（验证 P1-2 双栈监听）。

## 5. 剩余风险 / 未修建议

1. **并发多开无锁**：两个 xr 实例同时改配置/持久化/中转会互相覆盖（lost update）。
   未加 flock：锁 fd 会被 OpenRC supervise-daemon 继承导致死锁式误判，需专门设计后实施。
2. **远程安装脚本完整性**：`install_xray_core` 未设 `XRAY_INSTALL_SHA256` 时靠人工确认
   执行 GitHub 下载脚本；建议发布时固定哈希或改走发行版包/签名校验。
3. **IPv6 完全禁用机器**：`listen: "::"` 可能绑定失败；若目标机禁用 IPv6，
   需回退 `0.0.0.0` 或按检测结果条件监听（本次按脚本双栈定位修复）。
4. **状态三方一致性**：安装在 cfg_commit 后、服务启动失败时节点已落盘；
   apply_outbound_mode 重启失败时配置与内存模式可能不一致。已部分缓解，未做事务化重构。
5. **展示层 echo -e**：节点详情多处 `echo -e` 拼用户字段（path/svc/描述等）仍可注入终端转义；
   影响限于本机终端展示，建议后续统一 printf。
6. **ensure_xr_shortcut** 每次启动静默覆盖 `/usr/local/bin/xr` 与受保护副本，
   若用户自有同名命令会被顶替；建议检测非本脚本文件时提示。
7. **明文与隐私**：SOCKS5 明文协议（脚本已警告）；IP 检测会向 ifconfig.me 等第三方
   发 HTTPS 请求（本地检测失败时），泄露服务器 IP 与在线状态。
8. **输入校验余项**：path/serviceName/downlink 公钥格式校验偏宽（靠内核 test 兜底）；
   hop interval 无上限；域名不支持 IDN/尾随点/单标签（内网场景受限）。
9. **delete_node** 在找不到 xray 命令时写配置不经内核校验；备份文件无限累积
   （含私钥，权限 600，靠维护菜单手动清理）。
10. **测试缺口**：菜单交互全流程、systemd/OpenRC 真机、Xray 内核 schema 兼容性、
    中转真实连通性均未覆盖，需在目标 VPS 上做集成测试；建议 CI 加 shellcheck。

## 6. 变更文件

- `x-install.sh`：上述修复（git diff 见仓库）。
- `tests/run-tests.sh`：新增 155 项回归测试（可重复运行，不碰系统路径）。
- `AUDIT.md`：本报告。

## 7. 真机 bug 修复（用户 Alpine / Debian 实测反馈）

### 7.1 Alpine 安装内核失败（P1）

- **现象**：Alpine 上确认执行远程脚本后报
  `error: Only Linux distributions using systemd are supported.`，安装中止。
- **根因**：`install_xray_core` 无条件下载并执行 XTLS 官方
  `install-release.sh`，该脚本只支持 systemd；脚本自身虽有 OpenRC 服务逻辑，
  内核安装却没有 OpenRC 分支。
- **修复**：`INIT_SYSTEM=openrc` 时改走 `_install_xray_core_openrc`：
  按 `uname -m` 映射架构资产（x86_64→`Xray-linux-64.zip`、
  aarch64/arm64→`Xray-linux-arm64-v8a.zip`、armv7l→`Xray-linux-arm32-v7a.zip`、
  armv6l→`Xray-linux-arm32-v6.zip`、i386/i686→`Xray-linux-32.zip`，其余报错），
  从 Xray-core GitHub Release 下载 zip 与 `.dgst`，校验其中 SHA2-256
  （下载/校验失败中止），解压后同目录临时文件+`mv` 原子安装 `xray`
  到 `/usr/local/bin/xray`（755），`geoip.dat`/`geosite.dat`（存在才装）
  到 `/usr/local/share/xray/`（644），写二进制标记，再
  `find_and_set_xray_cmd` + `check_xray_version`。`unzip` 补入 Alpine
  基础依赖，安装函数内缺失时 `apk add --no-cache unzip` 兜底。
  临时目录用 inner 函数包裹显式清理，不用 `trap RETURN`
  （会被内层函数返回触发并覆盖已有 trap）。curl 保持 https/TLS 限制，
  zip 下载 `--max-time 300`。支持 `XRAY_VERSION` 指定版本（默认 latest），
  版本字符串白名单校验防 URL 注入。systemd 路径保持原行为。
- **测试**：mock curl/unzip/uname/apk 全链路——openrc 时不下载
  `install-release.sh`、架构映射 6 种+未知架构报错、版本 URL 与注入拒绝、
  dgst 校验失败中止且不落盘、成功安装到临时目标（755/geo 文件/标记）。

### 7.2 Debian 节点安装配置校验必败（P1）

- **现象**：Xray 26.12.22 校验报
  `unsupported config file extension: .../config.json.tmp.cU7yJJ`，
  所有节点安装/删除/路由重建/出站模式切换均失败。
- **根因**：`cfg_commit`、`delete_node`、`rebuild_route_and_outbounds`、
  `apply_outbound_mode` 用 `mktemp "${XRAY_CONFIG_FILE}.tmp.XXXXXX"`
  生成无扩展名临时文件；内核按扩展名识别格式，即使传 `-format=json`
  仍拒绝。`_cfg_commit_checked` 的参数顺序
  `run -test -format=json -c <file>` 本身正确，未改动。
- **修复**：新增 `_cfg_tmp_json`——在配置同目录 `mktemp -d .cfg-tmp.XXXXXX`
  （兼容 GNU/BusyBox mktemp，不依赖 `--suffix`），内放 `config.json`
  （目录 700、文件 600）；同文件系统保证 `mv` 原子落盘。
  `_cfg_commit_checked` 增加 `.json` 后缀防御校验，成功后清理临时目录，
  失败仍保留问题配置供排查；各调用点 jq 失败路径改用 `_cfg_tmp_cleanup`
  连目录一并清理。其余 mktemp（持久化/relays/OpenSSL/服务文件/官方安装脚本）
  不经内核校验，保持不变。
- **测试**：mock 内核模拟 26.x 扩展名拒绝——断言临时路径 `.json` 结尾、
  权限 600、成功落盘且临时目录清理、失败原配置未动且问题配置保留、
  `cfg_commit` 全链路给内核的也是 `.json`；静态断言无旧 mktemp 形态。

### 7.3 本轮测试结果

```bash
bash -n x-install.sh        # 通过
bash tests/run-tests.sh     # PASS=108 FAIL=0，退出码 0
```

仍未在真机 Alpine/Debian 上复测（本机无 xray 内核、按安全边界不改系统）；
建议用户在两台机器上各装一个节点确认，并反馈结果。

## 8. 菜单 9 卸载不干净（用户实测反馈）

### 8.1 根因

- 主菜单 9 进卸载子菜单，选项 1 `_uninstall_xray` 只删服务文件、证书、
  持久化/中转文件与 `xr`，不删 `config.json`/配置目录/备份、
  `/usr/local/share/xray`（geo 数据）、`/var/log/xray`、`/var/run/xray.pid`、
  `xray@.service` 模板与 `xray.service.d` drop-in；
- 二进制仅当 `.xray-binary.by-script` marker 存在才删，旧版或官方脚本
  安装的 `/usr/local/bin/xray` 无 marker 时必然残留；
- 选项 2 `_uninstall_all` 要求输入 `yes`，且仍漏上述路径；
- 全部 `rm ... 2>/dev/null || true` 吞错误，未复查残留就报“已卸载”。

### 8.2 修复

- 主菜单 9 直接一键卸载全部，不再进子菜单、不再问保留证书
  （`uninstall_menu`/`_uninstall_xray` 保留为兼容别名，统一走全部卸载）。
- 确认前列出删除清单并警告不可逆（节点/UUID/密码/私钥/证书全删）；
  单次 `(y/N)` 确认，`y/Y` 执行，其他/回车/EOF 取消且不删任何内容。
- 删除范围：停止+禁用服务（systemd `disable --now` + 删 unit 后
  `daemon-reload`/`reset-failed`；OpenRC `rc-service stop` +
  `rc-update del`，服务不存在容错）；`xray.service`、`xray@.service`、
  `xray.service.d`、`/etc/init.d/xray`；`/usr/local/bin/xray`
  （无 marker 也删，清单明示）及 marker 指向的异路径二进制
  （仅 basename=`xray` 的普通文件/链接）；配置目录整目录
  （config/备份/`.cfg-tmp.*`/持久化/relays/marker）；`/etc/xray`
  （含证书）、`/etc/xray-certs`、`/usr/local/share/xray`、
  `/usr/local/lib/xray-manager`、`/usr/local/bin/xr`、
  `/var/log/xray`、`/var/run/xray.pid`；清空内存节点状态。
- 不删用户下载的 `x-install.sh` 原文件（清单与完成提示均说明，
  需手动删），不删系统依赖包。
- 安全：全部删除目标先经 `_uninstall_path_safe` 全量校验
  （绝对路径、非根/系统目录、无 `..`、basename 必须与预期一致），
  任一不安全（如配置目录被环境覆盖成 `/`）整体拒绝、什么都不删。
  路径变量改为可环境覆盖（默认不变）以便测试，校验保证覆盖不致灾难删除。
- 逐项删除并记录失败，结束后复查残留：全部干净才报成功，
  有残留列出路径并返回非 0。重复卸载幂等（无文件正常完成）。

### 8.3 测试

临时目录搭全套假路径 + mock systemctl/rc-service/rc-update，新增覆盖：
菜单 9 直达与 `(y/N)` 提示静态断言、路径校验器拒绝 `/`/`/etc`/
basename 不符/相对路径、输入 n/回车/EOF 不删、输入 y 全删
（含无 marker 二进制、marker 异路径二进制、模板/drop-in/备份/日志/pid）
且内存清空与原脚本保留、systemd/OpenRC 服务命令、重复卸载幂等、
危险路径整体拒绝、rm 失败时残留列出且返回非 0。

```bash
bash -n x-install.sh        # 通过
bash tests/run-tests.sh     # PASS=155 FAIL=0，退出码 0
```

剩余风险：未在真机 systemd/OpenRC 上复测服务禁用与 unit 清理；
若用户把配置/证书目录自定义为 basename 非预期值，卸载会安全拒绝
该项并整体中止，需手动删除；卸载后若再次运行下载的脚本，
`ensure_xr_shortcut` 会重新创建 `xr` 与受保护副本（脚本自身行为，
彻底清除需同时手动删 `x-install.sh` 原文件）。
