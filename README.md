<div align="center">

<img src="assets/currency-logo.svg" alt="Monea Currency logo" width="96" />

# Monea Currency

![](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white) ![](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white) ![](https://img.shields.io/badge/pnpm-9-F9AD00?logo=pnpm&logoColor=black) ![](https://img.shields.io/badge/Vitest-5-729B1B?logo=vitest&logoColor=white)

**全球货币，轻松换算。**

汇率换算 · Apple 风格界面 · 部署于 Cloudflare Workers · 数据来自 Frankfurter

<img src="docs/screenshots/preview-2026-12.png" alt="Monea Currency 网站预览" width="800" />

</div>

一个部署在 Cloudflare Workers 上的汇率换算工具，提供网页界面与 JSON API。汇率来自 [Frankfurter](https://frankfurter.dev/) 汇聚的中央银行参考数据，不是实时交易报价，也无需 API Key。

## 功能

- 搜索并选择多种货币，输入金额后即时换算；支持交换方向、设置参考日期和收藏货币组合。
- 保存最近使用的货币组合，并提供常用组合快捷入口。
- 按需查看汇率走势，支持 1 周、1 个月、6 个月、1 年、2 年和 5 年区间。
- 界面中的黄金（XAU）按克换算和展示；黄金价格来自每日参考数据，并非实时交易价。API 的 XAU 仍以金衡盎司为单位。
- 汇率走势图按需加载；浏览器会缓存近期走势图数据，服务端同时使用 Cloudflare 边缘缓存。
- 货币列表中的国旗在打开列表后按可见区域加载。首次成功加载后会写入浏览器 Cache Storage，后续优先从本地读取；缓存不可用时会回退到普通图片请求。首屏不预加载列表国旗。浏览器仍可能因存储压力、隐私策略或用户操作清理缓存。
- 页面内提供计算器，支持用算式辅助输入金额。

## 本地开发

需要 Node.js 和 Corepack。安装依赖并启动 Wrangler 本地开发服务器：

```bash
corepack pnpm install
corepack pnpm dev
```

电脑访问 <http://localhost:8790>。手机与电脑连接同一局域网后，访问 `http://<电脑的局域网 IP>:8790`（macOS 可用 `ipconfig getifaddr en0` 查询 Wi-Fi 地址）。电脑和手机共用同一个开发服务；服务监听所有网络接口，同一网络上的其他设备也可能访问。

保存源码后，本地页面会整页刷新，未保存的输入可能丢失。内联脚本和样式随 HTML 更新。以下静态资源缓存一年，替换同路径文件时需更新 URL 版本参数，即使本地调试时已禁用 HTTP 缓存。

| 静态资源 | 版本参数位置 |
| --- | --- |
| `assets/history-client.js` | `src/ui/home.ts` 中 `__HISTORY_CLIENT_URL` 的 `?v=` |
| `assets/flags/` | `src/ui/client/core.ts` 中的 `FLAG_ASSET_VERSION` |

## 验证

按改动选择检查。CI 的 `verify` 包括生成类型一致性检查、TypeScript 检查、单元测试和 Wrangler 部署预演，不发布 Worker。

```bash
corepack pnpm test              # Worker 和计算器逻辑
corepack pnpm exec tsc --noEmit # TypeScript
corepack pnpm verify            # 完整 CI 检查
```

浏览器回归独立于 `verify`。先连接 `ego-browser`，在另一个终端启动本地开发服务器，再按功能选用脚本。

```bash
corepack pnpm test:ui                           # 计算器和金额清空
ego-browser nodejs < test/currency-search.browser.mjs
ego-browser nodejs < test/flags.browser.mjs
ego-browser nodejs < test/gold.browser.mjs
ego-browser nodejs < test/history.browser.mjs
ego-browser nodejs < test/reset.browser.mjs
```

## 部署

**推送非 main 分支也可能覆盖生产 Worker。** 推送到 main 触发 Production 工作流，其他分支触发 Preview 工作流。两者都使用仓库的 `wrangler.jsonc` 和相同名称的账户密钥，均未指定独立环境或另一个 Worker 名称。推送前请核对部署目标。

手动部署到 Cloudflare Workers：

```bash
corepack pnpm deploy
```

## API

所有 API 仅接受 `GET`；`OPTIONS` 用于 CORS 预检。错误响应为 JSON，常见无效参数返回 HTTP 400。`/api` 返回服务信息和端点列表。

| 端点 | 用途 |
| --- | --- |
| `/convert?from=USD&to=CNY&amount=100` | 汇率换算；可选 `date=YYYY-MM-DD` 查询指定日期 |
| `/history?from=USD&to=CNY&range=1M` | 汇率走势；`range` 支持 `1D`、`1W`、`1M`、`6M`、`1Y`、`2Y`、`5Y` |
| `/latest?base=USD` | 返回指定基准货币的汇率及各自数据日期 |
| `/currencies` | 返回上游货币目录 |
| `/health` | 返回 Worker 和上游状态信息 |
| `/api` | 返回 API 说明 |

换算金额必须是非负十进制数。`/convert` 的响应示例：

```json
{
  "from": "USD",
  "to": "CNY",
  "amount": 100,
  "rate": 6.77,
  "result": 677,
  "date": "2026-07-26"
}
```

`/latest` 为每个货币分别返回数据日期，避免把不同来源的更新时间误写成同一天：

```json
{
  "base": "USD",
  "rates": {
    "CNY": { "rate": 6.77, "date": "2026-07-26" }
  }
}
```

## 缓存

- 最新汇率在 Cloudflare 边缘缓存 5 分钟；上游出错时可使用最近成功结果兜底。
- 指定日期汇率缓存 1 天，并在后续 30 天内提供陈旧数据兜底。
- 历史走势缓存 1 天，并在后续 7 天内提供陈旧数据兜底。
- 货币目录缓存 7 天，并在后续 30 天内提供陈旧数据兜底。
- 每天通过 Cron 预热 10 种常用基准货币；其余货币按需加载。
- 页面 HTML 不缓存，确保刷新时取得最新界面脚本；静态国旗设置一年浏览器缓存，并通过版本参数更新。

## 致谢

汇率数据由开源项目 [Frankfurter](https://frankfurter.dev/) 提供。感谢其维护免费的货币数据 API 与公开数据来源；如需合规用途，请通过其 `providers` 参数选择对应的官方数据源。
