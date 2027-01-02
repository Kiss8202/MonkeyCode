#!/bin/bash
# install.sh 回归测试：临时目录 + mock，不运行安装器主菜单，
# 不触碰系统路径/服务/防火墙/证书目录。
# 用法: bash tests/run-tests-install.sh
set -u
cd "$(dirname "$0")/.." || exit 1
SRC="$PWD/install.sh"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
PASS=0; FAIL=0; FAILED=()

ok()   { PASS=$((PASS+1)); echo "ok - $1"; }
bad()  { FAIL=$((FAIL+1)); FAILED+=("$1"); echo "FAIL - $1"; }
# assert_eq name expected actual
assert_eq() { if [ "$2" == "$3" ]; then ok "$1"; else bad "$1 (期望 [$2] 实际 [$3])"; fi; }
assert_contains() { case "$3" in *"$2"*) ok "$1" ;; *) bad "$1 (未包含 [$2]: $3)" ;; esac; }
assert_not_contains() { case "$3" in *"$2"*) bad "$1 (不应包含 [$2])" ;; *) ok "$1" ;; esac; }
assert_rc() { local name="$1" want="$2"; shift 2; "$@" >/dev/null 2>&1; local rc=$?; if [ "$rc" -eq "$want" ]; then ok "$name"; else bad "$name (期望 rc=$want 实际 rc=$rc)"; fi; }

# 在子 shell 中 source 脚本（入口守卫保证不进菜单），并把路径重定向到临时目录
# 用法: in_script 'bash 代码'   —— 代码中可用 $T 表示该用例临时目录
CASE_N=0
in_script() {
    CASE_N=$((CASE_N+1))
    local t="$TMP/case$CASE_N"; mkdir -p "$t"
    T="$t" SRC="$SRC" bash -c '
        set +e
        source "$SRC" >/dev/null 2>&1
        set +e
        SINGBOX_CONFIG_DIR="$T/etc/sing-box"
        SINGBOX_CONFIG_FILE="$SINGBOX_CONFIG_DIR/config.json"
        PERSISTENT_INFO_FILE="$SINGBOX_CONFIG_DIR/.last_singbox_script_info"
        RELAY_FILE="$SINGBOX_CONFIG_DIR/relays.conf"
        SINGBOX_BIN_MARKER="$SINGBOX_CONFIG_DIR/.sing-box-binary.by-script"
        CERT_ROOT="$T/certs"
        HY2_CERT_ROOT="$CERT_ROOT/hy2"
        VLESS_TLS_CERT_ROOT="$CERT_ROOT/vless-tls"
        ANYTLS_CERT_ROOT="$CERT_ROOT/anytls"
        ANYTLS_CA_DIR="$CERT_ROOT/anytls/ca"
        ANYTLS_CA_KEY="$ANYTLS_CA_DIR/ca.key"
        ANYTLS_CA_PEM="$ANYTLS_CA_DIR/ca.pem"
        mkdir -p "$SINGBOX_CONFIG_DIR"
        # mock sing-box 内核
        mkdir -p "$T/bin"
        cat > "$T/bin/sing-box" <<MOCK
#!/bin/bash
case "\$1" in
  version) echo "sing-box version 1.12.0" ;;
  check) jq empty "\$3" ;;
  format) exit 0 ;;
  generate)
    case "\$2" in
      uuid) echo "11111111-2222-3333-4444-555555555555" ;;
      reality-keypair) echo "PrivateKey: AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"; echo "PublicKey: BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB" ;;
    esac ;;
esac
MOCK
        chmod +x "$T/bin/sing-box"
        SINGBOX_CMD="$T/bin/sing-box"
        INIT_SYSTEM="systemd"; OS_TYPE="systemd"; PKG_MGR="apt"
        svc_restart() { return 0; }
        svc_start() { return 0; }
        svc_stop() { return 0; }
        svc_is_active() { return 0; }
        svc_enable() { return 0; }
        svc_disable() { return 0; }
        svc_daemon_reload() { return 0; }
        svc_log_tail() { return 0; }
        '"$1"'
    ' 2>&1
}

echo "== 静态检查 =="
assert_rc "bash -n 语法" 0 bash -n "$SRC"
if grep -qE '^\s*clear\s*$|^\s*clear;' "$SRC"; then bad "无裸 clear（TERM=dumb 不杀脚本）"; else ok "无裸 clear（TERM=dumb 不杀脚本）"; fi
if grep -q 'unset "' "$SRC"; then bad "无双引号 unset（下标注入）"; else ok "无双引号 unset（下标注入）"; fi
if grep -q 'ls .*| wc -l' "$SRC"; then bad "cleanup 无 ls|wc pipefail 计数"; else ok "cleanup 无 ls|wc pipefail 计数"; fi
if grep -q 'xargs -r rm' "$SRC"; then bad "cleanup 无 ls|xargs rm"; else ok "cleanup 无 ls|xargs rm"; fi
if grep -q 'BASH_SOURCE\[0\]' "$SRC"; then ok "source 守卫存在"; else bad "source 守卫存在"; fi
out=$(bash -c "source '$SRC' >/dev/null 2>&1; type delete_node >/dev/null && echo SOURCED_OK")
assert_eq "source 只定义函数不进菜单" "SOURCED_OK" "$out"
assert_rc "--help 退出码 0" 0 bash "$SRC" --help
assert_rc "未知参数退出码 2" 2 bash "$SRC" --bogus
out=$(OUTBOUND_MODE=bogus bash -c "source '$SRC' >/dev/null 2>&1; echo \$OUTBOUND_MODE")
assert_eq "OUTBOUND_MODE 非法值归一化" "both" "$out"

echo "== 校验器与编解码 =="
out=$(in_script '
is_public_ipv4 8.8.8.8 && echo a1
is_public_ipv4 192.168.1.1 || echo a2
is_public_ipv4 256.1.1.1 || echo a3
is_public_ipv6 2606:4700:4700::1111 && echo a4
is_public_ipv6 fe80::1 || echo a5
is_public_ipv6 2001:db8::1 || echo a6
is_ipv6_syntax 1::2::3 || echo a7
is_valid_port 443 && echo a8
is_valid_port 0 || echo a9
is_valid_port 65536 || echo a10
is_valid_port 0443 || echo a11
is_valid_domain example.com && echo a12
is_valid_domain localhost || echo a13
is_valid_domain -bad.com || echo a14
is_valid_ip_cidr 10.0.0.0/8 && echo a15
is_valid_ip_cidr 10.0.0.0/33 || echo a16
is_valid_ip_cidr 999.1.1.1 || echo a17
is_safe_secret "abc-DEF_123" && echo a18
is_safe_secret "a b" || echo a19
is_safe_secret "$(printf "a%.0s" $(seq 1 300))" || echo a20
echo "enc=$(url_encode "a+b/c=d e")"
echo "dec1=$(url_decode "%zz%41%42")"
echo "dec2=$(url_decode "a+b%20c")"
echo "dec3=$(url_decode "%01%41")"
hex2bin zz >/dev/null 2>&1 || echo a21
echo "hex=$(hex2bin 4142)"
echo "host=$(format_host_for_uri 2606::1)"
')
for m in a1 a2 a3 a4 a5 a6 a7 a8 a9 a10 a11 a12 a13 a14 a15 a16 a17 a18 a19 a20 a21; do
    assert_contains "校验器 $m" "$m" "$out"
done
assert_contains "url_encode" "enc=a%2Bb%2Fc%3Dd%20e" "$out"
assert_contains "url_decode 畸形%不阻断后续" "dec1=%zzAB" "$out"
assert_contains "url_decode 加号不转空格" "dec2=a+b c" "$out"
assert_contains "url_decode 控制字符拒绝" "dec3=%01A" "$out"
assert_contains "hex2bin 合法" "hex=AB" "$out"
assert_contains "IPv6 URI 方括号" "host=[2606::1]" "$out"

echo "== 日志转义 =="
out=$(in_script 'info "X\033[31mY\cZ"')
assert_contains "info 不解释转义序列" 'X\033[31mY\cZ' "$out"

echo "== 持久化往返 =="
out=$(in_script '
NODE_HY2_PASSWORD[8443]="hy2pass"; NODE_HY2_SNI[8443]="example.com"; NODE_HY2_HOP[8443]="20000:21000"
NODE_REALITY_UUID[443]="11111111-2222-3333-4444-555555555555"; NODE_REALITY_SNI[443]="example.org"
LAST_SERVER_IP4="8.8.8.8"; OUTBOUND_MODE="v4"; LINK_IP_MODE="both"
save_persistent_info && echo saved
stat -c %a "$PERSISTENT_INFO_FILE"
grep -c "^# end" "$PERSISTENT_INFO_FILE"
NODE_HY2_PASSWORD=(); NODE_HY2_HOP=(); OUTBOUND_MODE="both"
load_persistent_info >/dev/null
echo "pw=${NODE_HY2_PASSWORD[8443]} hop=${NODE_HY2_HOP[8443]} mode=$OUTBOUND_MODE link=$LINK_IP_MODE"
# 畸形 HOP 与非法模式应被剔除/归一化
cat >> "$PERSISTENT_INFO_FILE" <<EOF
NODE_HY2_9999_HOP="abc:def"
OUTBOUND_MODE="bogus"
LINK_IP_MODE="bogus"
EOF
load_persistent_info >/dev/null 2>&1
echo "badhop=[${NODE_HY2_HOP[9999]:-}] mode2=$OUTBOUND_MODE link2=$LINK_IP_MODE"
')
assert_contains "持久化保存" "saved" "$out"
assert_contains "持久化权限 600" "600" "$out"
assert_contains "持久化 end 标记" "1" "$out"
assert_contains "持久化往返" "pw=hy2pass hop=20000:21000 mode=v4 link=both" "$out"
assert_contains "畸形 HOP 剔除+模式归一化" "badhop=[] mode2=both link2=4" "$out"

echo "== relays.conf 往返与 schema =="
out=$(in_script '
parse_relay_socks5 "socks5://user:pass@1.2.3.4:1080" "" >/dev/null
tag="${!RELAY_JSON[@]}"
NODE_HY2_PASSWORD[8443]="x"; NODE_HY2_RELAY[8443]="$tag"
DOMAIN_ROUTES=("hy2-in-8443|domain_suffix|example.com|$tag")
save_relays_to_file && echo saved
grep -c "^# end" "$RELAY_FILE"
load_relays_from_file
echo "relays=${#RELAY_JSON[@]} bind=${NODE_HY2_RELAY[8443]} routes=${#DOMAIN_ROUTES[@]}"
# 恶意 tag / schema 不符 / 悬空 bind 格式应被跳过，且不执行注入
evil=$(printf "%s" "{\"type\":\"direct\",\"tag\":\"direct\"}" | base64 -w0)
{
  echo "RELAY|evil\$(touch $T/pwn)|desc|$evil"
  echo "RELAY|socks-12345678|desc|$evil"
  echo "BIND|hy2|8443|evil\$(touch $T/pwn2)"
} >> "$RELAY_FILE"
load_relays_from_file 2>/dev/null
echo "after=${#RELAY_JSON[@]} bind2=${NODE_HY2_RELAY[8443]}"
[ -e "$T/pwn" ] || [ -e "$T/pwn2" ] && echo PWNED || echo SAFE
')
assert_contains "relays 保存" "saved" "$out"
assert_contains "relays end 标记" "1" "$out"
assert_contains "relays 往返" "relays=1 bind=socks-" "$out"
assert_contains "relays 域名规则往返" "routes=1" "$out"
assert_contains "恶意 relays 被跳过" "after=1" "$out"
assert_contains "unset/加载无注入执行" "SAFE" "$out"

echo "== 中转链接解析校验 =="
out=$(in_script '
parse_relay_socks5 "socks5://:pass@1.2.3.4:1080" "" 2>/dev/null || echo s1
parse_relay_hy2 "hy2://pass@1.2.3.4:8443?sni=bad_domain!" "" 2>/dev/null || echo s2
parse_relay_hy2 "hy2://pass@1.2.3.4:8443?sni=example.com&obfs=foo&obfs-password=x" "" 2>/dev/null || echo s3
parse_relay_hy2 "hy2://pass@1.2.3.4:8443?sni=example.com&obfs=salamander" "" 2>/dev/null || echo s4
parse_relay_vless "vless://11111111-2222-3333-4444-555555555555@1.2.3.4:443?security=REALITY&sni=example.com&pbk=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" "" 2>/dev/null || echo s5
parse_relay_vless "vless://11111111-2222-3333-4444-555555555555@1.2.3.4:443?security=foo" "" 2>/dev/null || echo s6
parse_relay_vless "vless://11111111-2222-3333-4444-555555555555@1.2.3.4:443?security=tls&sni=example.com&type=foo" "" 2>/dev/null || echo s7
parse_relay_vless "vless://notuuid@1.2.3.4:443?security=none" "" 2>/dev/null || echo s8
parse_relay_vless "vless://11111111-2222-3333-4444-555555555555@1.2.3.4:443?security=reality&sni=example.com&pbk=short" "" 2>/dev/null || echo s9
parse_relay_vless "vless://11111111-2222-3333-4444-555555555555@1.2.3.4:443?security=reality&sni=example.com&pbk=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA&sid=abcd&flow=xtls-rprx-vision" "" >/dev/null && echo s10
vm=$(printf "%s" "{\"add\":\"1.2.3.4\",\"port\":\"443\",\"id\":\"11111111-2222-3333-4444-555555555555\",\"aid\":\"0\",\"scy\":\"auto\",\"net\":\"http\",\"tls\":\"tls\",\"host\":\"example.com\"}" | base64 -w0)
parse_relay_vmess "vmess://$vm" "" 2>/dev/null || echo s11
vm2=$(printf "%s" "{\"add\":\"1.2.3.4\",\"port\":\"443\",\"id\":\"11111111-2222-3333-4444-555555555555\",\"aid\":\"007\",\"scy\":\"auto\",\"net\":\"ws\",\"path\":\"/ws\",\"tls\":\"tls\",\"host\":\"example.com\"}" | base64 -w0)
parse_relay_vmess "vmess://$vm2" "" >/dev/null && echo s12
echo "count=${#RELAY_JSON[@]}"
sp=$(relay_parse_server_port "[::1]:443junk"); echo "junk=[$(echo "$sp" | sed -n 2p)]"
')
for m in s1 s2 s3 s4 s5 s6 s7 s8 s9 s10 s11 s12; do assert_contains "中转校验 $m" "$m" "$out"; done
assert_contains "合法中转才入表" "count=2" "$out"
assert_contains "relay 端口尾随垃圾拒绝" "junk=[]" "$out"

echo "== cfg 构建与提交 =="
out=$(in_script '
echo "{\"inbounds\":{}}" > "$SINGBOX_CONFIG_FILE"
cfg_load_inbounds 2>/dev/null || echo c1
echo "[1,2]" > "$SINGBOX_CONFIG_FILE"
cfg_load_inbounds 2>/dev/null || echo c2
rm -f "$SINGBOX_CONFIG_FILE"
cfg_load_inbounds && echo c3
add_reality_inbound 443 "11111111-2222-3333-4444-555555555555" "privkey" "example.com" "abcd" && echo c4
add_hy2_inbound 8443 "pass" "example.com" "obfs" && echo c5
add_socks5_inbound 1080 "user" "pass" && echo c6
cfg_commit >/dev/null && echo c7
jq -r ".inbounds[] | .tag + \" \" + .listen" "$SINGBOX_CONFIG_FILE"
stat -c %a "$SINGBOX_CONFIG_FILE"
ls "$SINGBOX_CONFIG_DIR"/config.json.bak.* >/dev/null 2>&1 && echo bak || echo nobak
cfg_commit >/dev/null && ls "$SINGBOX_CONFIG_DIR"/config.json.bak.* | head -1 | xargs stat -c %a
HY2_UP_MBPS=100 HY2_DOWN_MBPS="" add_hy2_inbound 8444 "p" "example.com" "" 2>&1 | grep -q "带宽" && echo c8
')
for m in c1 c2 c3 c4 c5 c6 c7 c8; do assert_contains "cfg $m" "$m" "$out"; done
assert_contains "inbound 双栈或 v4 监听" "vless-in-443 " "$out"
assert_contains "config 权限 600" "600" "$out"

echo "== 证书复用 =="
out=$(in_script '
generate_hy2_cert 8443 example.com >/dev/null && echo g1
fp1=$(cert_fp_hex "$HY2_CERT_ROOT/8443/cert.pem")
generate_hy2_cert 8443 example.com >/dev/null
fp2=$(cert_fp_hex "$HY2_CERT_ROOT/8443/cert.pem")
[ "$fp1" == "$fp2" ] && echo g2
# 私钥不配对 -> 重生成且配对
openssl ecparam -genkey -name prime256v1 -out "$HY2_CERT_ROOT/8443/private.key" 2>/dev/null
generate_hy2_cert 8443 example.com >/dev/null
fp3=$(cert_fp_hex "$HY2_CERT_ROOT/8443/cert.pem")
[ "$fp3" != "$fp1" ] && echo g3
_cert_reusable "$HY2_CERT_ROOT/8443/cert.pem" "$HY2_CERT_ROOT/8443/private.key" example.com && echo g4
# 过期/临近到期 -> 不复用
openssl req -new -x509 -days 1 -key "$HY2_CERT_ROOT/8443/private.key" -out "$HY2_CERT_ROOT/8443/cert.pem" -subj "/CN=example.com" -addext "subjectAltName=DNS:example.com" 2>/dev/null
_cert_reusable "$HY2_CERT_ROOT/8443/cert.pem" "$HY2_CERT_ROOT/8443/private.key" example.com || echo g5
generate_anytls_cert 28128 example.com >/dev/null && echo g6
openssl verify -CAfile "$ANYTLS_CA_PEM" "$ANYTLS_CERT_ROOT/28128/cert.pem" >/dev/null && echo g7
# CA 私钥被换 -> CA 重生成且服务器证书重签
openssl ecparam -genkey -name prime256v1 -out "$ANYTLS_CA_KEY" 2>/dev/null
generate_anytls_cert 28128 example.com >/dev/null 2>&1
openssl verify -CAfile "$ANYTLS_CA_PEM" "$ANYTLS_CERT_ROOT/28128/cert.pem" >/dev/null && echo g8
')
for m in g1 g2 g3 g4 g5 g6 g7 g8; do assert_contains "证书 $m" "$m" "$out"; done

echo "== 链接生成 =="
out=$(in_script '
NODE_HY2_PASSWORD[8443]="p@ss word"; NODE_HY2_SNI[8443]="example.com"; NODE_HY2_OBFS[8443]="obfs"; NODE_HY2_HOP[8443]="20000:21000"
gen_hy2_link 8443 8.8.8.8
gen_hy2_link_hop 8443 8.8.8.8
NODE_REALITY_UUID[443]="11111111-2222-3333-4444-555555555555"; NODE_REALITY_PUBLIC_KEY[443]="AAAA"; NODE_REALITY_SNI[443]="example.com"; NODE_REALITY_SHORT_ID[443]="abcd,ef01"
gen_vless_link 443 2606::1
NODE_ANYTLS_PASSWORD[28128]="pass"; NODE_ANYTLS_SNI[28128]="example.com"
gen_anytls_link 28128 8.8.8.8
NODE_SOCKS5_USER[1080]="user"; NODE_SOCKS5_PASS[1080]="p@ss"
gen_socks5_link 1080 8.8.8.8
')
assert_contains "hy2 链接编码" "hy2://p%40ss%20word@8.8.8.8:8443?sni=example.com" "$out"
assert_contains "hy2 跳跃 mport" "mport=20000-21000" "$out"
assert_contains "reality v6 链接 sid 首个" "vless://11111111-2222-3333-4444-555555555555@[2606::1]:443" "$out"
assert_contains "reality sid" "sid=abcd&" "$out"
assert_contains "anytls 链接" "anytls://pass@8.8.8.8:28128?sni=example.com&insecure=1" "$out"
assert_contains "socks5 链接编码" "socks5://user:p%40ss@8.8.8.8:1080" "$out"

echo "== hop 守卫 =="
out=$(in_script '
hy2_hop_iptables_apply_one 8443 abc def 2>/dev/null || echo h1
hy2_hop_iptables_apply_one 8443 21000 20000 2>/dev/null || echo h2
hy2_hop_iptables_remove_one 8443 99999 100000 2>/dev/null || echo h3
echo alive
')
for m in h1 h2 h3 alive; do assert_contains "hop $m" "$m" "$out"; done

echo "== 内核更新 force =="
out=$(in_script '
mkdir -p "$T/fakebin"
cat > "$T/fakebin/curl" <<EOF
#!/bin/bash
# curl ... -o FILE URL
out=""
while [ \$# -gt 0 ]; do [ "\$1" == "-o" ] && { out="\$2"; shift; }; shift; done
printf "#!/bin/bash\ntouch %s/downloaded-ran\n" "$T" > "\$out"
EOF
chmod +x "$T/fakebin/curl"
cp "$T/bin/sing-box" "$T/fakebin/sing-box"; chmod +x "$T/fakebin/sing-box"
SINGBOX_INSTALL_PATH_EXPECTED="$T/fakebin/sing-box"
PATH="$T/fakebin:$PATH"
install_singbox_core </dev/null >/dev/null 2>&1; echo "skip_rc=$?"
[ -e "$T/downloaded-ran" ] && echo ran1 || echo norun1
echo y | install_singbox_core force >/dev/null 2>&1; echo "force_rc=$?"
[ -e "$T/downloaded-ran" ] && echo ran2 || echo norun2
')
assert_contains "已装内核默认跳过" "norun1" "$out"
assert_contains "force 真正更新内核" "ran2" "$out"

echo "== 服务慢启动轮询 =="
out=$(in_script '
cnt=0
svc_is_active() { cnt=$((cnt+1)); [ "$cnt" -ge 3 ]; }
start_singbox_service >/dev/null 2>&1 && echo slow_ok
')
assert_contains "慢启动不误报" "slow_ok" "$out"

echo "== reload 校验 =="
out=$(in_script '
cat > "$SINGBOX_CONFIG_FILE" <<EOF
{"inbounds":[
 {"type":"hysteria2","tag":"hy2-in-1111","listen_port":2222,"users":[{"password":"x"}],"tls":{"server_name":"example.com"}},
 {"type":"hysteria2","tag":"hy2-in-8443","listen_port":8443,"users":[{"password":"hy2pass"}],"tls":{"server_name":"example.com"}},
 {"type":"socks","tag":"socks-in-1080","listen_port":"../../x","users":[{"username":"u","password":"p"}]}
]}
EOF
reload_nodes_from_config >/dev/null 2>&1
echo "hy2=${#NODE_HY2_PASSWORD[@]} pw=${NODE_HY2_PASSWORD[8443]:-} socks=${#NODE_SOCKS5_USER[@]}"
')
assert_contains "reload 只导入一致节点" "hy2=1 pw=hy2pass socks=0" "$out"

echo "== sync 不静默丢绑定 =="
out=$(in_script '
echo "{\"inbounds\":[]}" > "$SINGBOX_CONFIG_FILE"
parse_relay_socks5 "socks5://user:pass@1.2.3.4:1080" "" >/dev/null
tag="${!RELAY_JSON[@]}"
NODE_HY2_RELAY[8443]="$tag"
save_relays_to_file
before=$(cat "$RELAY_FILE")
# 模拟重启：内存节点为空（未被 reload 载入），绑定指向存在的中转
NODE_HY2_PASSWORD=()
sync_nodes_on_startup
after=$(cat "$RELAY_FILE")
[ "$before" == "$after" ] && echo unchanged || echo changed
')
assert_contains "sync 无清理时不重写 relays.conf" "unchanged" "$out"

echo "== 删除节点确认 =="
out=$(in_script '
cat > "$SINGBOX_CONFIG_FILE" <<EOF
{"inbounds":[{"type":"hysteria2","tag":"hy2-in-8443","listen_port":8443,"users":[{"password":"x"}],"tls":{"server_name":"example.com"}}],"route":{"rules":[{"action":"sniff"},{"inbound":["hy2-in-8443"],"outbound":"direct"}]},"outbounds":[{"type":"direct","tag":"direct"}]}
EOF
NODE_HY2_PASSWORD[8443]="x"; NODE_HY2_SNI[8443]="example.com"
mkdir -p "$HY2_CERT_ROOT/8443"; touch "$HY2_CERT_ROOT/8443/cert.pem"
delete_node <<< "$(printf "1\nn")" >/dev/null 2>&1
echo "after_cancel=${#NODE_HY2_PASSWORD[@]} cert=$([ -d "$HY2_CERT_ROOT/8443" ] && echo yes || echo no)"
delete_node <<< "$(printf "1\ny")" >/dev/null 2>&1
echo "after_delete=${#NODE_HY2_PASSWORD[@]} cert=$([ -d "$HY2_CERT_ROOT/8443" ] && echo yes || echo no)"
jq -e ".inbounds | length == 0" "$SINGBOX_CONFIG_FILE" >/dev/null && echo cfg_empty
jq -e "[.route.rules[] | select(.inbound != null)] | length == 0" "$SINGBOX_CONFIG_FILE" >/dev/null && echo route_clean
')
assert_contains "删除取消保留节点" "after_cancel=1 cert=yes" "$out"
assert_contains "删除确认后移除" "after_delete=0 cert=no" "$out"
assert_contains "删除后配置为空" "cfg_empty" "$out"
assert_contains "删除后路由无悬空" "route_clean" "$out"

echo "== 修改 Reality SNI 同步 handshake =="
out=$(in_script '
cat > "$SINGBOX_CONFIG_FILE" <<EOF
{"inbounds":[{"type":"vless","tag":"vless-in-443","listen_port":443,"users":[{"uuid":"11111111-2222-3333-4444-555555555555"}],"tls":{"server_name":"old.example.com","reality":{"enabled":true,"handshake":{"server":"old.example.com","server_port":443},"private_key":"k","short_id":["abcd"]}}}]}
EOF
NODE_REALITY_UUID[443]="11111111-2222-3333-4444-555555555555"; NODE_REALITY_SNI[443]="old.example.com"
LAST_SERVER_IP4="8.8.8.8"; LINK_IP_MODE="4"
printf "1\nnew.example.com\n\n" | modify_node_config >/dev/null 2>&1
jq -r ".inbounds[0].tls.server_name + \" \" + .inbounds[0].tls.reality.handshake.server" "$SINGBOX_CONFIG_FILE"
# 自定义 handshake 不被覆盖
jq ".inbounds[0].tls.reality.handshake.server=\"127.0.0.1\"" "$SINGBOX_CONFIG_FILE" > "$T/c.json" && mv "$T/c.json" "$SINGBOX_CONFIG_FILE"
printf "1\nthird.example.com\n\n" | modify_node_config >/dev/null 2>&1
jq -r ".inbounds[0].tls.server_name + \" \" + .inbounds[0].tls.reality.handshake.server" "$SINGBOX_CONFIG_FILE"
')
assert_contains "SNI 同步默认 handshake" "new.example.com new.example.com" "$out"
assert_contains "自定义 handshake 保留" "third.example.com 127.0.0.1" "$out"

echo "== 中转添加回滚 =="
out=$(in_script '
echo "{\"inbounds\":[],\"outbounds\":[{\"type\":\"direct\",\"tag\":\"direct\"}]}" > "$SINGBOX_CONFIG_FILE"
rebuild_route_and_outbounds() { return 1; }
printf "socks5://user:pass@1.2.3.4:1080\n\nx" | _relay_add_ui >/dev/null 2>&1
echo "relays=${#RELAY_JSON[@]}"
grep -c "^RELAY|" "$RELAY_FILE" 2>/dev/null || echo 0
')
assert_contains "坏中转回滚内存" "relays=0" "$out"
assert_contains "坏中转回滚文件" "0" "$out"

echo "== 出站模式 =="
out=$(in_script '
echo "{\"inbounds\":[],\"outbounds\":[{\"type\":\"direct\",\"tag\":\"direct\"}]}" > "$SINGBOX_CONFIG_FILE"
OUTBOUND_MODE="v4"
save_persistent_info() { return 1; }
apply_outbound_mode >/dev/null 2>&1 && echo apply_ok
jq -r ".outbounds[0].domain_resolver.strategy" "$SINGBOX_CONFIG_FILE"
get_server_ips() { LAST_SERVER_IP4=""; LAST_SERVER_IP6="2606::1"; return 0; }
menu_out=$(printf "2\n\n0\n" | io_mode_menu 2>&1); case "$menu_out" in *"未检测到公网 IPv4"*) echo v4_guard ;; esac
')
assert_contains "出站持久化失败不回滚已生效配置" "apply_ok" "$out"
assert_contains "出站 v4 策略" "ipv4_only" "$out"
assert_contains "无 v4 禁止仅 v4 出站" "v4_guard" "$out"

echo "== 路由规则构建 =="
out=$(in_script '
parse_relay_socks5 "socks5://user:pass@1.2.3.4:1080" "" >/dev/null
tag="${!RELAY_JSON[@]}"
NODE_HY2_PASSWORD[8443]="x"; NODE_HY2_RELAY[8443]="$tag"
DOMAIN_ROUTES=("hy2-in-8443|domain_suffix|example.com|$tag" "hy2-in-8443|domain_suffix|bad.com|socks-deadbeef")
rules=$(_relay_build_rules_json "[{\"tag\":\"hy2-in-8443\"}]")
echo "$rules" | jq -r "length"
echo "$rules" | jq -r ".[1].domain_suffix[0] + \" \" + .[2].outbound"
')
assert_contains "规则数（悬空跳过）" "3" "$out"
assert_contains "域名规则在绑定规则前" "example.com socks-" "$out"

echo "== 第二轮审计修复 =="
out=$(in_script '
is_valid_ip_cidr "1.2.3.4/18446744073709551640" || echo cidr_overflow_rejected
is_public_ipv6 "4000::1" || echo v6_non_global_rejected
is_public_ipv6 "2606:4700:4700::1111" && echo v6_global_ok
is_valid_domain "999.999.999.999" || echo numeric_domain_rejected
cert_fp_hex "$T/nope.pem" >/dev/null 2>&1 || echo fp_missing_rejected
NODE_HY2_PASSWORD[443]=$'"'"'x"\nNODE_SOCKS5_9999_USER="attacker'"'"'
save_persistent_info >/dev/null 2>&1 || echo persist_injection_rejected
printf "NODE_HY2_99999_PASSWORD=\"x\"\r\nNODE_HY2_8443_PASSWORD=\"secret\"\r\nLAST_SERVER_IP4=\"999.1.1.1\"\r\n" > "$PERSISTENT_INFO_FILE"
NODE_HY2_PASSWORD=(); LAST_SERVER_IP4=""
load_persistent_info >/dev/null 2>&1
echo "hy2keys=${!NODE_HY2_PASSWORD[*]} pass=${NODE_HY2_PASSWORD[8443]:-} ip4=${LAST_SERVER_IP4:-empty}"
add_hy2_inbound 99999 x www.example.com "" >/dev/null 2>&1 || echo add_bad_port_rejected
add_vless_tls_inbound 443 u bogus www.example.com /x "" >/dev/null 2>&1 || echo add_bad_transport_rejected
NODE_HY2_HOP[8443]="20000:21000"; NODE_SOCKS5_USER[20050]="u"
_port_in_hop_range 20500 && echo in_hop_detected
_hop_range_conflict 20000 21000 8443 || true
gen_anytls_link 443 8.8.8.8 >/dev/null 2>&1 || echo empty_link_rejected
NODE_ANYTLS_PASSWORD[443]="p"; NODE_ANYTLS_SNI[443]="a.example.com&insecure=0"
gen_anytls_link 443 8.8.8.8
')
assert_contains "CIDR 掩码溢出拒绝" "cidr_overflow_rejected" "$out"
assert_contains "非全球 IPv6 拒绝" "v6_non_global_rejected" "$out"
assert_contains "全球 IPv6 通过" "v6_global_ok" "$out"
assert_contains "纯数字域名拒绝" "numeric_domain_rejected" "$out"
assert_contains "缺失证书指纹拒绝" "fp_missing_rejected" "$out"
assert_contains "持久化注入拒绝" "persist_injection_rejected" "$out"
assert_contains "CRLF/非法端口/非法IP 加载校验" "hy2keys=8443 pass=secret ip4=empty" "$out"
assert_contains "add 非法端口拒绝" "add_bad_port_rejected" "$out"
assert_contains "add 未知 transport 拒绝" "add_bad_transport_rejected" "$out"
assert_contains "跳跃段内端口检测" "in_hop_detected" "$out"
assert_contains "跳跃段与 SOCKS5 冲突" "已有 UDP 节点端口 20050" "$out"
assert_contains "空凭据链接拒绝" "empty_link_rejected" "$out"
assert_contains "链接参数编码防注入" "sni=a.example.com%26insecure%3D0" "$out"
# 静态断言：服务单元与临时文件
grep -q '^LimitNOFILE=1000000$' "$SRC" && ok "LimitNOFILE 无行内注释" || bad "LimitNOFILE 无行内注释"
grep -q 'ExecStopPost=-/usr/local/lib/sing-box-manager/hy2-hop.sh flush' "$SRC" && ok "停服清理跳跃规则" || bad "停服清理跳跃规则"
if grep -q 'mktemp)' "$SRC"; then bad "无裸 mktemp（TMPDIR）"; else ok "无裸 mktemp（TMPDIR）"; fi
grep -q -- '--max-filesize 1048576' "$SRC" && ok "远程脚本下载大小上限" || bad "远程脚本下载大小上限"

echo "== 上游弃用格式迁移 + 菜单9一键卸载 =="
# block/dns 特殊出站不再生成，存量规则迁移为 reject/hijack-dns
out=$(in_script '
    CFG_INBOUNDS="[]"
    RELAY_JSON=(); RELAY_DESC=()
    ob=$(_build_script_outbounds); echo "ob=$ob"
    cat > "$SINGBOX_CONFIG_FILE" <<JSON
{"log":{"level":"info"},"inbounds":[],"outbounds":[{"type":"direct","tag":"direct"},{"type":"block","tag":"block"},{"type":"dns","tag":"dns"}],
 "route":{"rules":[{"domain_suffix":["ads.example"],"outbound":"block"},{"port":[53],"outbound":"dns"}],"final":"block"}}
JSON
    cfg_commit >/dev/null 2>&1; echo "commit_rc=$?"
    jq -c "{obs:[.outbounds[].type],rules:.route.rules,final:.route.final}" "$SINGBOX_CONFIG_FILE"
')
assert_contains "不再生成 block 出站" 'ob=[{"type":"direct","tag":"direct"}]' "$out"
assert_contains "存量 block/dns 迁移 reject/hijack-dns" '"obs":["direct"]' "$out"
assert_contains "block 规则迁移 reject" '"action":"reject"' "$out"
assert_contains "dns 规则迁移 hijack-dns" '"action":"hijack-dns"' "$out"
assert_contains "final block 回落 direct" '"final":"direct"' "$out"
# 菜单 9 直达一键卸载 + y/N
grep -q '9) uninstall_all; pause' "$SRC" && ok "菜单9直达一键卸载" || bad "菜单9直达一键卸载"
grep -q '确认一键卸载全部？(y/N)' "$SRC" && ok "卸载 y/N 确认" || bad "卸载 y/N 确认"
# 卸载全套假路径：n 不删、y 全删、危险路径拒绝
out=$(in_script '
    setup_fake() {
        SINGBOX_SERVICE_FILE="$T/systemd/sing-box.service"; mkdir -p "$T/systemd"
        SB_INIT_FILE="$T/init.d/sing-box"; mkdir -p "$T/init.d"
        SB_DROPIN_DIR="$T/systemd/sing-box.service.d"; mkdir -p "$SB_DROPIN_DIR"
        SINGBOX_INSTALL_PATH_EXPECTED="$T/bin/sing-box"
        SB_PKG_BIN="$T/pkgbin/sing-box"; mkdir -p "$T/pkgbin"
        SB_SHORTCUT="$T/bin/sb"; SB_MANAGER_DIR="$T/lib/sing-box-manager"; mkdir -p "$SB_MANAGER_DIR"
        SB_LEGACY_BIN_INSTALL="$T/bin/install.sh"; SB_CLEANBAK="$T/bin/cleanbak"
        SB_PID_FILE="$T/run/sing-box.pid"; mkdir -p "$T/run"
        SB_ETC_DIR="$T/etc2/sing-box"; SB_LOG_DIR="$T/log/sing-box"
        SB_ROOT_EXPORT_DIR="$T/root/certs-export"; SB_ROOT_ANYTLS_CA="$T/root/anytls-ca.pem"; SB_ROOT_ANYTLS_CLIENT="$T/root/anytls-client.json"
        LEGACY_HYSTERIA_CERT_DIR="$T/legacy/hysteria"; LEGACY_VLESS_TLS_CERT_DIR="$T/legacy/vless-tls"; LEGACY_ANYTLS_CERT_DIR="$T/legacy/anytls"
        mkdir -p "$SINGBOX_CONFIG_DIR" "$CERT_ROOT" "$SB_ETC_DIR" "$SB_LOG_DIR" "$SB_ROOT_EXPORT_DIR" \
            "$LEGACY_HYSTERIA_CERT_DIR" "$LEGACY_VLESS_TLS_CERT_DIR" "$LEGACY_ANYTLS_CERT_DIR"
        for f in "$SINGBOX_SERVICE_FILE" "$SINGBOX_SERVICE_FILE.bak.123" "$SB_INIT_FILE" "$SB_DROPIN_DIR/10-donot_touch.conf" \
                 "$SINGBOX_INSTALL_PATH_EXPECTED" "$SB_PKG_BIN" "$SB_SHORTCUT" "$SB_LEGACY_BIN_INSTALL" "$SB_CLEANBAK" \
                 "$SB_PID_FILE" "$SB_ROOT_ANYTLS_CA" "$SB_ROOT_ANYTLS_CLIENT" "$SINGBOX_CONFIG_DIR/config.json" "$CERT_ROOT/cert.pem"; do
            mkdir -p "$(dirname "$f")"; echo x > "$f"
        done
        echo keep > "$T/install.sh"
        hy2_hop_rules_flush() { return 0; }
        crontab() { if [ "$1" == "-l" ]; then echo "0 3 * * 0 $SB_CLEANBAK"; else cat >/dev/null; fi; }
    }
    setup_fake
    echo n | uninstall_all >/dev/null 2>&1; echo "n_rc=$? cfg=$([ -f "$SINGBOX_CONFIG_DIR/config.json" ] && echo kept)"
    ( echo y | uninstall_all >/dev/null 2>&1 ); echo "y_rc=$?"
    for p in "$SINGBOX_SERVICE_FILE" "$SB_INIT_FILE" "$SB_DROPIN_DIR" "$SINGBOX_INSTALL_PATH_EXPECTED" "$SB_PKG_BIN" \
             "$SINGBOX_CONFIG_DIR" "$CERT_ROOT" "$SB_ETC_DIR" "$SB_SHORTCUT" "$SB_MANAGER_DIR" "$SB_LEGACY_BIN_INSTALL" \
             "$SB_CLEANBAK" "$SB_PID_FILE" "$SB_LOG_DIR" "$SB_ROOT_EXPORT_DIR"; do
        [ -e "$p" ] && echo "residue=$p"
    done
    echo "orig_kept=$([ -f "$T/install.sh" ] && echo yes)"
    setup_fake
    SINGBOX_CONFIG_DIR="/"
    echo y | uninstall_all >/dev/null 2>&1; echo "danger_rc=$? bin=$([ -f "$SINGBOX_INSTALL_PATH_EXPECTED" ] && echo kept)"
')
assert_contains "卸载 n 不删" "n_rc=0 cfg=kept" "$out"
assert_contains "卸载 y 成功退出" "y_rc=0" "$out"
assert_not_contains "卸载 y 无残留" "residue=" "$out"
assert_contains "卸载保留下载原文件" "orig_kept=yes" "$out"
assert_contains "危险路径拒绝且不删" "danger_rc=1 bin=kept" "$out"

echo ""
echo "PASS=$PASS FAIL=$FAIL"
if [ "$FAIL" -gt 0 ]; then
    printf '失败: %s\n' "${FAILED[@]}"
    exit 1
fi
exit 0
