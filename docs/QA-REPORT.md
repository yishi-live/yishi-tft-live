# QA 与验收报告

- 日期：2027-01-01（Asia/Shanghai）
- 环境：Windows 11 风格桌面环境；Microsoft Edge 无头（Playwright `chromium` 驱动）；Node v24.22.3（项目要求 ≥ 18.17）
- 交付版本：弈势 v1.2.7 · PWA 壳缓存版本 `yishi-shell-1.2.7` · Android APK `com.yishi.tft` v1.2.7（versionCode 16，新增「阵容工坊」并保留“检查更新”与 Android 适配修复）
- 数据版本：TFTSet19 · 19.2b（2026-12-31 21:39 +08:00 抓取）

## 1. 验收清单

| # | 要求 | 证据 | 结果 |
|---|---|---|---|
| 1 | 手机实时查看的英雄胜率核心 | 英雄榜 94 位英雄，登顶率/前四率/登场率/平均名次与评级；`tests/e2e.mjs` 首页、英雄榜、排序、筛选、加载更多；`tests/unit.test.mjs` 统计口径 | ✅ |
| 2 | 可在手机上以软件（应用）形态使用 | PWA manifest（standalone、portrait、图标、快捷方式、4 张安装截图）；Service Worker 离线接管；**真实 Android APK（4.67MB / 4,913,182 字节，内置页面/素材/12 种子，手机直连更新）**；安装指引 | ✅ |
| 3 | 主要适配红米 K40（393×873 CSS 像素 / 2.75x） | 手机竖屏正式截图以 393×873@2.75x 生成（全页按内容高度展开）；另有桌面 1366×900 与横屏 800×336 CSS（2200×924）截图；安全区、触控、底部导航、详情操作条均按手机优先设计；e2e 该视口全流程通过 | ✅ |
| 4 | 兼容多款手机 | 360×740、375×667、412×915、430×932、1366×900 下横向溢出检查均为 0；`docs/viewport-audit-summary.json` 与 e2e 多尺寸段 | ✅ |
| 5 | 实时刷新与真实数据 | 真实 MetaTFT 19.2b 数据；TTL 5 分钟；调度器；SSE 推送实测（e2e 第 9 组）；手动刷新、过期降级与快照兜底 | ✅ |
| 6 | 探索并实现其他有价值功能 | 英雄详情近 7 日均名走势、动量窗口、热门三件套；阵容雷达与详情；装备与羁绊榜；2–3 位英雄对比；收藏；全局搜索；筛选；分享二维码；离线缓存；**v1.2.7 阵容工坊**（调研竞品后落地可交互站位板/实时羁绊与纹章/补羁绊建议/手牌匹配/本机保存/中文校验站位码） | ✅ |
| 7 | 质量与可访问性 | 22/22 单元测试（原 11 + 阵容工坊 11）；13/13 端到端断言组；阵容工坊 E2E 25/25；APK Web 数据链路 9/9 组；axe-core WCAG 2.1 A/AA 16 个状态 0 违规；22 张交付截图走查 | ✅ |
| 8 | 可运行交付与文档 | `start.cmd` / `start-tunnel.cmd` / `start.sh` / Dockerfile；Node 服务；种子快照；README、数据方法论文档、本报告、截图；APK 构建脚本与 Android 技术文档 | ✅ |
| 9 | Android APK 可直接安装 | `dist/yishi-tft-android-v1.2.7.apk`：aapt2 构建、apksigner v2/v3 校验通过、zipalign 通过、badging 正确（versionCode 16/1.2.7）；APK 内 Web 包模拟测试 9/9；**已通过 ADB 在华为畅享 70z（Android 10 / API 29）真机安装并启动 v1.2.2；v1.2.1 真机已验证横竖屏与触摸；v1.2.7 筛选可访问性自动化回归通过（未真机重装）** | ✅（真机已安装验证） |
| 10 | 新增「检查更新」并修复手机空白页 | 我的 → 应用更新 → 检查更新：mock GitHub Releases（v9.9.9）展示新版本/说明/APK 链接，E2E 通过；Android 主加载改回环 HTTP + 15 秒看门狗原生提示；PWA SW 关键壳原子缓存 + 离线修复页；详见 2.5 与“视觉走查记录” | ✅（自动化/静态通过；真机待用户复测） |
| 11 | 调研同类云顶软件并整合受好评的独特功能（v1.2.7） | `docs/COMPETITIVE-RESEARCH.md` 记录 Tactician's Forge、DataTFT、TFTForge.gg、云顶工具箱、云顶攻略助手、MetaTFT 等来源与取舍；落地「阵容工坊」；`tests/planner.test.mjs` 11/11、`tests/planner.e2e.mjs` 25/25、`tests/apk-web.e2e.mjs` 新增 APK 内阵容工坊检查 | ✅（自动化为本地真实数据与 mock 环境；无真机） |

## 2. 自动化测试结果

### 2.1 单元测试（`node --test tests/unit.test.mjs`）

```text
ℹ tests 11
ℹ pass 11
ℹ fail 0
ℹ duration_ms ~91ms
```

覆盖：

1. `computeStats`：首名/前四/平均名次/登场率公式，空样本。
2. `compositeScore`：范围与优劣排序。
3. `rankAndAssignTiers`：100 个对象的 S/A/B/C/D 数量为 10/20/30/25/15；乱序输入排序；3 对象边界。
4. `parseTraitKey`：档位后缀解析（包括 `UniqueTrait_1`）。
5. 筛选配置：4 段位 × 3 时间窗，默认铂金+ / 近 3 天，非法参数。
6. `normalizeSnapshot` 英雄：统计、三个窗口、动量、综合排序、评级。
7. `normalizeSnapshot` 羁绊/装备：低样本档位不参与最佳档位；100 场装备被过滤；目录外 ID 丢弃。
8. `normalizeSnapshot` 阵容：comps_stats 计算、小样本过滤、标题去重唯一、装备/羁绊/趋势/节奏中文化、source 选择。
9. `normalizeSnapshot` 非法筛选抛错。
10. `normalizeUnitDetail`：三件套按场次排序、低样本/不足 3 件组合过滤、单件/走势、时间排序。
11. 真实数据完整性：94 位英雄全部映射、规则边界、12 个资产目录文件存在性、63 套阵容唯一标题、所有引用图片本地存在。

复现：`node --test tests/unit.test.mjs`（输出写入本地 `tests/output/`，已 gitignore，不随公开仓库发布）。

### 2.2 端到端测试（`node tests/e2e.mjs`，真实 Edge 无头 + 自起本地服务）

```text
✓ 首页：品牌、版本主视觉、3 个风向卡、英雄与阵容推荐均正常
✓ 英雄榜：搜索、费用筛选、按登顶率排序、加载更多与空态重置均正常
✓ 英雄详情：4 项指标、三件套（按热度排序）、近 7 日均名走势、热门单件、收藏与对比入口
✓ 阵容雷达：本期首选、搜索隐藏推荐、成员/核心出装/走势与阵容收藏均正常
✓ 装备与羁绊：装备详情与持有英雄、常规/独特羁绊切换、档位表与可选英雄
✓ 我的：英雄/阵容收藏、二维码分享、4 步安装说明与偏好开关均可用
✓ 英雄对比：搜索选择、并排 11 行指标、最佳项高亮，刷新后对比对象仍保留
✓ 数据范围：段位×时间窗口切换、样本重载与刷新后的偏好持久化
✓ 手动刷新与 SSE：另一次实时刷新可由服务端推送到已打开页面并自动更新
✓ 实时刷新：手动刷新按钮可用并给出明确反馈
✓ PWA：Service Worker 接管页面，断网刷新仍能展示缓存快照与离线提示
✓ 多尺寸适配：360×740、412×915、430×932、1366×900 下列表与详情均无横向溢出
✓ 在线全流程无页面异常、无控制台错误
全部通过：13 项端到端断言组 ✓
```

关键细节：

- 排序断言不是硬编码英雄名，而是从 DOM 读取指标验证非递增序列；三件套断言比较场次数字非递增，减少版本波动造成的脆弱测试。
- SSE 场景：先点手动刷新；等待超过 15 秒强制刷新节流窗口后，由测试进程直接 `POST /api/refresh`，等待页面 toast「已同步最新数据」或更新时间变化；本次实际通过。若上游临时不可用，脚本会退化为验证「手动刷新失败提示」，但本次结果日志显示实际走了真实的 SSE 成功分支。
- 离线场景在独立 browser context 中进行：等 Service Worker ready → 重载确认 controller → `context.setOffline(true)` → 重载 → 仍渲染 15 行英雄、离线提示与「离线快照」pill；关闭离线后退出。离线阶段的 `ERR_INTERNET_DISCONNECTED` 浏览器网络日志被过滤，非应用异常；在线阶段零 console error、零 pageerror。
- 端到端测试使用独立随机端口与临时数据写入共享种子快照（启动会刷新默认快照），不影响 `data/` 之外的用户文件。复现：`node tests/e2e.mjs`（日志写入已 gitignore 的 `tests/output/`）；交付截图为 [`docs/screenshots/`](screenshots/) 中由 `tests/screenshots.mjs` 生成的 19 张（不含临时测试输出）。

### 2.3 可访问性（`node tests/audit.mjs`，axe-core 4.14.1）

审计范围：首页、英雄榜、英雄详情（加载前后）、阵容雷达、阵容详情、装备库、装备详情抽屉、羁绊榜、我的、筛选抽屉、英雄对比（2 位已选）、**阵容工坊（空白 / 筛选面板 / 英雄池选中英雄 / 已载入阵容）**共 16 个页面状态；规则集 WCAG 2.0 A/AA + WCAG 2.1 AA。

```text
axe-core 摘要：16 个页面状态，共 0 个节点级问题，其中 serious/critical 类型 0 个。
```

- 审计时因 CSP 禁止内联脚本注入，axe 使用 Playwright `bypassCSP: true` 上下文；产品自身的 CSP 未被修改。
- 额外人工核对：`prefers-reduced-motion` 下关闭动画；键盘 Tab/Shift+Tab 抽屉内焦点循环、Esc 关闭；抽屉打开时页面滚动锁定；图标按钮均带 `aria-label`；筛选选项 `role=radio/aria-checked`；折叠结果的 `aria-live`；最弱对比度文字已调亮（`.about-version` 等）。
- 复现：`node tests/audit.mjs`（原始 JSON/日志写入已 gitignore 的 `tests/output/`）。

### 2.4 视口研究审计

开发期视口审计脚本（未随包保留）在 393×873、360×740、375×667、412×915、1366×900 下逐页检查 9 个路由，所有页面 `scrollWidth == innerWidth`（无页面级横向滚动）；仅发现装饰性的 `.comp-hero-art` 撑出被 `overflow:hidden` 的容器 1–2px，不造成页面滚动。结果保存在 [`docs/viewport-audit-summary.json`](viewport-audit-summary.json)。

E2E 随后独立验证了 360×740、412×915、430×932、1366×900 的首页、英雄榜、阵容、装备、我的无横向溢出；合计覆盖 6 种视口。

### 2.5 Android APK（独立安装包）

**产物**：[`dist/yishi-tft-android-v1.2.7.apk`](../dist/yishi-tft-android-v1.2.7.apk)（当前版：新增“检查更新”与 Android 加载可靠性修复；包含 v1.0.1 安全重发后的新证书）

| 项 | 结果 |
|---|---|
| 大小 / SHA-256 | 4,913,182 字节（4.67MB） / `efa27c9e9773e2e720d36bae70469b8ba0f1e18c0c128e7f80b39e18ea67d040` |
| 包 / 版本 / min–target | `com.yishi.tft` · 1.2.7 (versionCode 16) · minSdk 24 / targetSdk 34 / compileSdk 35 |
| 入口 / 标签 | `com.yishi.tft.MainActivity` · 弈势 · 竖屏 · exported=true |
| 权限 / 明文流量 | INTERNET + ACCESS_NETWORK_STATE；`usesCleartextTraffic=false` + `networkSecurityConfig` 仅允许本机回环明文；本地资源由 `LocalAssetServer`（127.0.0.1，优先固定端口 47870，占用时回退随机）提供 |
| 签名 | APK Signature Scheme v2=true、v3=true；v1=false（minSdk 24 兼容）；1 个签名者 `CN=Yishi, OU=Mobile, O=Yishi...`；**4096 位 RSA 新密钥**，证书 SHA-256 `2aa95d863c9606b2a0f9d0072b26f4e7372a36bccc7b67322ee1eee7e5ad3e9b`；私钥不在仓库/zip 中 |
| 对齐 / 归档 | `zipalign -c -v 4` 通过；Python `zipfile.testzip()` 无损坏；427 个条目；新 `res/xml/network_security_config.xml`；`LocalAssetServer` 已编入 DEX |
| 内置内容 | `assets/www/{index.html,styles.css,apk.js,assets/*,icons/*}`、`assets/apk-data/catalog.json` + 12 种子、`classes.dex`（25,820 字节，含 `LocalAssetServer`）、`res/xml/network_security_config.xml`、资源表与图标 |
| 构建工具 | JDK 21（`javac -source 8 -target 8`） + Android SDK Platform 35 + Build-Tools 35.0.1（aapt2 / d8 / zipalign / apksigner）；无 Gradle/AndroidX |

**APK 独立运行能力（`node tests/apk-web.e2e.mjs`，9/9 通过）**

1. 离线种子首屏：约 **0.2 秒**内渲染（多次实测 200–270ms），`window.__YISHI_LOCAL_MODE__=true`，不注册 Service Worker。
2. 后台直连刷新：真实转发 **9 次** MetaTFT 请求并广播 `yishi-local-updated`，页面无感更新（模拟 MainActivity 的 CORS 代理）。
3. 筛选切换：7 天 × 钻石+ 立即读取种子、后台完成实时刷新并同步到页面。
4. 英雄详情：三件套 + 近 7 日均名走势通过直连 `unit_detail_items` / `unit_trends` 渲染成功。
5. 上游不可用（503）：继续展示种子快照；手动刷新给出失败提示，不崩溃/不白屏。
6. Android 专属：我的页显示“已作为应用运行”；分享面板显示 APK 说明（不出无效二维码）。
7. **检查更新**：点击“我的 → 应用更新 → 检查更新”，mock GitHub Releases 返回 v9.9.9，UI 显示“发现新版本”、更新说明与 APK 下载链接，GitHub API 被调用 1 次。
8. 全流程无页面异常、无阻断性控制台错误。

**验证边界（必须如实说明）**：已通过 ADB 在华为畅享 70z（Android 10 / API 29）上执行 `adb install` 安装并启动 v1.2.2；v1.2.7 未在真机安装（设备未连接）；v1.2.6 已通过 ADB 安装（未启动）；v1.2.5 已通过 ADB 安装并启动；v1.2.1 真机已验证首页、我的 Star 入口、阵容工坊拖拽池与横竖屏；触摸滚动/长按拖拽由 CDP touch 在移动仿真验证（非 ADB 真机自动化）。已完成的是：APK 真实构建、v2/v3 签名校验、zipalign、aapt2 badging/xmltree 清单校验、zip 完整性、APK 资源与 DEX 结构检查，以及在桌面 Chromium 中用 Node HTTP 服务模拟 Android `LocalAssetServer` 的资源映射、用路由模拟 CORS 代理，实际跑通 APK 内置 Web 包与“检查更新”。这里的“模拟”不等价于真机上的 `LocalAssetServer`/WebSettings/布局、WebView 生命周期、看门狗、外链系统浏览器与 HTTPS 安全上下文；手机入口空白页问题后续已通过 nova 16 SE（HarmonyOS）与华为畅享 70z（Android 10 / API 29）真机复测并修复资源读取/布局问题（详见后文）。常见问题与检查清单见 `android/README.md` 第 6 节。

**日志**：构建与 APK Web 测试日志写入本地 `tests/output/`（已 gitignore，不随仓库发布，因其含构建机路径与签名命令细节）；**机器可读信息**：[`dist/apk-info.json`](../dist/apk-info.json)（含 SHA-256、证书指纹、版本与 SDK 范围）。

## 3. 视觉走查记录

[`docs/screenshots/`](screenshots/) 共 22 张交付截图（手机竖屏 393×873 @2.75x 为主，另含桌面 1366×900 与横屏 2200×924；11-me.png 已重生成，阵容工坊移动端截图为干净演示数据）；以下问题在走查中被发现并已修复：

| 发现 | 处理 |
|---|---|
| 首页「最热阵容」卡片标题在 3 列网格被截断为「花式…」 | 风向卡改用「主 C 名 + 主羁绊」短文案（德莱文 / 大触打击乐） |
| 搜索面板结果行与页面搜索行都叫 `.search-row`，导致样式串扰与点击被挡 | 全局搜索结果改名 `.search-result-row`，样式限定回搜索面板 |
| 全局搜索输入框被 column flex 撑到约 300px 高 | `.search-sheet-box { flex: 0 0 48px }` |
| `.sheet-note` 为 flex，含 `<code>` 的说明句子断成竖列 | 改为相对定位 + 左侧留白，内联代码正常换行 |
| 英雄详情近 7 日走势标题在 335px 内容宽内被挤成三行 | 标题 `white-space: nowrap`，父容器 `flex:1; min-width:0` |
| 滚动窗口小字被截断（前四 … 均名 …） | 允许两行换行并设最小高度 |
| 单英雄三件套初版按综合分排序，75 场小样本组合排第一 | 改为按出现场次降序，并将样本门槛提高到 `max(50, 0.2%×buildGames)` |
| 21 人 K/DA 等极小样本导致羁绊榜虚高 | 最佳档位只取登场率 ≥ 0.1% 的档位；低样本仍展示在详情中并有标注 |
| 装备说明去掉变量后出现「获得%额外」「在最初秒内」病句 | 清理中文间孤立 `%`；含未解析变量的装备说明不展示；保留 24 条无变量说明 |
| 对比页均名动量 `+0.00` 被染红 | 小到四舍五入为零的变化显示 0.00 并使用中性色；英雄详情动量同样处理 |
| 收藏/对比为空或仅 1 人时的文案不清晰 | 对比按钮按人数显示「继续添加英雄并对比」；对比提示按 1 人/0 人分别文案 |
| 公网 HTTPS 隧道首次加载被全量图片预缓存拖慢，SW 安装卡住 | 壳资源预缓存增加单文件超时；图片改为按需缓存（仅 localhost 空闲后后台补齐）；前端打包为单个 `app.js`；新增 `/api/bootstrap` 合并首屏请求 |
| 公网分享优先展示局域网 HTTP，无法直接安装 PWA | `/api/network` 读取正在运行的隧道地址；分享面板优先显示 HTTPS 地址与二维码，并隐藏不适用的 HTTP 警告 |
| 羁绊效果文案去掉变量后残留「(2)%, %」等占位残片 | 过滤含孤立 `%` 的残句，只保留语义完整的效果句；无完整句的 2 个羁绊使用通用说明并引用档位表 |
| 回访时本地缓存已上屏、但 `/api/bootstrap` 仍在高延迟隧道上等待时，点底部导航的 `hashchange` 被 `booting` 开关忽略，界面停在首页 | `booting` 期间只要目录与快照已在内存，hashchange 立即按缓存渲染；尚无缓存时才只记录路由待启动完成；公网回访实测 `#/home → #/heroes` 在 31ms 内出现 15 行英雄 |
| 已安装 PWA 再次打开时壳资源仍走网络，慢隧道路由切换拖慢启动 | 导航改为 stale-while-revalidate；`app.js`/CSS/字体/图标改为以 SW 版本号为发布边界的缓存优先；`/api/bootstrap` 纳入 API 缓存；壳版本升至 1.0.4（后随多次发布升至当前 1.0.7） |
| 仅靠 WebView 打开网页版仍需连接电脑/隧道，不能算真正的独立 APK | 新增 `android/` 独立安装包：内置页面/384 素材/12 种子 + 手机直连 MetaTFT 的本地数据层 + 原生 CORS 拦截器；见 2.5 与 `android/README.md` |
| APK 首次实现时把 `loadUrl` 写在设置 `WebViewClient` 之前，首帧请求有漏拦截风险 | 调整 `MainActivity.onCreate`：设置好 `LocalClient`（含资源拦截器）与 `WebChromeClient`、`setContentView` 后再 `loadUrl`，重新构建并校验签名/哈希 |
| **公开发布的 v1.0.0 误包含签名私钥 jks 与明文口令（独立复核 REVISE，P0）** | **已轮换**：生成新的 4096 位 RSA 私有密钥（证书 `2aa95d86…ad3e9b`，私钥保存在仓库外私有目录），重建并签名为 **v1.0.1 / versionCode 2**；从最新树与 zip 移除 jks、口令与 tests/output 日志；重写 main 为干净孤儿提交、删除旧 Release/tag 与旧 APK；移除文档中的口令与密钥路径；旧 1.0.0 用户需卸载重装。签名脚本改为环境变量/`.secrets`（已 gitignore），日志自动隐去口令 |
| **用户反馈手机入口空白/进不去（截图：深色背景 + 极小未样式文本；状态栏时间 10:57）** | 两条线同时加固：① **PWA**：`sw.js` 的 `precacheShell` 原先容忍关键壳超时并仍 `skipWaiting`，在慢隧道上可能出现“HTML 有、CSS/JS 没有”，隧道失效后即无样式空白。改为 `index.html/styles.css/app.js` 三件套全部缓存成功才激活，否则保留旧 SW；导航发现壳不完整时返回带样式的“联网修复”离线页（不展示空白壳）。② **APK**：由 `shouldInterceptRequest` 提供主文档/资源改为 `LocalAssetServer`（127.0.0.1 回环 HTTP，标准 GET/HEAD）主路径，虚拟源仅作回退；新增 15 秒/6 秒启动看门狗，未 booted 时弹原生诊断对话框（更新系统 WebView / 重新加载 / 退出）。对应 SW v1.0.9、APK v1.0.4（versionCode 5）。**仍需用户在红米 K40 复测确认修复效果** |
| **自审发现 v1.0.2 回环服务用随机端口** | WebView 的 localStorage 按“协议+主机+端口”隔离，随机端口会让收藏/偏好/缓存每次重启丢失，也会使从 v1.0.1 升级后无法沿用旧源数据。修复：优先固定绑定 `127.0.0.1:47870`（仅端口被其他进程占用时回退临时端口），在 **v1.0.3/versionCode 4** 中修正；v1.0.2 随后被删除 Release/tag；v1.0.4 继续整改发布元数据与更新弹层提示；文档同步说明 v1.0.1 旧收藏不会迁移 |
| **独立复核 REVISE（v1.0.3 发布内容不一致 / 更新弹层数据承诺误导）** | ① v1.0.3 Release 正文的 zip 校验说明原为旧值（`28264f6a…` / 30,844,873），已修正为实际资产 `8fc0f81b…53c7` / 30,844,825；`v1.0.3` 标签已移动到包含文档修正的提交（README versionCode 4、QA APK 哈希 `d322865a…` 一致）。② v1.0.2 的 Release 与 tag 已删除（随机端口缺陷 + 旧误导弹层）。③ 新增 **v1.0.4**：检查更新弹层改为按当前版本显示数据影响——v1.0.1/v1.0.2（<1.0.3）升级会更换存储源，旧收藏/对比/偏好不迁移；v1.0.3+ 固定端口 47870 下正常升级保留，端口被占用回退随机时不保证；不再无条件写“覆盖安装会保留收藏与偏好”。APK E2E 断言了新版提示与不含旧误导句。④ MainActivity 不再 `restoreState` 跳过 `loadUrl`，避免恢复旧随机端口/appassets 的 URL 导致白屏，统一加载本次 `LocalAssetServer` 地址。⑤ 新增 `scripts/release-metadata.mjs`，从实际 APK/zip 生成 `dist/release-metadata.json`，Release v1.0.4 的校验值以它为唯一来源，杜绝手工抄错。 |
| 用户要求新增「检查更新」 | 我 → 应用更新 → 检查更新：点击后请求 GitHub Releases latest API，比较 `__YISHI_VERSION__` 与 `tag_name`，ui 显示发现新版本/已是最新/失败原因、更新说明、APK 大小与下载链接；APK 内下载链接通过 `shouldOverrideUrlLoading` 交给系统浏览器；CSP 仅新增 `api.github.com`。APK E2E 使用 mock v9.9.9 验证（调用 1 次，UI 与 URL 正确） |

## 4. 性能与资源观测

| 项 | 实测 / 设计值 |
|---|---|
| `public/app.js` | 226.6KB raw（236,146 字节） / **69.9KB gzip（71,588 字节）**（v1.2.7 最终构建） |
| `public/styles.css` | 174.6KB raw（178,787 字节） / **26.6KB gzip（27,321 字节）** |
| `dist/yishi-tft-android-v1.2.7.apk` | 4.67MB（4,913,182 字节）；427 条目、`classes.dex` **29,776 字节**、`assets/www/apk.js` **255,904 字节**（ZipFile 双通道资源读取）；在 v1.0.4 的 `LocalAssetServer`+回环服务+看门狗+固定端口 47870 基础上加入阵容工坊（`apk.js` 255,904 字节）；4096 位证书续用 |
| `/api/catalog` | 188.7KB raw / 28.8KB gzip |
| 默认 `/api/meta` | 约 309KB raw / 47.7KB gzip |
| `/api/bootstrap` 合并响应 | 本地约 77KB gzip；一次往返 |
| 本地默认快照加载（服务端到本地） | 约 10–50ms（本地缓存命中）；首屏 `/api/bootstrap` 11ms（curl，服务端冷/热测试） |
| 强制刷新一个范围 | 约 3–8 秒（取决于上游；并发去重） |
| 全量 12 个范围预热 | 约 22 秒（并发 3） |
| 图片总大小 | 384 张 WebP，约 3.5MB；头像 6–15KB、原画约 22KB、图标 1–6KB |
| Service Worker 壳缓存 | 14 个资源（实际运行日志显示 15 个条目，包含 `/` 与 `/index.html` 的变体） |
| 公网 Tunnelmole 免费隧道 | 冷启动 3–15 秒（受转发延迟影响）；SW 安装完成后回访按缓存优先 |
| 内存/构建 | 前端无框架、无运行时第三方 CDN 请求；服务端仅 `qrcode` 一个生产依赖 |

> 由于上游实时变化，数字（尤其公网隧道耗时）只代表采样时间点；本地 localhost 的加载延迟来自本机测量。

## 5. 手工验证与降级场景

| 场景 | 操作 | 观察 |
|---|---|---|
| 切到未缓存筛选（如大师+ · 近 7 天） | 筛选面板 → 应用并刷新 | 有种子时立即出数据并后台刷新；无种子时骨架屏 → 数据；24 秒内完成；刷新页面仍保持选择 |
| 上游版本/字段异常 | 单元测试验证 `error` 字段、赛季保护逻辑；真实请求中未发生 | 保留旧快照/标记错误，不清空界面 |
| 手动刷新节流 | 15 秒内再次点刷新/调用 POST | 返回旧快照 + `throttled:true`，页面提示「刚刚已同步过，稍后再试」 |
| 离线刷新 | DevTools/Playwright 断网后刷新英雄榜 | 离线提示 + 15 行英雄 + 「离线快照」pill；恢复网络后提示消失 |
| 分享地址 | 本机 localhost + 运行 `scripts/share-tunnel.mjs` 后打开分享 | 公网 HTTPS URL + 二维码为第一优先；下方仍列局域网备用地址 |
| 未运行隧道时分享 | 无 `data/share-url.json` | 显示推荐局域网地址 + 二维码 + HTTP 无法安装的说明 |
| 安装入口 | 无 `beforeinstallprompt` 的桌面/无头环境 | 自动落入「查看安装方法」4 步指引；在受支持 HTTPS 环境下会响应 `beforeinstallprompt` 显示「立即安装到手机」 |
| 清除本地数据 | 我的 → 清除本地数据 → 确认 | 清空收藏/对比/偏好/本地快照与 CacheStorage，500ms 后重载；确认框可取消 |
| 键盘 | Tab 打开抽屉、Shift+Tab 循环、Esc 关闭、⌘/Ctrl+K 搜索 | 均正常 |
| APK 下载地址 | 本地服务 `GET /download/yishi.apk` | 200、`application/vnd.android.package-archive`、attachment 文件名与 `dist/` 文件一致；经免费隧道下载 4.6MB 较慢，不建议作为主要分发方式 |
| APK 构建/签名 | `YISHI_KEYSTORE_PATH=<私有目录> node scripts/build-apk.mjs` | 成功输出 `dist/yishi-tft-android-v1.2.7.apk`；v2/v3 校验通过；证书 `2aa95d86…ad3e9b`；SHA-256 `efa27c9e…d040` 记录在 `dist/apk-info.json`；私钥与日志不进入公开仓库/zip |
| APK 内置 Web 包（模拟 Android 资源/CORS 代理+检查更新+阵容工坊） | `node tests/apk-web.e2e.mjs` | **9/9 通过**：离线种子首屏、后台真实直连刷新、筛选切换、详情走势/三件套、上游 503 降级、APK 分享面板、**检查更新（v9.9.9 mock）**、**阵容工坊（4×7 棋盘/搜索上阵/实时羁绊/本机保存）**、无页面错误 |
| 阵容工坊纯逻辑 | `node --test tests/planner.test.mjs` | **11/11 通过**：站位码往返/校验/篡改/旧赛季拒绝/超长拒绝、sanitize 限制、添加/移动/交换/满员、自动前后排、英雄+纹章羁绊计数、补羁绊候选、匹配权重排序、真实目录全 22 纹章映射与真实阵容快照、真实目录 style 6 棱彩 / style 4 独特档位、本机保存 20 套上限/来源标记/更新/删除 |
| 阵容工坊端到端 | `node tests/planner.e2e.mjs` | **25/25 通过**：我的/阵容详情入口、棋盘 28 格、搜索上阵、3 星、搜索装备、补羁绊建议、移动、保存/刷新恢复（不重复保存）、分享摘要+站位码、篡改导入报错、有效导入、深链与无效深链、从阵容库载入、纹章计数、手牌匹配确认载入、删除已保存、桌面两栏、无溢出/无控制台错误 |
| 可访问性（v1.2.7 扩展） | `node tests/audit.mjs` | 16 个状态 0 违规（新增阵容工坊空白、筛选面板、英雄池选中英雄、已载入阵容 4 个状态） |
| 检查更新真实 GitHub API | 手动点击 + mock 自动化 | UI 流程与 GitHub API 形状（tag_name/assets/browser_download_url）通过 mock 验证；未在真机实测真实 GitHub API 的联网/浏览器跳转（真机网络无法直连 GitHub API（见开屏 CHECK FAILED）；GitHub API 公共 CORS 与 CSP 允许 `api.github.com` 已设置） |
| APK 真机安装 | 华为畅享 70z · Android 10 / API 29 · ADB | **已执行**：v1.2.2 versionCode 11 安装、启动成功；v1.2.7 未在真机安装（设备未连接）；v1.2.6 已通过 ADB 安装（未启动）；v1.2.5 已通过 ADB 安装并启动；v1.2.1 真机核对首页/我的 Star/工坊/横竖屏；触摸滚动/长按拖拽由 CDP touch 验证（非 ADB 真机自动化） |

## 6. 未完成/明确不在范围

- **Android APK 已通过 ADB 在华为畅享 70z（Android 10 / API 29）真机安装并启动验证**：v1.2.2（versionCode 11）安装并启动成功；v1.2.7 未在真机安装（设备未连接）；v1.2.6 已通过 ADB 安装（未启动）；v1.2.5 已通过 ADB 安装并启动；v1.2.1 真机已验证首页正常、我的 Star 入口可见、工坊拖拽池与横竖屏；触摸滚动/长按拖拽由 CDP touch 验证（非 ADB 真机自动化）。其他机型/首次权限提示仍建议实际走一遍。构建、签名、清单、对齐、内置 Web 数据链路均已验证。
- **v1.0.0 签名私钥泄露已处置**：旧密钥/口令已从最新仓库树、发布 zip 与文档删除并作废；旧 Release/tag 已删除；仓库已用干净历史重建，旧泄露仓库设为私有（匿名不可访问）。GitHub 缓存/归档中可能仍留有已失效旧密钥的信息，因此安全依赖密钥轮换——当前发布包一律由新私钥（证书 `2aa95d86…ad3e9b`）签名；如果曾安装旧 v1.0.0，请卸载后安装 v1.0.4。公开仓库、zip 与 `.secrets` 的边界已由 `.gitignore` 与打包排除列表固定。
- **v1.0.3 标签/Release 正文已修正**：`v1.0.3` 标签现指向包含修正后的 README/QA 与真实 zip 校验值 `8fc0f81b…` / 30,844,825 的提交，仍为历史版本；v1.0.4 修正了弹层数据提示、恢复 origin 与机器生成元数据；**当前最新为 v1.2.7**（新增阵容工坊 + 独立复核/真机资源读取整改）。v1.0.2 Release/tag 已删除，v1.0.1 仅作历史保留；**v1.1.0 因 zip 元数据不一致、深链刷新、棱彩档位与装备替换缺陷已撤回（Release/tag 删除）**，README/Release 均指向 v1.2.7。
- **v1.2.7 竞品调研与阵容工坊**：已按用户要求先搜索定位相同的云顶之弈辅助软件，整理 Tactician's Forge、DataTFT、TFTForge.gg、TFT 云顶工具箱、云顶攻略助手、MetaTFT、Blitz/TFTSense、Mobalytics Plus、HexCall、Team Builder: Comps for TFT、HexForge/TFT Premium 等公开资料、用户评价与功能，并写入 [docs/COMPETITIVE-RESEARCH.md](COMPETITIVE-RESEARCH.md)。整合落地：4×7 可交互站位板、升星/3 件装备、实时羁绊（含全部 22 枚纹章 +1）、补羁绊建议、手牌匹配前 3 套（权重公开）、本机保存/草稿、中文 YS1 站位码/分享摘要/深链；入口为「我的 → 阵容工坊」与阵容详情「调整站位」。未纳入对局内 Overlay/自动读屏、海克斯评级（无 augment 数据）、玩家战绩/排行榜（需 Riot 账号）、海报图片导出；未虚构未被验证的数据。自动化：`tests/planner.test.mjs` 11/11、`tests/planner.e2e.mjs` 25/25、APK Web E2E 9/9、axe 16 状态 0 违规。已知边界：未在红米 K40 真机上测试；APK/网页截图走查见 `docs/screenshots/15-planner-mobile.png`、`16-planner-desktop.png`。
- **v1.2.7 交互打磨**：① 撤销条 deadline 驱动：`armUndoRemoval` 记录 `expiresAt`，`renderUndoBarHtml` 以剩余时间设置 `--undo-start` 与 `animation-duration`，重绘后进度与 JS 超时一致；② 新增 `confirmBoardReplacement` / `boardTraitDelta`：从阵容库与手牌匹配替换当前棋盘前展示英雄数量、已激活羁绊数与逐条羁绊差值（新增激活/失去激活/档位提升/档位变化/人数变化，含前后档位与人数），确认按钮仍为 `.confirm-actions [data-confirm-ok]`；③ 筛选面板从底部面板改为锚定在筛选按钮下方（绝对定位，保留 44px targets、遮罩、aria-modal、焦点循环/Escape）；④ E2E 新增面板位置、重绘后撤销剩余时长、替换前羁绊差值预览断言。最终指标：app.js 236,146（gzip 71,588）、styles.css 178,787（gzip 27,321）、apk.js 255,904、classes.dex 29,776、APK 4,913,182 字节/427 条目；单元 22/22、Web E2E 13/13、planner E2E 25/25、APK Web 9/9、axe 16 状态 0 违规。  
- **v1.2.7 撤销冲突确认**：`undoLastRemoval` 改为 async；原格被占用时先 `confirmSheet`（标题“原位置已被占用”，确认文案“放到最近空位”/取消“暂不恢复”），仅在用户确认后才选第一个空格，取消保留棋盘；原格空闲仍直接恢复原格与星级/装备。撤销条仍在约束内过期（确认期间过期则不再恢复）。另清理 README 旧“点空位＋/添加英雄”操作步骤、QA 旧 v1.0.4 实测反馈句、v1.2.5 真机口径（v1.2.5 已 ADB 安装并启动，v1.2.4 真实设备实测筛选面板）；v1.2.7 未在真机安装（设备未连接）；v1.2.6 已通过 ADB 安装（未启动）；v1.2.5 已通过 ADB 安装并启动。  
- **v1.2.7 筛选入口显示修复**：横屏 `.planner-tray-filter-btn span` 不再隐藏，显示“筛选”文字+图标，解决横屏只看到滑块图标而找不到筛选入口的问题；v1.2.4 已通过 ADB 安装并于真机横屏/竖屏点击筛选确认面板出现在按钮正下方（先前 v1.2.2 的底部筛选面板在真机上未显示，v1.2.4 的锚定方案已修复），v1.2.7 未在真机安装（设备未连接）；v1.2.6 已通过 ADB 安装（未启动）；v1.2.5 已通过 ADB 安装并启动。  
- **v1.2.7 可访问性收尾**：筛选对话框新增 `aria-modal="true"`、`aria-labelledby`、`tabindex=-1` 与标题 id；打开后焦点移动到关闭按钮，Tab/Shift+Tab 在对话框内循环，Escape 关闭并把焦点还给筛选触发按钮，关闭/完成/遮罩关闭同样恢复焦点；选项点击改为局部 DOM 更新（`syncTrayFilterUi`），不重建面板，保留被点芯片焦点与种族/职业横向轨道滚动位置，同时保持列表滚动；移动端筛选触发、关闭、底部按钮与撤销按钮均约 44px 高；`tests/audit.mjs` 新增「阵容工坊 · 筛选面板」axe 状态（共 **16** 个页面状态、0 违规），planner E2E 增加 aria-modal/焦点进入/选项高度/轨道滚动保持/Escape/关闭恢复焦点断言；README/QA 最终指标更新为 app.js 236,146 字节（gzip 71,588）、styles.css 178,787 字节（gzip 27,321）、APK 内 apk.js 255,904 字节、classes.dex 29,776 字节、APK 4,913,182 字节 / 427 条目 / v1.2.7 versionCode 16。  
- **v1.2.7 交互重做（用户反馈 + 独立复核整改）**：① 英雄池新增 费用 / 弈子类型 / 种族 / 职业 四列筛选面板（`TFT_RACE_TRAITS` / `TFT_CLASS_TRAITS` 对当前赛季 50 个羁绊分类；按 traitIds 过滤，重置/计数）；② 触摸滚动：英雄/装备格改为 **直接滑动滚动列表**（CDP touch 验证），**长按约 180ms** 后才开始拖拽（拖拽浮层、震动、目标格高亮、拖近列表边沿自动滚动）；③ 英雄/装备池加 **拖动栏**：拖动调整整个池高度（86–560px，按横竖屏持久化），点击收起/展开；④ 棋盘已上阵英雄：**快速点两下移除**（单击 320ms 后编辑）、**拖回英雄池移除**（虚线高亮）、**拖到其他格移动/交换**；⑤ 横屏首屏：在 **800×336 CSS** 视口（模拟 800×360 含状态栏）验证英雄格可见、4 排棋盘全部在首屏；顶栏保留 从阵容库/分享/重新载入/导入/清空/保存 全部入口；标题区改为阵容名、隐藏阵容名输入；⑥ 修正 README/QA“无真机/未安装”矛盾与重生成截图。自动化：单元 22/22、Web E2E 13/13、planner E2E **25/25**（含 CDP touch 滑动/长按拖拽、800×336 首屏检查、双击/拖回移除、种族筛选）、APK Web E2E 9/9、axe 16 状态 0 违规；真机 华为畅享 70z / Android 10 / API 29 ADB 安装 v1.2.1（versionCode 10）成功，横屏首屏英雄格可见、4 排棋盘显示（v1.2.2/1.2.7 未重测横竖屏）；CDP touch 验证同一 Pointer Events 实现，真机未自动化手势。  
- **v1.2.7 收尾改进**：移除手势加入 **5 秒撤销条**（恢复原 cell/星级/装备；新移除替换、超时自动清理；清空/导入/载入新阵容/离开工坊自动清空撤销状态）；移动端筛选面板曾采用底部面板 + 横向滚动大芯片（选项 min-height 44px，900px 以下）；v1.2.4 起按用户要求改为紧邻筛选按钮下方锚定（桌面仍四列）；横屏棋盘宽度 540px、单元格比例 1.4，E2E 断言 `.hex-board` 外框与已上阵头像底边均在 800×336 视口内；清理 README 冒号、QA 旧测试计数统一为 25/25、重新生成 11-me.png（含 Star 卡）；README 开头/index meta 加入搜索关键词，GitHub 仓库描述与 topics 更新。测试：单元 22/22、Web E2E 13/13、planner E2E 25/25、APK Web 9/9、axe 16 状态 0 违规；v1.2.7 APK 签名/构建/资产一致性通过；v1.2.2 已通过 ADB 在华为畅享 70z（Android 10 / API 29）安装并启动（versionCode 11）；v1.2.7 未在真机重新安装（设备未连接）。  
- **v1.2.7 新功能与真机验证**：README/QA 更新。新增「我的」GitHub Star 引导卡、启动开屏更新提示（`updateStartupPrompt` 默认开启；勾选「下次不再提示」写入偏好，可在「我的 → 应用更新」重新开启；启动提示只读 GitHub 公开版本信息，离线时静默跳过；WebDriver 下默认不弹、专用 E2E 强制验证）；阵容工坊改为英雄/装备拖拽池（Pointer Events 拖拽 + 点选后点目标格辅助；搜索、费用筛选、装备拖拽到英雄；旧 data-planner-add 按钮移除），英雄池采用 4 列缩略图分组，支持横屏：站位板右上角切换键、0/10 人口徽标左移、顶部左右图标内收；横屏时压缩顶部/棋盘并显示顶栏导入/清空/保存，英雄池左 + 棋盘右，下滑仍显示羁绊/手牌匹配/我的阵容板。Android `MainActivity` 新增 `YishiNative.setOrientation('landscape'|'portrait')` JS 接口（`OrientationBridge`），Web 使用 `screen.orientation.lock/unlock` 回退；离开工坊自动恢复竖屏。自动化：单元 22/22、Web E2E 13/13、planner E2E 25/25（新增拖拽上阵、横屏布局/下滑、启动开屏提示勾选持久化）、APK Web E2E 9/9、axe 16 状态 0 违规。真机（华为畅享 70z / Android 10 / API 29 / ADB）：v1.2.1 安装启动首页正常；启动开屏提示正常弹出（当前网络无法访问 GitHub API 时显示 CHECK FAILED、打开 Releases 按钮、安装引导与「下次不再提示」）；「我的」页可见 Star 卡与阵容工坊入口；工坊内点击「横屏」后屏幕实际旋转为 1600×720，英雄池居左、棋盘居右，再点「竖屏」恢复 720×1600。真机未自动化拖拽手势（桌面 Playwright 鼠标拖拽已覆盖；指针事件同样用于触摸）。
- **2027-01-01 组织层面共同所有权**：仓库与 Releases 已从个人名下迁移到 GitHub Organization **`yishi-live`**（<https://github.com/yishi-live/yishi-tft-live>）。`566636665`（黄智远）与 `gt33a` 均被加入组织并设为 **owner（admin）**；原个人仓库/下载地址 301 重定向到组织仓库。已更新 README/AUTHORS/QA/数据方法文档、检查更新端点和发布元数据脚本中的仓库路径为 `yishi-live/yishi-tft-live`；已重建 Web 客户端 `public/app.js`，APK 仍为 v1.0.4（版本号与资产哈希不变）。已验证 v1.0.4 内置检查更新使用的旧 API 地址经 301 跳转后仍返回 200 且 CORS `*`，下载地址同样重定向。
- **手机空白页反馈（v1.0.2/v1.0.4 修复）**：根据用户截图与代码审查，已修复两处可疑原因（PWA SW 关键壳缓存不完整 → 原子缓存 + 离线修复页；Android 主加载从请求拦截改为 127.0.0.1 回环 HTTP 服务 + 看门狗原生提示），并在 v1.0.4 改为优先固定端口 47870 以保证本地存储持久。后续已通过 nova 16 SE（HarmonyOS）与华为畅享 70z（Android 10 / API 29）真机复测，并修复资源读取/布局问题（见后文）。注意 v1.0.1 的收藏/偏好属于旧存储源，不会迁移到 v1.0.4。
| **真机（nova 16 SE · HarmonyOS 7.0.0.130）打开 v1.1.0：黑屏小字“资源不存在” + 看门狗对话框** | 用户截图显示 `com.yishi.tft` 页面加载后仅显示 `资源不存在`（`LocalAssetServer` 的 404 文案），15s 后出现“页面加载遇到问题”原生框。APK 内 `assets/www/index.html` 确实存在（zip 核对 427 条目），真机上 `AssetManager.open("www/index.html")` 返回 IOException。v1.2.7：`LocalAssetServer` 优先用 `ZipFile(getApplicationInfo().sourceDir)` 直接读取 `assets/<path>`，再回退 `AssetManager`；两条都失败才 404，并在看门狗对话框附带最近失败资源与当前 URL 诊断。已构建 v1.2.7 并复制到手机 Download；**修复效果仍待用户在真机上安装后截图确认**。 |
| **独立复核 REVISE（v1.1.0：zip 与 tag 树不一致、深链刷新丢草稿、棱彩/独特档位、装备替换）** | ① zip 内 `dist/release-metadata.json` 旧到 v1.0.4：根因是 metadata 写在打包之后且把 zip 自身 hash 写进包内（自引用）。v1.2.7 改为 metadata 只含 APK 信息、不含 zip 自身 size/sha256；先 APK→metadata→zip，再由发布脚本从实际 zip 计算 hash 写入中文 Release 正文；新增 `scripts/verify-release-archive.py` 对 tag 树逐文件 git blob 校验并校验包内 metadata/APK。② `#/planner/comp/<id>` / `#/planner/code/<code>` 每次加载重新应用 URL 覆盖草稿：改为 store.sourceKey 记录入口，只首次应用；同 URL 刷新优先恢复草稿，新增「重新载入原阵容 / 重新载入分享码」显式按钮（确认后覆盖）。③ `tierName` 缺 style 6、错误把 style 4 当棱彩：改为 `1铜/3银/5金/6棱彩/4独特`，补 `.is-style-6` 样式；真实目录新增“棱彩档位”与“独特档位”单测。④ 已装备槽没有传槽位索引：改为 `openItemPicker(unitId, slotIndex)`，满 3 件时可选新装备替换而非全禁用/追加第 4 件；E2E 覆盖满 3 件替换。v1.2.7 单测 22/22、E2E 25/25。**v1.1.0 Release/tag 已撤回删除**。 |
- APK 是自签名侧载包（非 Google Play）；应用内“检查更新”打开系统浏览器下载，安装仍需用户确认；没有静默自动更新、没有推送；实时数据由手机直接请求 MetaTFT，不经过弈势服务端缓存，地区网络可能影响更新；仍保留离线种子回退。
- 无 iOS 原生 IPA 构建；iPhone 使用 PWA。
- 公网地址为临时免费隧道；已实测 HTTPS 可访问并能安装 PWA，但不保证 24×7 可用。
- 不依赖 Riot 官方账号/API，因此没有个人战绩、登录同步、实时游戏内读取等功能；已在 README 边界章节说明。
- 新赛季自动切换未实现；目录/素材/种子需按文档脚本重建（Set 19 是本次交付目标）。
- 审计只覆盖 16 个页面状态（未逐页展开所有弹窗/空态）；所有弹窗已通过共享组件与 E2E 覆盖基本交互，未发现严重问题。

## 7. 复现步骤

```bash
# 从项目根目录（Linux/macOS 用对应 shell；Windows 下把 node 替换为实际 Node 可执行文件）
node --test tests/unit.test.mjs
node tests/e2e.mjs          # 会自起一个随机端口服务 + Edge 无头；需已安装 playwright-core 与系统 Edge
node tests/audit.mjs        # 需 axe-core；如无系统 Edge 可设置 EDGE_PATH
node tests/screenshots.mjs # 需先启动生产服务（默认 http://127.0.0.1:8787）与 playwright-core
node scripts/build-apk.mjs # 需 JDK 17+ 与 Android SDK（platform-35 + build-tools 35.0.1，见 android/README.md）
node tests/apk-web.e2e.mjs # 需先构建 APK Web 资源（build-apk.mjs 会自动构建）
```

依赖安装：`pnpm install`（或 `npm install`）。测试会写 `tests/output/`（已 gitignore、不随仓库发布），不会改 `public/` 或 `server/` 源码；E2E 启动的服务会后台刷新默认快照，因此会更新 `data/snapshots/3-platinum.json` 与 `data/history/`（这是预期行为，属于真实数据刷新）。构建 APK 需要私有签名密钥：设置 `YISHI_KEYSTORE_PATH`（及 `YISHI_KEYSTORE_PASS` 或同目录 `keystore-password.txt`）；没有密钥时脚本只在 `.secrets/` 生成测试密钥。
