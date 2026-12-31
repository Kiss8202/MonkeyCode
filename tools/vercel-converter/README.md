# 通用转换器（Vercel 版）

订阅链接和覆写脚本链接都放 URL 参数里，部署一次永不修改，
任何订阅 + 任何覆写脚本组合都能转换。CF Workers 禁止 eval 做不到运行时拉脚本，
Vercel 函数允许，所以通用版放这里。

## 部署

1. vercel.com 登录 → Add New Project → 导入 MonkeyCode 仓库
2. Root Directory 填 `tools/vercel-converter`
3. （可选）环境变量加 `TOKEN` 防白嫖
4. Deploy，得到 `https://<项目>.vercel.app`

## 用法

```
https://<项目>.vercel.app/api/convert?url=<编码后的订阅链接>&override=<编码后的覆写脚本链接>
```

两个链接都要 URL 编码。override 省略时不做覆写。
只用自己信任的覆写脚本链接——它会被真实执行。
