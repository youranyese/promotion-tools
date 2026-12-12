# AGENTS.md

面向 AI 编码代理的项目说明。产品规格以 `power-calculator-mvp-plan.md` 为准（公式见 3.2，黄金用例见 3.6），`README.md` 是面向人的入口。

## 项目概况

PowerCalc 是一个纯静态、无后端、无需注册的电池续航 / 容量 / 太阳能计算器，双语（英文默认，`/zh/` 为中文）。技术栈为 Astro 5 + Tailwind CSS 4 + Vitest，没有 UI 框架、客户端路由或 SSR 接口。构建产物 `dist/` 部署到 Cloudflare Pages。

## 常用命令

```bash
npm install
npm run dev       # astro dev，默认 http://localhost:4321
npm test          # vitest run：12 个黄金用例 + 3 个不变量 + 6 个状态测试
npm run build     # 输出 dist/（不入库）
npm run preview   # 本地预览构建结果（只读 dist/，不监听源码）
npm run og        # scripts/og.mjs + sharp 重新生成 public/og.png
```

提交前至少跑 `npm test`；改了页面、样式或配置再跑 `npm run build`。

## 代码地图与职责边界

| 路径 | 职责 | 必须遵守 |
| --- | --- | --- |
| `src/lib/calculations.ts` | 纯计算模型：`Inputs → Result`，无 DOM | 所有公式只能写在这里，组件与脚本不得复制 |
| `src/lib/state.ts` | `#s=v1;...` 状态编解码、版本回落、分享 URL | 修改格式必须升 `STATE_VERSION` 并同步测试 |
| `src/lib/view.ts`、`src/lib/template.ts` | 统计卡、警告、图表、设备行、SVG 的 HTML 字符串 | 服务端与客户端共用，改一处即两边生效 |
| `src/lib/format.ts` | 确定性数字格式化 | 不用 `toLocaleString`，服务端/客户端输出必须一致 |
| `src/components/Calculator.astro` | 计算器标记 + 单个原生 `<script>` 岛 | 启动数据经 `#calc-boot` JSON 注入；不得内联公式 |
| `src/data/` | 电器库、预设、电池化学参数、指南 | 名称是 `{ en, zh }`；指南分 `GUIDES_EN` / `GUIDES_ZH` |
| `src/i18n/` | `calc.ts` 计算器文案、`ui.ts` 站点文案与 `paths()` | 新增文案必须同时补 en 与 zh |
| `src/pages/` | 英文页面；`src/pages/zh/` 为镜像 | 新增页面要成对出现，并在 `paths()` / 导航中接好 |
| `public/` | favicon、og.png、robots.txt、`_headers` | `_headers` 是 Cloudflare Pages 的安全头与缓存策略 |
| `tests/` | vitest，直接 import `src/` 的 TS | 公式或状态格式变更必须配测试 |

`dist/`、`.astro/` 是生成物，不要手改。

## 计算口径（冻结约定）

- `h_i` 是每日**在线小时**，`d_i` 是**在线期间的平均负载率**；两者相乘才是等效满载小时，不要重复打折。
- 所有能量默认是**交流（AC）侧**；换到 DC 侧才除以 `η_inv`。
- `usableWh = C × DoD × η_inv × tempFactor`，`runtime = usableWh / pAvg`。
- 反向容量 `cReq = pAvg × targetHours × days / (DoD × η_inv × tempFactor)`。
- 启动峰值 `pSurge = max(max(S_i, P_i) × Q_i + P_inst − P_i × Q_i)`，峰值**永远不计入能量**。
- 太阳能 `pSolar = eDay / (η_inv × η_sys × psh)`；`η_sys` 已包含充电损耗，**不要**再除一次 `η_charge`。
- 回充时间取面板可用功率与 `chargeLimitW` 的较小值：`tCharge = C × DoD / min(pSolar × η_sys, chargeLimitW)`。
- 所有输入都要 clamp（`dod` 0.05–1、`η_inv` 0.5–1、`η_sys` 0.3–1、`tempFactor` 0.3–1、`days ≥ 1`、`targetHours` 0–24），空负载返回 0 而不是 `NaN`。
- 24 小时功率曲线之和必须等于 `eDay`（已有不变量测试）。

## 状态与分享链接

- 状态只放在 URL **fragment**（`#s=v1;m=r;b=1000;...`），不要挪到 query：搜索引擎视其为同一 URL，避免重复收录；query 里的 UTM 由 `replaceState` 原样保留。
- 设备字段顺序：`id:qty:hours:duty%:watts:surge:periodIndex`；仅自定义设备（`id === 'x'`）追加 `:name`。
- `decodeState` 遇到版本不符、空值或非法字段时返回 `null`，调用方回落到默认预设；缺失字段用默认值补齐，越界值要 clamp。
- 浏览器端持久化键是 `pc.state.v1`，与 `STATE_VERSION` 同步维护。
- 改动编码格式时：升版本号 → 更新 `tests/state.test.ts` → 确认旧链接仍能回落到预设。

## 服务端 / 客户端渲染

- 首屏由 Astro 直接算出并渲染（利于 SEO），客户端 `<script>` 只负责交互与重绘；两边都 import 同一套 `calculations` / `view` / `template` / `format`。
- 客户端重绘的 HTML 必须与服务端一致：不要引入随机数、当前时间或本地化格式。
- 新增统计卡、警告码或图表时，同时改 `view.ts` / `template.ts` 与 `CalcStrings`（en + zh），并检查 `data-only` 的三种模式显隐。
- Tailwind 4 是 CSS-first：样式入口 `src/styles/global.css`（`@import "tailwindcss"`），没有 `tailwind.config.js`，不要按 v3 的方式加配置。

## 双语与页面

- 每个可见字符串都必须有 en 与 zh 两份；`Base.astro` 统一生成 canonical、`hreflang`（en / zh-CN / x-default）与 OG 标签。
- 新增页面时同时创建 `src/pages/xxx.astro` 与 `src/pages/zh/xxx.astro`，在 `src/i18n/ui.ts` 的 `paths()` 中登记；`/embed` 与 `/og-card` 通过 `noindex` / sitemap 过滤排除。
- 页面 `trailingSlash: 'always'`：站内链接统一带尾斜杠。

## 测试

- `npm test` 的 12 个黄金用例是方案 3.6 的门禁，不要为了让新逻辑通过而放宽断言。
- 改公式：先在 `tests/calculations.test.ts` 补/改黄金用例，再改实现。
- 改状态编码：补 `tests/state.test.ts` 的往返、版本拒绝、默认回落、越界 clamp 用例。
- 不要用随机数据替代确定性用例；现有不变量测试（互逆、峰值下界、曲线求和）用来兜底。

## 本地预览与构建产物（易踩坑）

- `npm run preview`（`astro preview`）**只服务 `dist/` 静态产物**，不监听源码。改 `src/styles/global.css`、组件或文案后必须重新 `npm run build` 才会生效；不要把"改了没效果"误判为样式写错。
- 日常迭代优先 `npm run dev`（热更新、不写 `dist/`），只在验收静态产物链路时才用 `preview`。
- `dist/` 可能因并发构建、目录被占用或构建中断而**不完整**：典型表现是 `dist/_astro/` 里只有 JS、没有 `.css`，页面 HTML 缺少 `<link rel="stylesheet">`，整站退化成浏览器默认样式（无卡片、无网格、控件裸奔）。这不是 CSS 规则问题，不要急着改样式。
- 页面整页无样式时按顺序自检：
  1. `ls dist/_astro`，确认存在 `*.css`；
  2. `grep -c 'stylesheet' dist/index.html`，结果应为 `1`；
  3. `curl -o /dev/null -w '%{http_code}' "http://localhost:4321$(grep -o '/_astro/[^"]*\.css' dist/index.html | head -1)"`，应为 `200`。
- 修复：`rm -rf dist && npm run build` 完整重建，必要时重启 `npm run preview`。不要手改 `dist/` 下的文件，也不要绕过构建去补 `<link>`。
- 构建后验收：页面有样式、控制台无 `/_astro/*.css` 404，再截图确认布局；`dist/` 与 `.astro/` 始终视为生成物。

## 依赖安装与 CI 的 npm 版本（易踩坑）

- 症状：Cloudflare 构建在 `Installing project dependencies: npm clean-install` 阶段失败，报 `npm ci can only install packages when your package.json and package-lock.json are in sync` 并列出 `Missing: vitest@5.x`、`@vitest/mocker@5.x`、`chai@6.x`、`tinybench@6.x` 等；而**本地 `npm ci` 完全正常**。不要再去"钉死版本号 / 重写锁文件"，那不是根因。
- 根因：构建镜像用 **npm 10.9.2**，本地常用 **npm 11**，两者对**可选 peer** 的处理不同。`wrangler` 内嵌的 `@cloudflare/workers-utils` 声明了可选 peer `vitest: ^4.1.0 || ^5.0.0`，项目只有 vitest 3；npm 11 跳过它，npm 10 会尝试在 `node_modules/wrangler` 下再装一份 `vitest@5`，锁文件里没有这些条目，于是 `npm ci` 判定"不同步"。
- 已采用的修复：`package.json` 的 `overrides` 写了 `"vitest": "$vitest"`，把所有 vitest 解析（含该可选 peer）钉回项目自身版本。**不要删除这条 override**；锁文件因此与 npm 11/10 都兼容，无需为它改动 `package-lock.json`。
- `"$vitest"` 引用 `devDependencies` 里的版本，升级 vitest 时自动跟随，不用改两处；若升级后报 `EOVERRIDE`，说明 override 与直接依赖冲突，改回同步值即可。
- 改依赖或锁文件后这样自检（两条都必须无 `Missing`）：
  ```bash
  npx npm@10.9.2 ci --dry-run   # 模拟 Cloudflare 构建镜像
  npm ci --dry-run              # 本地 npm 11
  ```
- 备选方案 `.npmrc` 写 `legacy-peer-deps=true` 也能绕过，但它会全局关闭 peer 自动安装，影响面更大，**未采用**；不要为了省事替换掉 `overrides`。

## 上线前检查

1. `astro.config.mjs` 的 `site` 换成真实域名，并同步 `public/robots.txt` 的 `Sitemap:`。
2. `npm test && npm run build` 全绿，部署 `dist/` 到 Cloudflare Pages。
3. 确认 `/embed/`、`/zh/embed/` 可嵌入且保持 `noindex`，再提交 sitemap。
4. 新增或修改页面后，检查构建产物里的 canonical / hreflang / OG 图路径。

## 改动清单

- [ ] 公式只在 `calculations.ts`，没有在组件或脚本里复制
- [ ] 计算口径变更配有黄金用例或不变量测试
- [ ] 新文案在 en / zh 两边都存在
- [ ] 新页面在 en / zh 两边都存在，导航与 `paths()` 已接好
- [ ] 分享链接往返、旧版本回落到预设
- [ ] 数字格式化确定性，未使用 `toLocaleString` 或随机/时间
- [ ] `npm test` 通过；涉及构建时 `npm run build` 通过
- [ ] 改样式/页面后已重新构建，且 `dist/_astro` 含 CSS、预览无 404
- [ ] 改过依赖：`npx npm@10.9.2 ci --dry-run` 与 `npm ci --dry-run` 均无 `Missing`，`overrides` 未被删除
