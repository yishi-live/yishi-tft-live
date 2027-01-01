# 弈势 Android 独立安装包（技术说明）

本目录是「弈势」的 Android 原生外壳与构建源码。当前产物在 [`../dist/yishi-tft-android-v1.2.4.apk`](../dist/yishi-tft-android-v1.2.4.apk)（4.67 MB，`com.yishi.tft`，versionName 1.2.4，versionCode 13）。

> **当前 v1.2.4**：在 v1.0.4（检查更新、回环 HTTP 资源服务/固定端口 47870、启动看门狗与加载失败原生提示、系统浏览器外链、数据影响提示、origin 重校验与机器生成元数据）基础上，新增**阵容工坊**——4×7 交互站位板、升星/3 件装备、实时羁绊（含 22 枚纹章 +1）、补羁绊建议、手牌匹配、本机保存与中文 YS1 校验站位码；全部离线计算，不新增权限/网络请求。阵容工坊源码在 `public/js/planner-core.js` 与 `public/js/views/planner.js`，打包进 `apk.js`。详见项目根 README 与 [竞品调研文档](../docs/COMPETITIVE-RESEARCH.md)。  
> **v1.0.1 安全重发**：v1.0.0 的测试签名密钥与口令已全部作废并从公开内容移除；v1.0.1 起使用同一把新的 4096 位私有密钥（私钥不在仓库/zip 中）。安装过 1.0.0 的设备需先卸载；v1.0.1 可覆盖安装到 v1.0.4，但本地收藏/偏好不会迁移（存储源变更）。

## 1. 设计目标

- **真正的 APK**：可安装、可签名、有独立桌面图标与启动入口，不依赖浏览器“添加到主屏幕”。
- **无需电脑 / 隧道 / 弈势服务器**：页面、384 张图片、12 个筛选范围的离线种子全部打进 APK。
- **仍然是实时数据**：JS 数据层直接请求 MetaTFT 公开聚合接口，并在手机上复用与 Web 服务端完全相同的 `normalize.mjs`、阈值规则与统计口径。
- **不引入 Gradle / AndroidX**：仅用 Android 平台 API，所以 `aapt2 + javac + d8 + zipalign + apksigner` 即可构建，便于复现与审计。

## 2. 架构

```
┌──────────────────────────── Android APK ─────────────────────────────┐
│ MainActivity (Java, android.app.Activity)                           │
│   LocalAssetServer（127.0.0.1，优先端口 47870，仅本机回环）→ assets/*  │
│   WebView → http://127.0.0.1:<port>/index.html（主路径，标准 HTTP）    │
│   WebViewClient：外链→系统浏览器；MetaTFT GET→原生白名单 CORS 代理      │
│   Handler 看门狗：15s/6s 后 JS 未 booted → 原生诊断对话框（重试/退出）   │
│   （旧 https://appassets.androidplatform.net 拦截路径保留为回退）      │
├──────────────────────────────────────────────────────────────────────┤
│ apk.js（esbuild 打包 public/js/main.js，api.js 指向 apk-src/api.js） │
│  - 首屏：读 /apk-data/catalog.json + snapshots/<days>-<rank>.json     │
│  - 刷新：await fetchMetaRaw() → normalizeSnapshot()                  │
│           → 写 localStorage（最多 2 个实时快照） → 广播本地事件        │
│  - 5 分钟 TTL + 到期定时器；页面可见时状态校对；手动刷新 / 失败回退    │
│  - 单英雄详情：unit_detail_items + unit_trends → normalizeUnitDetail  │
│  - 我的 → 检查更新：fetch GitHub Releases API → 版本比较 → 外链下载     │
│  - 不注册 Service Worker，不连接 /api/events                          │
├──────────────────────────────────────────────────────────────────────┤
│ assets/www/        index.html (CSP) · styles.css · apk.js · assets/*  │
│ assets/apk-data/   catalog.json · snapshots/*.json (12)               │
│ res/               主题/颜色/mipmap 图标 + network_security_config.xml  │
└──────────────────────────────────────────────────────────────────────┘
```

### 2.1 本地资源源

- **主路径**：`LocalAssetServer` 仅绑定 `127.0.0.1`，**优先固定端口 47870**（被占用时才回退到系统分配的临时端口）；用 Java `ServerSocket` 提供 GET/HEAD：`/`→`www/index.html`，`/apk-data/*`→`assets/apk-data/*`，其余→`assets/www/*`；只读安装包内置资源，拒绝 `..` 与 NUL 路径，不暴露用户文件。固定端口保证 WebView 的 localStorage 源（`http://127.0.0.1:47870`）跨重启一致；若端口冲突回退随机端口，该次会话的本地状态可能不保留。`networkSecurityConfig` 仅对 `127.0.0.1`/`localhost` 放行明文 HTTP，其他域名强制 HTTPS。WebView 因此使用标准的本地 HTTP 页面加载，主文档、CSS、JS 与图片都不再依赖 `shouldInterceptRequest` 的拦截时机（这是 v1.0.4 针对手机空白页的核心适配）。
- **v1.2.4 真机修复（资源读取双通道）**：华为 nova 16 SE / HarmonyOS 7 上真机反馈显示 WebView 只出现 `资源不存在` 404（`LocalAssetServer` 的 `assets.open("www/index.html")` 抛 IOException，但 APK 内确实存在 `assets/www/index.html`）。v1.2.4 起 `LocalAssetServer` 拿到 `getApplicationInfo().sourceDir`，**先用 `java.util.zip.ZipFile` 直接读取安装包内 `assets/<path>`，再回退 `AssetManager`**，两条都失败才返回 404；看门狗对话框会追加最近失败资源与当前 WebView URL 作为诊断，不再只有固定建议。该修复需要真机验证；**v1.1.0 已撤回**（Release/tag 删除），请使用 v1.2.4。
- **兼容回退**：旧 `https://appassets.androidplatform.net/` 虚拟源及 `shouldInterceptRequest` 仍保留；只有回环服务启动失败时才使用。
- 本地源响应头：`Content-Type`（按扩展名）、`Content-Length`、`Cache-Control: no-cache`、`X-Content-Type-Options: nosniff`；HTML 额外带 CSP；不访问外网。
- APK 内 `index.html` 的 CSP：
  `default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self' https://api-hc.metatft.com https://api-hc2.metatft.com https://api.metatft.com https://api.github.com; font-src 'self'; base-uri 'self'; form-action 'self'`。
  没有内联脚本、没有第三方脚本、没有远程字体或 CDN。

### 2.2 上游只读代理

- 白名单主机：`api-hc.metatft.com`、`api-hc2.metatft.com`、`api.metatft.com`。
- 白名单路径：`/tft-stat-api/...` 与 `/tft-comps-api/...`；方法仅 `GET`（`OPTIONS` 返回 204 用于 CORS 预检，虽然当前简单 GET 不触发预检）。
- 原生请求设置：`User-Agent`（Redmi K40 移动 UA）、`Origin`/`Referer`（metatft.com）、`Accept: application/json`、`Accept-Encoding: identity`；连接超时 12s、读取 15s、最多 16MB 响应。
- 响应头补 `Access-Control-Allow-Origin: *`（以及 `Access-Control-Allow-Methods: GET, OPTIONS`、`Access-Control-Allow-Headers: *`、`Cache-Control: no-store`）。这就是 WebView 内 JS 直接 `fetch` MetaTFT 能跨域成功的原因。
- 其他主机/路径/方法直接拒绝，不构成通用代理，也不支持任何 POST。
- 所有业务归一化在 JS 中完成；Java 层不解析数据，只做网络转发。

### 2.3 APK 数据层（`apk-src/api.js`）

它实现与 `public/js/api.js` 同名同签名的接口：`fetchBootstrap / fetchCatalog / fetchStatus / fetchMeta / refreshMeta / fetchUnitDetail / fetchHistory / fetchNetwork`。

- **首屏**：`fetchBootstrap` 读取内置目录 + 当前 `days-rank` 种子，立即返回；`boot()` 照常渲染。若种子的 `fetchedAt` 已超过 5 分钟 TTL，数据层同时发起后台刷新。
- **自动实时**：
  - 对“新鲜”记录设置 `setTimeout(TTL - age + 200ms)` 到期自动后台刷新；
  - 刷新成功后重新排期，并派发 `window` 事件 `yishi-local-updated`；`main.js` 监听后调用与 Web SSE 相同的 `syncActiveFromServer('local')`，保留滚动位置无感更新；
  - 页面从后台回到前台时，`visibilitychange → checkForUpdates → fetchStatus` 会把过期的记录加入后台刷新队列；失败后 60 秒重试；
  - 上游请求有 2 次尝试 + 主机回退；后台刷新失败不会抛出页面错误。
- **手动刷新**：`refreshMeta` 受 15 秒节流；成功返回新快照；失败返回旧快照 + `refreshFailed: true` + `lastError`，页面提示“上游暂时繁忙，继续展示最近一次快照”。
- **缓存**：实时快照写入 `localStorage`（`yishi:apk:cache-index` 最多 2 个，`yishi:apk:snapshot:<key>`）。离线回退顺序：实时缓存 → 内置种子；离线且没有任何种子/缓存时才抛错。种子覆盖全部 12 个 `days × rank`。
- **单英雄详情**：`unit_detail_items?num_items=3&artifact_count=0` + `unit_trends?time=daily` 直连，`normalizeUnitDetail` 复用；内存缓存 5 分钟，失败时回退最近一次成功结果。
- **无 SSE / 无 Service Worker**：APK 内资源已全部在安装包内，不需要 SW；`main.js` 在 `window.__YISHI_LOCAL_MODE__` 为真时跳过 `connectEvents()` 与 `registerServiceWorker()`，并通过本地事件获得实时更新。
- **界面适配**：本地模式下 `state.standalone` 为真（“我的”显示已作为应用运行、安装按钮提示已在应用模式）；分享面板展示 APK 专属说明（不显示无效二维码）；单页分享只复制文案、不附加 `appassets` 链接；数据口径浮层显示 Android 独立版说明。
- **安全**：收藏/对比/偏好/缓存全部只在应用 WebView 本地存储中；应用无账号、无设备权限以外的数据采集、无分析 SDK。

### 2.4 检查更新、外链与启动兜底

- **检查更新**：`public/js/views/me.js` 在“我的 → 应用更新”增加「检查更新」项目；点击时请求 `https://api.github.com/repos/yishi-live/yishi-tft-live/releases/latest`（CSP 已放行、GitHub API 自带 CORS），用内置 `__YISHI_VERSION__` 与 `tag_name` 做数值比较；有新版本展示说明/APK 大小/下载入口，无更新展示当前已是最新，失败或限流展示原因与 Releases 链接。网页版与 APK 共用组件，分别显示各自文案；未点击不访问 GitHub，不上传设备信息。
- **升级数据影响提示**：检查更新弹层不再写“覆盖安装会保留收藏与偏好”。当前版本 < v1.0.3（旧 `appassets` 或随机端口存储源）升级时显示警告：旧收藏/对比/偏好不会迁移，请先记录重要收藏；v1.0.3+ 显示：固定端口 47870 下正常同签名升级会保留，若端口被占用回退随机端口则该次会话不保证。v1.0.4 的弹层代码已包含该分支。
- **外链**：`LocalClient.shouldOverrideUrlLoading`（含旧 String 重载）对非本机回环 URL 启动 `Intent.ACTION_VIEW` 系统浏览器；设置 `setSupportMultipleWindows(false)` 使 `target=_blank` 同样走该拦截。外部下载/Release 页面不会在 WebView 内加载。
- **启动看门狗**：`onCreate` 加载后 15 秒与 `onPageFinished` 后 6 秒执行 JS 检查 `window.__YISHI_BOOTED__ === true` / `.boot-error-card` / 可见 `#tabbar` 且 body 已应用样式。若未通过则弹出原生 AlertDialog：“页面加载遇到问题”（更新 Android System WebView、重新加载、退出），并附带 `LocalAssetServer.lastFailure()` 与当前 URL 的诊断行。失败不会再是无提示的深色空白页。
- **APK 版本注入**：`scripts/build-client.mjs` 与 `scripts/build-apk-web.mjs` 把 `__YISHI_VERSION__` 定义为 `package.json` 的 version；`apk-src/api.js` 的 status 同时返回 `appVersion`。
- **进程恢复**：`MainActivity.onCreate` 不再调用 `restoreState` 跳过 `loadUrl`；即使系统保存的旧状态指向上一次随机端口或 `appassets` 源，也会重新加载本次 `LocalAssetServer.indexUrl()`，避免恢复出失效 origin 导致白屏，“重新加载”也总是重试当前服务。
：`scripts/release-metadata.mjs` 读取 `package.json`、`dist/apk-info.json` 与实际 APK，校验大小/SHA-256 后生成 `dist/release-metadata.json`；**zip 自身校验值不写入包内 metadata（避免自引用）**，由发布脚本从实际 zip 计算后写入 Release 正文；`scripts/verify-release-archive.py` 校验 zip 与 tag 树逐文件 git blob 一致及包内 metadata/APK 一致。

## 3. 源码目录

```
android/
├─ AndroidManifest.xml        包名/版本/权限/主题/Activity（已导出 LAUNCHER）
├─ res/values/                strings (弈势) · colors · styles（Material NoActionBar 深色）
├─ res/mipmap-*/              ic_launcher(.png) / ic_launcher_round（mdpi–xxxhdpi）
├─ res/xml/network_security_config.xml  仅回环明文，其余强制 HTTPS
├─ src/com/yishi/tft/MainActivity.java   WebView 壳 + 看门狗 + 外链 + MetaTFT 只读代理
├─ src/com/yishi/tft/LocalAssetServer.java  127.0.0.1 回环 HTTP 资源服务
├─ apk-src/api.js             APK 本地数据层（esbuild 打包时替换 public/js/api.js）
├─ assets/www/                构建生成：页面、样式、apk.js、图片、字体、图标
├─ assets/apk-data/           构建生成：catalog.json、12 个种子快照
└─ README.md                  本文件
```

签名私钥由维护者私有保管，不在本目录/仓库中；`*.jks`、`.secrets/`、`tests/output/` 已加入 `.gitignore`。

构建脚本：

- `scripts/build-apk-web.mjs`：清空并重建 `android/assets/{www,apk-data}`；拷贝页面/样式/图标/384 张素材/12 个种子；生成独立 `index.html`；用 esbuild 打包 `apk.js`（把 public/js 里的 `api.js` 解析到 `android/apk-src/api.js`，`process.env` 定义为 `{}` 以便复用 `server/config.mjs` 的纯数据）。当前 `apk.js` 约 177 KB（未压缩），全部资源未压缩约 8.0 MB。
- `scripts/make_android_icons.py`：从 `public/icons/icon-512.png` 生成 Android 各密度圆角与圆形图标。
- `scripts/build-apk.mjs`：主构建器（见下）。

## 4. 构建、签名与校验

### 4.1 环境

- JDK 17+（本机使用 Temurin 21，`JAVA_HOME` 已设置；脚本也会从 `javac` 探测）。
- Android SDK：
  - `android-sdk/platforms/android-35/android.jar`（来自 `platform-35_r02.zip`，Google 官方 SHA-1 校验通过）；
  - `android-sdk/build-tools/35.0.1/`（`aapt2.exe`、`zipalign.exe`、`lib/d8.jar`、`lib/apksigner.jar`）。
  - 其他位置用 `ANDROID_SDK_DIR` 指定。
- 这些 SDK 文件体积较大（下载 zip 约 124 MB、解压后约 200 MB），未放入便携 zip；只有重新构建 APK 时才需要。

### 4.2 一键命令

```bash
# 在项目根目录（已安装 node_modules）
# 发布签名：把私有密钥路径/口令通过环境变量传入（不要把密钥放进仓库）
# PowerShell:
#   $env:YISHI_KEYSTORE_PATH = 'C:\私有目录\yishi-release.jks'
#   $env:YISHI_KEYSTORE_PASS = '******'    # 或把 keystore-password.txt 放在密钥同目录
node scripts/build-apk.mjs
# 或 pnpm run build:apk
#
# 未提供密钥时，脚本会在项目 .secrets/（已 gitignore）生成仅供本地测试的新密钥。
```

步骤与关键参数：

1. `node scripts/build-apk-web.mjs`（准备 assets）。
2. `aapt2 compile --dir android/res -o build/res/compiled.zip`。
3. `aapt2 link -o build/unsigned.apk -I android.jar --manifest AndroidManifest.xml -R compiled.zip -A android/assets --min-sdk-version 24 --target-sdk-version 34 --version-code 4 --version-name 1.0.4 --auto-add-overlay`。
4. `javac -source 8 -target 8 -bootclasspath android.jar -d build/classes src/**/*.java`。
5. `java -cp lib/d8.jar com.android.tools.r8.D8 --release --lib android.jar --min-api 24 --output build/dex build/classes/**/*.class`。
6. `jar ufM build/unsigned.apk -C build/dex classes.dex`。
7. `zipalign -f 4 unsigned.apk aligned.apk`。
8. `java -jar lib/apksigner.jar sign --ks "$YISHI_KEYSTORE_PATH" --ks-key-alias yishi --ks-pass env:YISHI_KEYSTORE_PASS --key-pass env:YISHI_KEYSTORE_PASS --out dist/yishi-tft-android-v1.2.4.apk aligned.apk`（构建脚本会自动传入密钥与口令，并在日志中隐去口令）。
9. 校验：`apksigner verify --verbose --print-certs`、`zipalign -c -v 4`、`aapt2 dump badging`，写 `dist/apk-info.json` 与 `.sha256`。

### 4.3 签名信息

- **私钥位置**：由维护者私有保管，**不在仓库、不在 zip**；仓库只公开证书指纹。发布构建通过 `YISHI_KEYSTORE_PATH` / `YISHI_KEYSTORE_PASS`（或 `.secrets/` 与 `keystore-password.txt`，均已 gitignore）提供；任何情况下都不要提交私钥、口令或含口令的日志。
- 密钥算法：RSA 4096，有效期 10000 天；别名 `yishi`；证书 DN：`CN=Yishi, OU=Mobile, O=Yishi, L=Unknown, ST=Unknown, C=CN`。
- **证书 SHA-256（v1.0.1 起，当前 v1.2.4 同密钥）**：`2aa95d863c9606b2a0f9d0072b26f4e7372a36bccc7b67322ee1eee7e5ad3e9b`。
- 签名方案：APK Signature Scheme v2 + v3（`v1 false`，minSdk 24 无需 JAR 签名）。
- **旧密钥已作废**：v1.0.0 的公开测试密钥（证书 `8431acb6…612a`）及其 v1.0.0 Release/tag 已删除/替换，不再用于任何新包。由于换证，从旧 1.0.0 升级需先卸载重装。
- **保留密钥**：未来重打包并提升 versionCode 后可覆盖升级；丢失私钥只能卸载重装。该密钥仅用于自签名侧载分发，不应用于敏感数据；公开上架请自行评估并另建正式发布密钥。

### 4.4 版本升级

同时修改：

- `scripts/build-apk.mjs` 的 `VERSION_NAME`、`VERSION_CODE`；
- `android/AndroidManifest.xml` 的 `android:versionCode`、`android:versionName`。

确保通过环境变量使用同一把私有发布密钥，运行 `node scripts/build-apk.mjs`，产物与 `dist/apk-info.json` 即更新。当前版本为 `1.2.4` / `versionCode 13`。

## 5. 已做的验证

构建/测试日志保存在本地 `tests/output/`（已 gitignore，不随公开仓库或 zip 发布，避免构建机路径与签名流程细节进入公开内容）；APK 元数据见 `dist/apk-info.json`。

| 检查 | 结果 |
|---|---|
| `aapt2 compile/link`、`javac`（release 8 字节码）、`d8` | 通过，生成 25,820 字节 `classes.dex`（新增 `LocalAssetServer`，含固定端口 47870 与回退逻辑） |
| APK 打包完整性（Python zipfile `testzip()`） | `None`（无损坏条目）；427 个条目；含 `res/xml/network_security_config.xml` |
| `zipalign -c -v 4` | 通过 |
| `apksigner verify --verbose --print-certs` | Verifies；v2=true、v3=true；单签名者证书 SHA-256 与文档一致 |
| `aapt2 dump badging` / `dump xmltree` | package `com.yishi.tft`、versionCode 13/1.2.4、minSdk 24、targetSdk 34、label 弈势、launchable `.MainActivity`、仅 INTERNET/ACCESS_NETWORK_STATE、networkSecurityConfig 已设（仅回环明文）、exported=true、portrait |
| APK 内文件 | `assets/www/{index.html,styles.css,apk.js}`、384 张素材 + 字体/图标、`assets/apk-data/catalog.json` + 12 种子、`classes.dex`；无 node_modules/测试/日志/公网分享文件 |
| `tests/apk-web.e2e.mjs`（Playwright 模拟 APK WebView、本机 HTTP 资源与 CORS 转发） | **9 项全部通过**：① 离线种子首屏约 0.2 秒、本地模式、无 SW；② 后台直连刷新成功（触发 9 次 MetaTFT 请求并广播更新）；③ 7 天 × 钻石+ 筛选切换 + 后台刷新；④ 单英雄三件套 & 近 7 日走势直连通过；⑤ 上游不可用 503 时回退种子并保留数据；⑥ APK 分享/我的页应用模式；⑦ **检查更新**（mock GitHub Releases 展示 v9.9.9、更新说明与 APK 下载链接，调用 1 次）；⑧ **阵容工坊**（4×7 棋盘、搜索上阵、实时羁绊、本机保存离线可用）；⑨ 无页面异常、无阻断性控制台错误 |
| 真机实装 | **已执行**：华为畅享 70z（Android 10 / API 29）ADB 安装 v1.2.4，启动首页、我的 Star、工坊筛选/拖拽池/触摸滚动/长按拖拽/横竖屏通过；其他机型可按下表复查。 |

APK Web E2E 的模拟方式：测试用 Node HTTP 服务按 Android `LocalAssetServer` 同样的 `/apk-data` 与 `/www` 映射提供资源（真机由 `LocalAssetServer` 在 127.0.0.1 提供）；`ctx.route('https://api-hc*.metatft.com/**')` 用 Playwright `route.fetch` 带同样的 Origin/Referer/UA 转发到真实 MetaTFT 并补 `Access-Control-Allow-Origin: *`（等价于 `MainActivity.proxyUpstream()`）；GitHub Releases 接口由 mock 返回新版本，验证检查更新 UI 与下载链接。由于没有真机/模拟器，Java 侧本地 HTTP 服务、看门狗与外链跳转只经过编译/静态检查，需真机确认。

## 6. 真机检查清单（建议用户执行）

1. 传输 APK 到红米 K40 → 点击安装 → 允许“安装未知应用” → 安装完成 → 桌面出现「弈势」图标。
2. 首次打开（开飞行模式）应能看到完整首页、榜单、素材和离线种子（状态显示实时/缓存/离线之一，不白屏）。
3. 联网后：下拉点右上角刷新，或等待约数秒自动后台刷新；时间变为当前时间；英雄榜切换筛选正常；点开英雄可见走势图与热门三件套。
4. 返回键：从英雄详情/对比返回到上一页；在首页再按返回退出应用。
5. 「我的 → 分享」应显示 APK 专属说明；“数据口径”应有 Android 独立版说明；收藏、对比可在重启后保留。
6. **检查更新**：进入「我的 → 应用更新 → 检查更新」应显示当前已是最新（或新版本说明与下载按钮）；点下载/Release 链接应由系统浏览器打开，而不是在应用内跳转；返回应用仍保持原页面。
7. **空白页兜底**：若 WebView 在 15 秒内未完成启动（或样式未生效），应出现原生提示对话框（更新 Android System WebView / 重新加载 / 退出），而不是一直停在深色空白页。
8. 如安装被拦截：MIUI 设置 → 隐私保护/特殊权限 → 安装未知应用 → 允许文件管理器；若 Play 保护提示，选择“仍要安装”。
9. 如打开显示种子但久不更新：检查手机是否能访问 `api-hc.metatft.com`（网络/地区/公司 Wi-Fi 限制）；切换 4G/5G 重试。数据回退属正常降级，不会崩溃。

## 7. 安全边界与已知限制

- 白名单只允读 MetaTFT 的 `tft-stat-api` 与 `tft-comps-api` GET，不会代理任意 URL/方法；无 JavaScript 注入接口（未添加 `@JavascriptInterface`），避免 WebView JS 桥被利用。
- `usesCleartextTraffic=false`，`networkSecurityConfig` 仅允许 `127.0.0.1`/`localhost` 明文回环；远程仍强制 HTTPS；CSP、`allowBackup=false`、`allowFileAccess=false`、`allowContentAccess=false`；WebView 远程调试未显式开启（release 默认关闭）。本地回环 HTTP 服务仅绑定回环、只读 assets、只支持 GET/HEAD。
- WebView 需要 Android System WebView 支持 ES2020（Chrome/WebView 80+，建议 100+）。Android 7.0 最低可装，但旧设备长期未更新 WebView 可能无法运行现代 JS；红米 K40 无此问题。
- 应用内「检查更新」会打开系统浏览器下载新版 APK，安装仍需用户点击确认；没有静默自动更新、没有账号同步、没有推送。升级到新版本时须使用同一包名与签名证书（v1.0.1 → v1.0.4 可覆盖安装，但本地收藏/偏好不迁移）。
- 直连 MetaTFT 无弈势服务端公共缓存，流量与速度取决于手机网络；若上游变更需重新构建 APK（更新目录/归一化/前端）。
- APK 为自签名侧载，未经过 Google Play 审核；请只从可信来源获取，并核对 `dist/apk-info.json` 的 SHA-256/证书指纹。
