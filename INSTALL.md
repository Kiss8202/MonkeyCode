# Sing-Box 多协议一键管理脚本 · 安装说明

本脚本用于在 Linux 服务器上一键部署并管理 sing-box 多协议节点，支持多节点共存、中转分流与 IPv4/IPv6 双栈。

## 支持的协议

- VLESS + Reality
- VLESS + TLS（ws / grpc / httpupgrade，可接 CDN）
- Hysteria2
- AnyTLS
- SOCKS5 落地

## 环境要求

- 操作系统：主流 Linux 发行版（Debian/Ubuntu、CentOS/RHEL、Alpine 等）
- 初始化系统：systemd 或 OpenRC
- 运行身份：root
- Bash：>= 4.4（关联数组与新语法需要）
- 依赖：`curl`、`openssl`、`jq`（脚本会自动尝试安装）；二维码功能需要 `qrencode`（可选）
- 内核：sing-box >= 1.12（脚本安装的为稳定版，AnyTLS 与新版 DNS 格式需要 1.12 及以上）

## 快速安装

推荐先下载再执行（脚本本身也坚持“无 pipe-to-bash”的安全约定）：

```bash
# 下载安装脚本
curl -fsSL https://raw.githubusercontent.com/Kiss8202/MonkeyCode/main/install.sh -o install.sh

# 赋予执行权限并运行
chmod +x install.sh
sudo bash install.sh
```

安装完成后会自动创建 `sb` 快捷命令，之后再次进入管理面板只需执行：

```bash
sudo sb
```

> 若你信任当前网络环境，也可使用进程替换方式直接运行：
> `sudo bash <(curl -fsSL https://raw.githubusercontent.com/Kiss8202/MonkeyCode/main/install.sh)`

## 管理面板

启动脚本后进入交互式菜单：

```
1. 安装节点（Reality / VLESS-TLS / Hy2 / AnyTLS / SOCKS5）
2. 节点信息与导入链接
3. 删除指定端口节点
4. 中转管理（按端口绑定落地 + 域名分流）
5. 网络设置（链接 IP / 出站 IP 模式）
6. 服务控制（启动/停止/重启/状态/日志）
7. 编辑配置文件（校验+重启+重载，失败可回滚）
8. 系统维护（更新内核 / 清理 / 证书续期）
9. 卸载
0. 退出
```

## 默认端口

| 协议 | 默认端口 | 传输 |
| --- | --- | --- |
| VLESS + Reality | 443 | TCP |
| Hysteria2 | 8443 | UDP |
| VLESS + TLS | 8444 | TCP（ws/grpc/httpupgrade） |
| AnyTLS | 8445 | TCP |
| SOCKS5 | 1080 | TCP |

以上默认端口可通过环境变量覆盖，例如：

```bash
DEFAULT_REALITY_PORT=443 DEFAULT_HYSTERIA_PORT=8443 sudo -E bash install.sh
```

## 出站与网络模式

- 链接 IP 模式：导入链接中使用的服务器地址（`v4` / `v6` / `both`）
- 出站 IP 模式：是否需要强制走 IPv4 或 IPv6（`v4` / `v6` / `both`，默认双栈）

两者在「网络设置」中分别切换。

## 中转分流

「中转管理」支持两种能力：

- 按端口绑定落地：将某个入站端口的流量转发到指定中转出站
- 域名分流：按 `domain` / `domain_suffix` / `domain_keyword` / `ip_cidr` 将匹配流量导向指定中转

中转信息与分流规则保存在 `/usr/local/etc/sing-box/relays.conf`。

## 证书与自动续期

- VLESS-TLS、AnyTLS 证书按端口隔离存放在 `/etc/sing-box/certs/` 下，避免多节点共享证书。
- AnyTLS 使用自建 CA 签发，可通过「系统维护 → 续期 AnyTLS 证书」手动续期。
- 需要定时续期时，可加入 cron（`renew-anytls` 为非交互子命令）：

```bash
# 每月 1 日凌晨 3 点自动续期 AnyTLS 证书
0 3 1 * * /usr/local/bin/sb renew-anytls >/dev/null 2>&1
```

## 环境变量

| 变量 | 说明 |
| --- | --- |
| `SINGBOX_BETA` | 设为 `true` 时安装测试版内核 |
| `SINGBOX_INSTALL_SHA256` | 设置后强制校验官方安装脚本的 SHA256 |
| `DEFAULT_REALITY_PORT` | Reality 默认端口 |
| `DEFAULT_HYSTERIA_PORT` | Hysteria2 默认端口 |
| `DEFAULT_VLESS_TLS_PORT` | VLESS-TLS 默认端口 |
| `DEFAULT_ANYTLS_PORT` | AnyTLS 默认端口 |
| `DEFAULT_SOCKS5_PORT` | SOCKS5 默认端口 |

## 关键路径

- 内核：`/usr/local/bin/sing-box`
- 配置目录：`/usr/local/etc/sing-box/`
- 主配置：`/usr/local/etc/sing-box/config.json`
- 持久化信息：`/usr/local/etc/sing-box/.last_singbox_script_info`
- 中继与分流：`/usr/local/etc/sing-box/relays.conf`
- 服务文件：`/etc/systemd/system/sing-box.service`（systemd）或 `/etc/init.d/sing-box`（OpenRC）

## 卸载

进入管理面板选择「9. 卸载」，支持两种方式：

- 卸载 Sing-box（可选保留配置/证书）
- 一键完全卸载（删除全部数据）

## 安全说明

- 配置写入采用临时文件 + 校验 + 原子替换，改坏可直接回滚。
- 敏感文件使用 `umask 077` 权限写入，仅 root 可读。
- 所有输入在写入配置前经过校验，避免注入与破坏。
- 建议仅在合法授权范围内使用本脚本。

## 常见问题

- 提示需要 Bash >= 4.4：请升级 bash，或改用较新的发行版。
- 提示不支持的初始化系统：需 systemd 或 OpenRC 环境。
- 安装后找不到命令：重新登录或执行 `source /etc/profile`，再使用 `sudo sb`。
- 内核版本过低：进入「系统维护 → 更新 Sing-box 内核」升级到 1.12 以上。
