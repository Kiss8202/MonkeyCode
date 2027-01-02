#!/bin/bash
# x-install.sh 回归测试：抽取函数层测试，不运行安装器主菜单，
# 不改系统路径/服务/防火墙。所有文件写入临时目录，危险命令用 mock。
# 用法: bash tests/run-tests.sh
set -u
cd "$(dirname "$0")/.." || exit 1
SCRIPT="$PWD/x-install.sh"
TMP=$(mktemp -d) || exit 1
trap 'rm -rf "$TMP"' EXIT
PASS=0; FAIL=0
ok()   { PASS=$((PASS+1)); echo "ok - $1"; }
bad()  { FAIL=$((FAIL+1)); echo "FAIL - $1"; }
check() { # check <name> <expected> <actual>
    if [ "$2" == "$3" ]; then ok "$1"; else bad "$1 (expected [$2] got [$3])"; fi
}
check_true()  { if eval "$2"; then ok "$1"; else bad "$1"; fi; }
check_false() { if eval "$2"; then bad "$1"; else ok "$1"; fi; }

# --- 静态检查 ---
bash -n "$SCRIPT" && ok "bash -n 语法" || bad "bash -n 语法"
check_true "--help 退出码 0" "bash '$SCRIPT' --help >/dev/null 2>&1"
check_false "未知参数退出码非 0" "bash '$SCRIPT' --bogus >/dev/null 2>&1"
check_true "无裸 clear (TERM=dumb 不杀脚本)" "! grep -Eq '^[[:space:]]*clear[[:space:]]*$' '$SCRIPT'"
check_true "inbound 双栈监听 ::" "[ \$(grep -c 'listen: \"::\"' '$SCRIPT') -eq 6 ]"

# --- 载入函数层（去掉入口调用）---
sed '/^main_entry "\$@"$/d; /^exit 0$/d' "$SCRIPT" > "$TMP/lib.sh"
OUTBOUND_MODE="bogus"
# shellcheck disable=SC1091
source "$TMP/lib.sh"
set +e  # lib.sh 顶部 set -e 会带入；测试层自行管理断言
check "OUTBOUND_MODE 非法值归一化" "both" "$OUTBOUND_MODE"

# 路径全部指向临时目录
XRAY_CONFIG_DIR="$TMP/xray"; mkdir -p "$XRAY_CONFIG_DIR"
XRAY_CONFIG_FILE="$XRAY_CONFIG_DIR/config.json"
PERSISTENT_INFO_FILE="$XRAY_CONFIG_DIR/.last_xray_script_info"
RELAY_FILE="$XRAY_CONFIG_DIR/relays.conf"
CERT_ROOT="$TMP/certs"; HY2_CERT_ROOT="$CERT_ROOT/hy2"
VLESS_TLS_CERT_ROOT="$CERT_ROOT/vless-tls"; LEGACY_XRAY_CERT_DIR="$TMP/legacy-certs"

# --- 校验器 ---
check_true  "is_public_ipv4 公网"        "is_public_ipv4 8.8.8.8"
check_false "is_public_ipv4 私有"        "is_public_ipv4 192.168.1.1"
check_false "is_public_ipv4 CGNAT"       "is_public_ipv4 100.64.0.1"
check_false "is_public_ipv4 越界"        "is_public_ipv4 999.1.1.1"
check_true  "is_public_ipv6 公网"        "is_public_ipv6 2606:4700:4700::1111"
check_false "is_public_ipv6 文档段"      "is_public_ipv6 2001:db8::1"
check_false "is_public_ipv6 链路本地"    "is_public_ipv6 fe80::1"
check_false "is_public_ipv6 回环"        "is_public_ipv6 ::1"
check_true  "is_valid_port 443"          "is_valid_port 443"
check_false "is_valid_port 前导零"       "is_valid_port 0443"
check_false "is_valid_port 越界"         "is_valid_port 65536"
check_true  "is_valid_domain"            "is_valid_domain www.example.com"
check_false "is_valid_domain 单标签"     "is_valid_domain localhost"
check_false "is_valid_domain 下划线"     "is_valid_domain a_b.example.com"
check_true  "is_valid_uuid"              "is_valid_uuid 123e4567-e89b-12d3-a456-426614174000"
check_false "is_valid_uuid 坏格式"       "is_valid_uuid not-a-uuid"
check_true  "is_valid_ip_cidr v4"        "is_valid_ip_cidr 10.0.0.0/8"
check_false "is_valid_ip_cidr 掩码越界"  "is_valid_ip_cidr 10.0.0.0/33"
check_true  "is_valid_hop_interval 范围" "is_valid_hop_interval 5-10"
check_false "is_valid_hop_interval 太小" "is_valid_hop_interval 3"
check_true  "is_valid_port_range"        "is_valid_port_range 20000-50000"
check_false "is_valid_port_range 逆序"   "is_valid_port_range 50000-20000"
check_true  "is_safe_secret 正常"        "is_safe_secret 'abcDEF123!@%'"
check_false "is_safe_secret 引号"        "is_safe_secret 'a\"b'"
check_false "is_safe_secret 空格"        "is_safe_secret 'a b'"

# --- URL 编解码 ---
check "url_encode 空格/斜杠/UTF-8" "a%20b%2F%C3%A9" "$(url_encode 'a b/é')"
check "url_decode 正常"            "a b/c"           "$(url_decode 'a%20b%2Fc')"
check "url_decode 畸形%不阻断后续" "%zzAB"           "$(url_decode '%zz%41%42')"
check "url_decode 控制字符拒绝"    "%0a%1b"          "$(url_decode '%0a%1b')"
check "url_decode 加号不转空格"    "a+b"             "$(url_decode 'a+b')"
check "url_decode 尾部残缺%"       "abc%4"           "$(url_decode 'abc%4')"

# --- _link_param ---
check "_link_param 取值并解码" "/a b" "$(_link_param 'type=ws&path=%2Fa%20b' path)"
check_false "_link_param 无等号不误报" "_link_param 'security&x=1' security >/dev/null"
check "_link_param glob 字符不展开" "*" "$(_link_param 'path=*&x=1' path)"
check_false "_link_param 不存在返回1" "_link_param 'a=1' b >/dev/null"

# --- hex2bin ---
check "hex2bin 正常" "AB" "$(hex2bin 4142)"
check_false "hex2bin 非法 hex 拒绝" "hex2bin zz >/dev/null 2>&1"
check_false "hex2bin 奇数长度拒绝" "hex2bin 414 >/dev/null 2>&1"

# --- 日志不解释转义序列 ---
check "info 不解释 \\\\033" "[INFO] \\033[31mX" "$(info '\033[31mX')"
check "info 不解释 \\\\c 截断" "[INFO] a\\cb" "$(info 'a\cb')"

# --- 随机密码长度 (128-bit) ---
check "generate_random_password 32 hex" "32" "$(generate_random_password | tr -d '\n' | wc -c)"

# --- prompt_secret 静默读取仍可输入 ---
got=""; printf 'mysecret123\n' > "$TMP/in1"
prompt_secret "密码" got 16 < "$TMP/in1" >/dev/null
check "prompt_secret 自定义密码" "mysecret123" "$got"

# --- 端口冲突: 自身 tag 排除, 其他同层节点仍拦截 ---
cat > "$XRAY_CONFIG_FILE" <<'JSON'
{"inbounds":[
 {"tag":"vless-in-443","port":443,"protocol":"vless"},
 {"tag":"vless-tls-in-443","port":443,"protocol":"vless","streamSettings":{"network":"ws"}},
 {"tag":"hy2-in-443","port":443,"protocol":"hysteria","streamSettings":{"network":"hysteria"}}
]}
JSON
check "_port_conflict_tag 排除自身后报其他" "vless-tls-in-443" "$(_port_conflict_tag 443 tcp vless-in-443)"
check "_port_conflict_tag udp 只看 hy2"     "hy2-in-443"       "$(_port_conflict_tag 443 udp '')"
check "_port_conflict_tag 无冲突为空"       ""                 "$(_port_conflict_tag 8443 tcp '')"

# --- cfg_load_inbounds 类型校验 ---
echo '{"inbounds":{"tag":"x"}}' > "$XRAY_CONFIG_FILE"
check_false "cfg_load_inbounds inbounds 非数组拒绝" "cfg_load_inbounds 2>/dev/null"
echo '[]' > "$XRAY_CONFIG_FILE"
check_false "cfg_load_inbounds 顶层非对象拒绝" "cfg_load_inbounds 2>/dev/null"
echo '{"inbounds":[{"tag":"vless-in-443"}]}' > "$XRAY_CONFIG_FILE"
check_true "cfg_load_inbounds 正常" "cfg_load_inbounds 2>/dev/null"

# --- add_*_inbound 生成双栈监听 ---
CFG_INBOUNDS="[]"
add_socks5_inbound 52805 user1 pass1
check "add_socks5_inbound listen ::" "::" "$(jq -r '.[0].listen' <<< "$CFG_INBOUNDS")"
CFG_INBOUNDS="[]"
add_reality_inbound 443 123e4567-e89b-12d3-a456-426614174000 privkey www.microsoft.com abcd1234
check "add_reality_inbound listen ::" "::" "$(jq -r '.[0].listen' <<< "$CFG_INBOUNDS")"

# --- 持久化往返 ---
NODE_REALITY_UUID[443]="123e4567-e89b-12d3-a456-426614174000"
NODE_REALITY_SNI[443]="www.microsoft.com"
save_persistent_info && ok "save_persistent_info 成功" || bad "save_persistent_info 成功"
check_true "持久化文件含 end 标记" "grep -q '^# end' '$PERSISTENT_INFO_FILE'"
check "持久化文件权限 600" "600" "$(stat -c %a "$PERSISTENT_INFO_FILE")"
NODE_REALITY_UUID=(); NODE_REALITY_SNI=()
load_persistent_info >/dev/null
check "load_persistent_info 往返 UUID" "123e4567-e89b-12d3-a456-426614174000" "${NODE_REALITY_UUID[443]:-}"

# --- 中转: 悬空引用清理 + 往返 ---
RELAY_JSON["vless-deadbeef"]='{"protocol":"vless","tag":"vless-deadbeef"}'
RELAY_DESC["vless-deadbeef"]="test relay"
NODE_REALITY_RELAY[443]="vless-deadbeef"
NODE_HY2_RELAY[8443]="vless-00000000"
DOMAIN_ROUTES=("vless-in-443|domain_suffix|example.com|vless-deadbeef"
               "all|domain_keyword|ads|vless-11111111")
save_relays_to_file && ok "save_relays_to_file 成功" || bad "save_relays_to_file 成功"
# 手工追加悬空 BIND/ROUTE 模拟 relays.conf 被改坏/中转被删
echo "BIND|hy2|8443|vless-00000000" >> "$RELAY_FILE"
echo "ROUTE|all|domain_keyword|ads|vless-11111111" >> "$RELAY_FILE"
load_relays_from_file
check "load_relays 保留有效绑定" "vless-deadbeef" "${NODE_REALITY_RELAY[443]:-}"
check "load_relays 清理悬空绑定" "" "${NODE_HY2_RELAY[8443]:-}"
check "load_relays 清理悬空分流" "1" "${#DOMAIN_ROUTES[@]}"

# --- relay_gen_tag 碰撞重试 (mock openssl 先返回已占用值) ---
RELAY_JSON["socks-deadbeef"]='{}'
cat > "$TMP/openssl_stub.sh" <<'EOS'
openssl() {
    if [ "$1" == "rand" ]; then
        local n=0; [ -f "$TMP/counter" ] && n=$(cat "$TMP/counter")
        n=$((n+1)); echo "$n" > "$TMP/counter"
        if [ "$n" -eq 1 ]; then echo deadbeef; else echo cafebabe; fi
    else command openssl "$@"; fi
}
EOS
# shellcheck disable=SC1091
source "$TMP/openssl_stub.sh"
check "relay_gen_tag 碰撞后重试" "socks-cafebabe" "$(relay_gen_tag socks)"
unset -f openssl

# --- 中转扁平 settings (Xray >= v26.12.22 移除 vnext/servers) ---
parse_relay_socks5 "socks5://user:pass@1.2.3.4:1080" "flat socks" >/dev/null
_flat_tag=""; for _t in "${!RELAY_JSON[@]}"; do case "$_t" in socks-*) [ "${RELAY_DESC[$_t]:-}" == "flat socks" ] && _flat_tag="$_t" ;; esac; done
check "新建 SOCKS5 中转扁平 settings" "1.2.3.4:1080:user" \
    "$(jq -r '.settings | "\(.address):\(.port):\(.user)"' <<< "${RELAY_JSON[$_flat_tag]:-{\}}")"
check_true "新建 SOCKS5 中转无 servers 嵌套" \
    "[ \"\$(jq -r '.settings | has(\"servers\")' <<< \"\${RELAY_JSON[$_flat_tag]:-{}}\")\" == \"false\" ]"
parse_relay_vless "vless://123e4567-e89b-12d3-a456-426614174000@1.2.3.4:443?encryption=none&security=reality&sni=www.microsoft.com&fp=chrome&pbk=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA&sid=abcd&type=tcp&flow=xtls-rprx-vision" "flat vless" >/dev/null
_flat_tag=""; for _t in "${!RELAY_JSON[@]}"; do case "$_t" in vless-*) [ "${RELAY_DESC[$_t]:-}" == "flat vless" ] && _flat_tag="$_t" ;; esac; done
check "新建 VLESS 中转扁平 settings" "1.2.3.4:443:xtls-rprx-vision" \
    "$(jq -r '.settings | "\(.address):\(.port):\(.flow)"' <<< "${RELAY_JSON[$_flat_tag]:-{\}}")"
check_true "新建 VLESS 中转无 vnext 嵌套" \
    "[ \"\$(jq -r '.settings | has(\"vnext\")' <<< \"\${RELAY_JSON[$_flat_tag]:-{}}\")\" == \"false\" ]"
# 存量旧格式 relays.conf 加载时自动迁移
_legacy_vless='{"protocol":"vless","tag":"vless-abcdef01","settings":{"vnext":[{"address":"5.6.7.8","port":8443,"users":[{"id":"123e4567-e89b-12d3-a456-426614174000","encryption":"none","flow":"xtls-rprx-vision"}]}]}}'
_legacy_socks='{"protocol":"socks","tag":"socks-abcdef02","settings":{"servers":[{"address":"9.9.9.9","port":1080,"users":[{"user":"u1","pass":"p1"}]}]}}'
{
    echo "RELAY|vless-abcdef01|legacy vless|$(printf '%s' "$_legacy_vless" | openssl base64 -A)"
    echo "RELAY|socks-abcdef02|legacy socks|$(printf '%s' "$_legacy_socks" | openssl base64 -A)"
    echo "# end"
} > "$RELAY_FILE"
load_relays_from_file
check "存量 VLESS 中转迁移扁平" "5.6.7.8:8443:xtls-rprx-vision:false" \
    "$(jq -r '.settings | "\(.address):\(.port):\(.flow):\(has("vnext"))"' <<< "${RELAY_JSON[vless-abcdef01]:-{\}}")"
check "存量 SOCKS5 中转迁移扁平" "9.9.9.9:1080:u1:false" \
    "$(jq -r '.settings | "\(.address):\(.port):\(.user):\(has("servers"))"' <<< "${RELAY_JSON[socks-abcdef02]:-{\}}")"

# --- 证书复用: 过期证书必须重新生成 ---
mkdir -p "$HY2_CERT_ROOT/8443"
_make_self_signed "www.example.com" "$HY2_CERT_ROOT/8443/cert.pem" "$HY2_CERT_ROOT/8443/private.key" 0 >/dev/null 2>&1
check_false "过期证书不可复用" "_cert_reusable '$HY2_CERT_ROOT/8443/cert.pem' '$HY2_CERT_ROOT/8443/private.key' www.example.com"
generate_hy2_cert 8443 www.example.com >/dev/null 2>&1
check_true "generate_hy2_cert 重生成后可复用" "_cert_reusable '$HY2_CERT_ROOT/8443/cert.pem' '$HY2_CERT_ROOT/8443/private.key' www.example.com"
fp1=$(cert_fp_hex "$HY2_CERT_ROOT/8443/cert.pem")
generate_hy2_cert 8443 www.example.com >/dev/null 2>&1
check "有效证书复用不换指纹" "$fp1" "$(cert_fp_hex "$HY2_CERT_ROOT/8443/cert.pem")"
# 私钥不配对不可复用
openssl ecparam -genkey -name prime256v1 -out "$TMP/other.key" 2>/dev/null
check_false "证书与私钥不配对不可复用" "_cert_reusable '$HY2_CERT_ROOT/8443/cert.pem' '$TMP/other.key' www.example.com"

# --- start_xray_service 轮询等待 (mock svc) ---
(
    svc_restart() { return 0; }
    sleep() { :; }
    _cnt=0
    svc_is_active() { _cnt=$((_cnt+1)); [ "$_cnt" -ge 3 ]; }
    start_xray_service >/dev/null 2>&1 && echo started || echo failed
) > "$TMP/start_out"
check "start_xray_service 慢启动轮询成功" "started" "$(cat "$TMP/start_out")"

# --- modify_node_config 不能覆盖已有同协议节点 ---
NODE_REALITY_UUID[443]="11111111-1111-4111-8111-111111111111"
NODE_REALITY_UUID[8443]="22222222-2222-4222-8222-222222222222"
NODE_REALITY_SNI[443]="www.microsoft.com"; NODE_REALITY_SNI[8443]="www.microsoft.com"
echo '{"inbounds":[{"tag":"vless-in-443","port":443,"protocol":"vless"},{"tag":"vless-in-8443","port":8443,"protocol":"vless"}]}' > "$XRAY_CONFIG_FILE"
# 无论序号1对应哪个端口, 输入另一端口都不得删除/覆盖任一节点
printf '1\n8443\n' > "$TMP/in2"
modify_node_config < "$TMP/in2" >/dev/null 2>&1
check "改端口不覆盖同协议节点(443保留)" "11111111-1111-4111-8111-111111111111" "${NODE_REALITY_UUID[443]:-}"
check "改端口不覆盖同协议节点(8443保留)" "22222222-2222-4222-8222-222222222222" "${NODE_REALITY_UUID[8443]:-}"

# --- TERM=dumb 菜单不退出异常 ---
( TERM=dumb; export TERM; XRAY_CMD=""; ( show_menu </dev/null >/dev/null 2>&1 ); echo "rc=$?" ) > "$TMP/menu_out"
check "TERM=dumb show_menu EOF 正常退出" "rc=0" "$(cat "$TMP/menu_out")"

# --- 真机 bug 2: 配置临时文件必须 .json 结尾 (Xray 26.x 按扩展名识别) ---
check_true "无无扩展名配置临时文件 mktemp" "! grep -Fq 'mktemp \"\${XRAY_CONFIG_FILE}.tmp' '$SCRIPT'"
cat > "$TMP/mock-xray" <<'EOS'
#!/bin/bash
# 模拟 Xray 26.x: 配置文件无 .json 扩展名直接拒绝; 内容含 BAD 时校验失败
echo "$*" >> "$MOCK_XRAY_LOG"
cfg=""
while [ $# -gt 0 ]; do [ "$1" == "-c" ] && cfg="$2"; shift; done
case "$cfg" in *.json) ;; *) echo "unsupported config file extension: $cfg" >&2; exit 1 ;; esac
grep -q BAD "$cfg" && exit 1
exit 0
EOS
chmod +x "$TMP/mock-xray"
export MOCK_XRAY_LOG="$TMP/mock_xray.log"; : > "$MOCK_XRAY_LOG"
XRAY_CMD="$TMP/mock-xray"
echo '{"inbounds":[],"marker":"old"}' > "$XRAY_CONFIG_FILE"
ctmp=$(_cfg_tmp_json)
check_true "_cfg_tmp_json 以 .json 结尾" "[[ '$ctmp' == *.json ]]"
check "_cfg_tmp_json 文件权限 600" "600" "$(stat -c %a "$ctmp")"
echo '{"inbounds":[],"marker":"new"}' > "$ctmp"
check_true "_cfg_commit_checked 成功落盘" "_cfg_commit_checked '$ctmp' >/dev/null 2>&1"
check "落盘内容为新配置" "new" "$(jq -r .marker "$XRAY_CONFIG_FILE")"
check_true "成功后临时目录已清理" "[ ! -e '$(dirname "$ctmp")' ]"
check_true "mock 内核收到 .json 文件" "grep -q 'run -test -format=json -c .*config.json' '$MOCK_XRAY_LOG'"
ctmp=$(_cfg_tmp_json); echo '{"inbounds":[],"marker":"BAD"}' > "$ctmp"
check_false "_cfg_commit_checked 校验失败返回非0" "_cfg_commit_checked '$ctmp' >/dev/null 2>&1"
check "失败时原配置未改动" "new" "$(jq -r .marker "$XRAY_CONFIG_FILE")"
check_true "失败时问题配置保留供排查" "[ -f '$ctmp' ]"
_cfg_tmp_cleanup "$ctmp"
# cfg_commit 全链路也必须给内核 .json
CFG_INBOUNDS='[]'; RELAY_JSON=(); DOMAIN_ROUTES=()
: > "$MOCK_XRAY_LOG"
check_true "cfg_commit 成功" "cfg_commit >/dev/null 2>&1"
check_true "cfg_commit 内核收到 .json" "grep -q 'config.json' '$MOCK_XRAY_LOG'"

# --- 真机 bug 1: Alpine/OpenRC 直装发行包, 不走官方 systemd 脚本 ---
# 架构映射 (mock uname)
for pair in "x86_64 Xray-linux-64.zip" "aarch64 Xray-linux-arm64-v8a.zip" \
            "arm64 Xray-linux-arm64-v8a.zip" "armv7l Xray-linux-arm32-v7a.zip" \
            "armv6l Xray-linux-arm32-v6.zip" "i686 Xray-linux-32.zip"; do
    set -- $pair
    got=$( MOCK_ARCH="$1"; uname() { echo "$MOCK_ARCH"; }; _xray_release_asset )
    check "架构映射 $1" "$2" "$got"
done
check_false "未知架构报错" "( uname() { echo riscv64; }; _xray_release_asset >/dev/null )"
# 版本 URL 拼装与注入防护
check "XRAY_VERSION latest URL" "https://github.com/XTLS/Xray-core/releases/latest/download" \
    "$( XRAY_VERSION=latest; _xray_release_base_url )"
check "XRAY_VERSION 指定版本 URL" "https://github.com/XTLS/Xray-core/releases/download/v26.1.23" \
    "$( XRAY_VERSION=26.1.23; _xray_release_base_url )"
check_false "XRAY_VERSION 注入拒绝" "( XRAY_VERSION='v1.2.3;rm -rf /'; _xray_release_base_url >/dev/null )"

# mock curl/unzip/uname/apk 全链路
MOCKBIN="$TMP/mockbin"; mkdir -p "$MOCKBIN"
export MOCK_LOG="$TMP/alpine_mock.log"
cat > "$MOCKBIN/curl" <<'EOS'
#!/bin/bash
echo "curl $*" >> "$MOCK_LOG"
out=""; url=""
while [ $# -gt 0 ]; do
    case "$1" in -o) out="$2"; shift 2 ;; http*) url="$1"; shift ;; *) shift ;; esac
done
case "$url" in
    *.dgst) printf 'MD5= 00\nSHA2-256= %s\nSHA2-512= 00\n' "$MOCK_DGST_SHA" > "$out" ;;
    *.zip)  printf 'fake-zip' > "$out" ;;
    *)      printf 'unexpected' > "$out" ;;
esac
EOS
cat > "$MOCKBIN/unzip" <<'EOS'
#!/bin/bash
echo "unzip $*" >> "$MOCK_LOG"
dir=""
while [ $# -gt 0 ]; do [ "$1" == "-d" ] && dir="$2"; shift; done
mkdir -p "$dir"
printf '#!/bin/bash\necho "Xray 26.12.22 (mock)"\n' > "$dir/xray"; chmod +x "$dir/xray"
echo geoip > "$dir/geoip.dat"; echo geosite > "$dir/geosite.dat"
EOS
printf '#!/bin/bash\necho "${MOCK_ARCH:-x86_64}"\n' > "$MOCKBIN/uname"
printf '#!/bin/bash\necho "apk $*" >> "$MOCK_LOG"\n' > "$MOCKBIN/apk"
chmod +x "$MOCKBIN"/*
export MOCK_DGST_SHA=$(printf 'fake-zip' | sha256sum | awk '{print $1}')

run_alpine_install() { # $1=目标根目录 $2=dgst sha
    (
        PATH="$MOCKBIN:$PATH"; export PATH MOCK_LOG
        MOCK_DGST_SHA="$2"; export MOCK_DGST_SHA
        INIT_SYSTEM="openrc"; XRAY_VERSION="latest"
        XRAY_INSTALL_PATH_EXPECTED="$1/bin/xray"
        XRAY_SHARE_DIR="$1/share/xray"
        XRAY_CONFIG_DIR="$1/etc/xray"; XRAY_CONFIG_FILE="$XRAY_CONFIG_DIR/config.json"
        XRAY_BIN_MARKER="$XRAY_CONFIG_DIR/.xray-binary.by-script"
        install_xray_core force >/dev/null 2>&1
    )
}
: > "$MOCK_LOG"
check_true "Alpine 直装成功" "run_alpine_install '$TMP/alpine1' '$MOCK_DGST_SHA'"
check_true "Alpine 不下载官方 install-release.sh" "! grep -q 'install-release' '$MOCK_LOG'"
check_true "Alpine 下载对应架构 zip" "grep -q 'Xray-linux-64.zip' '$MOCK_LOG'"
check_true "Alpine 下载 .dgst 校验" "grep -q 'Xray-linux-64.zip.dgst' '$MOCK_LOG'"
check "Alpine xray 权限 755" "755" "$(stat -c %a "$TMP/alpine1/bin/xray")"
check_true "Alpine geoip.dat 已装" "[ -f '$TMP/alpine1/share/xray/geoip.dat' ]"
check_true "Alpine geosite.dat 已装" "[ -f '$TMP/alpine1/share/xray/geosite.dat' ]"
check "Alpine 写二进制标记" "$TMP/alpine1/bin/xray" "$(cat "$TMP/alpine1/etc/xray/.xray-binary.by-script")"
: > "$MOCK_LOG"
check_false "Alpine dgst 校验失败中止" "run_alpine_install '$TMP/alpine2' '0000000000000000000000000000000000000000000000000000000000000000'"
check_true "校验失败不落盘二进制" "[ ! -e '$TMP/alpine2/bin/xray' ]"
check_true "校验失败也不走官方脚本" "! grep -q 'install-release' '$MOCK_LOG'"

# --- 菜单9 一键卸载全部 (y/N 确认, 全套假路径 + mock 服务命令) ---
check_true "主菜单9直接一键卸载(无子菜单)" "grep -Fq '9) _uninstall_all; pause ;;' '$SCRIPT'"
check_true "卸载确认提示为 (y/N)" "grep -Fq '确认一键卸载全部？(y/N): ' '$SCRIPT'"
check_false "_uninstall_path_safe 拒绝根目录" "_uninstall_path_safe / xray"
check_false "_uninstall_path_safe 拒绝 /etc" "_uninstall_path_safe /etc xray"
check_false "_uninstall_path_safe 拒绝 basename 不符" "_uninstall_path_safe /usr/local/bin/bash xray"
check_false "_uninstall_path_safe 拒绝相对路径" "_uninstall_path_safe relative/xray xray"
check_true  "_uninstall_path_safe 接受正常路径" "_uninstall_path_safe /usr/local/etc/xray xray"

# 搭全套假安装树: $1=根目录; 设置全部路径变量并建文件 (含无 marker 场景另行处理)
setup_uninstall_tree() {
    local R="$1"
    INIT_SYSTEM="systemd"
    XRAY_SERVICE_FILE="$R/systemd/xray.service"
    XRAY_OPENRC_SERVICE_FILE="$R/init.d/xray"
    XRAY_INSTALL_PATH_EXPECTED="$R/bin/xray"
    XRAY_CONFIG_DIR="$R/etc-local/xray"; XRAY_CONFIG_FILE="$XRAY_CONFIG_DIR/config.json"
    XRAY_BIN_MARKER="$XRAY_CONFIG_DIR/.xray-binary.by-script"
    PERSISTENT_INFO_FILE="$XRAY_CONFIG_DIR/.last_xray_script_info"
    RELAY_FILE="$XRAY_CONFIG_DIR/relays.conf"
    XRAY_ETC_DIR="$R/etc/xray"; CERT_ROOT="$XRAY_ETC_DIR/certs"
    HY2_CERT_ROOT="$CERT_ROOT/hy2"; VLESS_TLS_CERT_ROOT="$CERT_ROOT/vless-tls"
    LEGACY_XRAY_CERT_DIR="$R/etc/xray-certs"
    XRAY_SHARE_DIR="$R/share/xray"; XRAY_MANAGER_DIR="$R/lib/xray-manager"
    XR_SHORTCUT="$R/bin/xr"; XRAY_LOG_DIR="$R/log/xray"; XRAY_PID_FILE="$R/run/xray.pid"
    mkdir -p "$R/systemd/xray.service.d" "$R/init.d" "$R/bin" "$XRAY_CONFIG_DIR/.cfg-tmp.abc" \
        "$HY2_CERT_ROOT/8443" "$LEGACY_XRAY_CERT_DIR" "$XRAY_SHARE_DIR" \
        "$XRAY_MANAGER_DIR" "$XRAY_LOG_DIR" "$R/run" "$R/altbin" "$R/work"
    echo svc > "$XRAY_SERVICE_FILE"; echo tpl > "$R/systemd/xray@.service"
    echo drop > "$R/systemd/xray.service.d/override.conf"
    echo openrc > "$XRAY_OPENRC_SERVICE_FILE"
    echo bin > "$XRAY_INSTALL_PATH_EXPECTED"; echo altbin > "$R/altbin/xray"
    echo '{}' > "$XRAY_CONFIG_FILE"; echo bak > "$XRAY_CONFIG_FILE.bak.123"
    echo tmp > "$XRAY_CONFIG_DIR/.cfg-tmp.abc/config.json"
    echo info > "$PERSISTENT_INFO_FILE"; echo relay > "$RELAY_FILE"
    printf '%s\n' "$R/altbin/xray" > "$XRAY_BIN_MARKER"
    echo cert > "$HY2_CERT_ROOT/8443/cert.pem"; echo legacy > "$LEGACY_XRAY_CERT_DIR/cert.pem"
    echo geo > "$XRAY_SHARE_DIR/geoip.dat"; echo mgr > "$XRAY_MANAGER_DIR/xray-manager.sh"
    echo xr > "$XR_SHORTCUT"; echo log > "$XRAY_LOG_DIR/access.log"; echo 123 > "$XRAY_PID_FILE"
    echo script > "$R/work/x-install.sh"
}
# mock systemctl 记录调用
cat > "$TMP/mock-systemctl" <<'EOS'
#!/bin/bash
echo "systemctl $*" >> "$MOCK_SVC_LOG"
EOS
chmod +x "$TMP/mock-systemctl"
export MOCK_SVC_LOG="$TMP/svc_mock.log"

# 输入 n / 回车 / EOF: 不删任何东西
for ans in n "" EOF; do
    R="$TMP/uninst-cancel-$ans"; [ "$ans" == "EOF" ] && R="$TMP/uninst-cancel-eof"
    (
        setup_uninstall_tree "$R"; SVC_SYSTEMCTL="$TMP/mock-systemctl"
        if [ "$ans" == "EOF" ]; then _uninstall_all </dev/null >/dev/null 2>&1
        else printf '%s\n' "$ans" | _uninstall_all >/dev/null 2>&1; fi
        echo "rc=$?"
    ) > "$TMP/uninst_cancel_out"
    check "卸载取消($ans)返回0" "rc=0" "$(cat "$TMP/uninst_cancel_out")"
    check_true "卸载取消($ans)不删配置" "[ -f '$R/etc-local/xray/config.json' ]"
    check_true "卸载取消($ans)不删二进制" "[ -f '$R/bin/xray' ]"
done

# 输入 y: 全删干净 (含 marker 指向的 alt 二进制), 内存清空, 原脚本保留
R="$TMP/uninst-y"; : > "$MOCK_SVC_LOG"
(
    setup_uninstall_tree "$R"; SVC_SYSTEMCTL="$TMP/mock-systemctl"
    NODE_REALITY_UUID[443]="x"; NODE_HY2_PASSWORD[8443]="y"; RELAY_JSON[t]="{}"
    printf 'y\n' > "$TMP/uninst_y_in"
    _uninstall_all < "$TMP/uninst_y_in" > "$TMP/uninst_y_out" 2>&1
    echo "rc=$? nodes=$(( ${#NODE_REALITY_UUID[@]} + ${#NODE_HY2_PASSWORD[@]} + ${#RELAY_JSON[@]} ))"
) > "$TMP/uninst_y_rc"
check "卸载y成功且内存清空" "rc=0 nodes=0" "$(cat "$TMP/uninst_y_rc")"
for gone in "systemd/xray.service" "systemd/xray@.service" "systemd/xray.service.d" \
            "init.d/xray" "bin/xray" "altbin/xray" "etc-local/xray" "etc/xray" \
            "etc/xray-certs" "share/xray" "lib/xray-manager" "bin/xr" "log/xray" "run/xray.pid"; do
    check_true "卸载y删除 $gone" "[ ! -e '$R/$gone' ]"
done
check_true "卸载y保留下载的 x-install.sh" "[ -f '$R/work/x-install.sh' ]"
check_true "卸载y清单含不可逆警告" "grep -q '不可逆' '$TMP/uninst_y_out'"
check_true "卸载y执行 disable --now" "grep -q 'systemctl disable --now xray' '$MOCK_SVC_LOG'"
check_true "卸载y执行 daemon-reload" "grep -q 'systemctl daemon-reload' '$MOCK_SVC_LOG'"
check_true "卸载y执行 reset-failed" "grep -q 'systemctl reset-failed xray' '$MOCK_SVC_LOG'"

# 无 marker 时默认二进制也删 (旧版/官方脚本安装残留主因)
R="$TMP/uninst-nomarker"
(
    setup_uninstall_tree "$R"; SVC_SYSTEMCTL="$TMP/mock-systemctl"
    rm -f "$XRAY_BIN_MARKER"
    printf 'Y\n' | _uninstall_all >/dev/null 2>&1; echo "rc=$?"
) > "$TMP/uninst_nm_rc"
check "无marker卸载返回0" "rc=0" "$(cat "$TMP/uninst_nm_rc")"
check_true "无marker也删默认二进制" "[ ! -e '$R/bin/xray' ]"

# 幂等: 已卸载干净再跑一次仍成功
(
    setup_uninstall_tree "$R"; SVC_SYSTEMCTL="$TMP/mock-systemctl"
    printf 'y\n' | _uninstall_all >/dev/null 2>&1
    printf 'y\n' | _uninstall_all >/dev/null 2>&1; echo "rc=$?"
) > "$TMP/uninst_idem_rc"
check "重复卸载幂等返回0" "rc=0" "$(cat "$TMP/uninst_idem_rc")"

# 危险路径: 配置目录被覆盖成 / 时整体拒绝, 什么都不删
R="$TMP/uninst-danger"
(
    setup_uninstall_tree "$R"; SVC_SYSTEMCTL="$TMP/mock-systemctl"
    XRAY_CONFIG_DIR="/"
    printf 'y\n' | _uninstall_all > "$TMP/uninst_danger_out" 2>&1; echo "rc=$?"
) > "$TMP/uninst_danger_rc"
check "危险路径卸载拒绝返回非0" "rc=1" "$(cat "$TMP/uninst_danger_rc")"
check_true "危险路径拒绝时不删二进制" "[ -f '$R/bin/xray' ]"
check_true "危险路径拒绝时不删证书" "[ -f '$R/etc/xray/certs/hy2/8443/cert.pem' ]"

# 残留复查: rm 对日志目录失败时返回非0并列出残留, 不假装成功
R="$TMP/uninst-residual"
(
    setup_uninstall_tree "$R"; SVC_SYSTEMCTL="$TMP/mock-systemctl"
    rm() {
        local a
        for a in "$@"; do [ "$a" == "$XRAY_LOG_DIR" ] && return 1; done
        command rm "$@"
    }
    printf 'y\n' | _uninstall_all > "$TMP/uninst_res_out" 2>&1; echo "rc=$?"
) > "$TMP/uninst_res_rc"
check "有残留时卸载返回非0" "rc=1" "$(cat "$TMP/uninst_res_rc")"
check_true "残留清单列出日志目录" "grep -q '$R/log/xray' '$TMP/uninst_res_out'"
check_true "残留外其余已删" "[ ! -e '$R/etc-local/xray' ]"

# OpenRC: rc-service stop + rc-update del, init 文件删除
R="$TMP/uninst-openrc"; : > "$TMP/rc_mock.log"
(
    setup_uninstall_tree "$R"; INIT_SYSTEM="openrc"
    rc-service() { echo "rc-service $*" >> "$TMP/rc_mock.log"; }
    rc-update() { echo "rc-update $*" >> "$TMP/rc_mock.log"; }
    printf 'y\n' | _uninstall_all >/dev/null 2>&1; echo "rc=$?"
) > "$TMP/uninst_rc_rc"
check "OpenRC卸载返回0" "rc=0" "$(cat "$TMP/uninst_rc_rc")"
check_true "OpenRC执行 rc-service stop" "grep -q 'rc-service xray stop' '$TMP/rc_mock.log'"
check_true "OpenRC执行 rc-update del" "grep -q 'rc-update del xray default' '$TMP/rc_mock.log'"
check_true "OpenRC删除 init 文件" "[ ! -e '$R/init.d/xray' ]"


echo "----------------------------------------"
echo "PASS=$PASS FAIL=$FAIL"
[ "$FAIL" -eq 0 ]
