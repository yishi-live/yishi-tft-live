# 数据口径、上游侦察与统计决策

本文记录弈势（Set 19 · 19.2b，数据采样日 2026-12-31）的数据来源、字段含义、计算方式、异常处理和为什么这样选。所有上游接口都经过实际请求验证（原始响应样例保存在 `docs/upstream-research/raw/` 与 `data/source/`，侦察记录见 [`docs/upstream-research/findings.md`](upstream-research/findings.md)）。

> 一句话原则：**率类指标跨接口可信，量类指标必须绑定唯一分母；对极小样本宁愿不展示，也不制造虚高结论。**

## 1. 上游接口清单

Base：`https://api-hc.metatft.com`（备选 `api-hc2.metatft.com`）。请求头只模拟浏览器；不需要 Cookie 或 Authorization。对统计端点统一使用：

```text
queue=1100&patch=current&days=3&rank=PLATINUM,EMERALD,DIAMOND,MASTER,GRANDMASTER,CHALLENGER&permit_filter_adjustment=true
```

| 用途 | 端点 | 是否受 days/rank 影响 | 备注 |
|---|---|---|---|
| 英雄 8 名次分布 | `/tft-stat-api/units` | ✅ | `results[].places[8]`，另有 `games[]` 与 `filter_adjustment.sample_size` |
| 羁绊档位分布 | `/tft-stat-api/traits` | ✅ | `trait` 形如 `DA_Arcanist19_1`，后缀是档位序号 |
| 装备分布 | `/tft-stat-api/items_matches` | ✅ | `itemName` + `places[8]` |
| 阵容定义 | `/tft-comps-api/comps_data` | ❌（仅 `updated` 变化） | 返回 `cluster_details`、成员、羁绊、builds、7 日 trends |
| 阵容统计 | `/tft-comps-api/comps_stats` | ✅ | `results[] = {cluster, places[9], count}`；`results[0]` 是空 cluster 的**样本总场次** |
| 英雄热门单件 | `/tft-comps-api/unit_items_processed` | ❌（默认范围） | 每个英雄的装备携带顺序、每件装备的热门持有英雄；默认口径约为铂金+ 近 3 天 |
| 当前版本 | `/tft-stat-api/patch` | — | `{patch:"19.2", b_patch_version:"b"}` |
| 单英雄三件套 | `/tft-stat-api/unit_detail_items?...&unit=<id>&num_items=3&artifact_count=0` | ✅ | 返回 509 条左右组合，需自己按场次/分数排序；`build_games` 是该英雄样本分母 |
| 单英雄日走势 | `/tft-stat-api/unit_trends?unit=<id>&time=daily&rank=...&queue=1100&permit_filter_adjustment=true` | rank ✅ / days ❌ / patch ❌ | 只返回有该英雄数据的日子；`avgPlace = units[id].sum_placement / count` |
| 单英雄 7 日 daily 分布 | `/tft-stat-api/unit_detail_overall?...&unit=<id>` | levels/rank ✅，但 `dates[]` 实际**不随 rank 变化** | 因此没有使用其 `dates[]` 画走势 |

### 1.1 已确认的字段事实

- `units`：`Win Rate`（MetaTFT 页面的叫法）是 **首名率** `places[0]/Σ`，不是前四率；平均名次 `Σ((i+1)*places[i])/Σ`；`Frequency = Σ places / 全服对局数`。洛在 2026-12-31 铂金+ 近 3 天样例：40.74% / 93.50% / 2.153 / 3.58%，与页面一致。
- `units` 列表与 `unit_detail_overall` / `unit_trends` 是不同聚合管线：同一个洛，列表 `places` 合计约 29.95 万，详情管线 `levels` 合计约 35.0 万，但首名率与平均名次接近。**弈势永不把两条管线的次数相加或互相作为分母。**
- `unit_detail_overall.dates[]` 与 `games[]` 在 `rank=大师+` 下与默认 6 段位输出几乎完全一致（实测首日均为 5328/3431/2101…），即该数组不响应 rank；`unit_trends` 则明显响应（同日 R4 120,321 条 vs R3 8,170 条）。所以走势图用 `unit_trends`，且文案明确说明「仅段位筛选生效」。
- `comps_stats.results[]` 的 `places` 有 9 项，前 8 项是名次人数，第 9 项是总数（等于 `count`）。求和只能取前 8 项；`results[0].places[0]` 是样本总场次。
- `comps_data` 对 `days/rank` 不敏感，仅 `updated` 变化；它负责成员/装备/趋势定义。聚类 `cluster_id` 会更新，所以服务端先取 `comps_data` 的 `cluster_id`，再带 `cluster_id` 请求 `comps_stats`，避免不同聚类的统计错配。
- Explorer（`tft-explorer-api`）对 `unit=` / `units=` 等单英雄过滤存在服务端 bug 或全零结果，不适合作为单英雄数据源；因此没有将其纳入生产链路。
- 缺少 `unit` 参数时，部分单英雄接口仍返回 **HTTP 200** 和 `{ "error": "error, missing unit" }`；上游适配器显式检查 `error` 字段并抛错处理。

## 2. 指标与派生规则

### 2.1 分布 → 四项指标

对任意 `places[8]`：

```text
total     = Σ places[0..7]
winRate   = places[0] / total
top4Rate  = Σ places[0..3] / total
avgPlace  = Σ((i+1) × places[i]) / total
pickRate  = total / denominator   （英雄/装备/羁绊用各自响应中的 games 之和）
```

- 英雄的 `denominator` 是 `units.games` 之和；如果缺失回退 `filter_adjustment.sample_size`，再回退 total。
- 装备、羁绊的 `denominator` 使用各自响应的 `games`；阵容用 `comps_stats` 的样本总场次。
- 游戏人数始终取 8；名次总权重固定为 1..8。

### 2.2 综合分与相对评级

```text
avgPlaceScore = clamp((8 - avgPlace) / 7, 0, 1)
score         = round(0.45*winRate + 0.35*top4Rate + 0.20*avgPlaceScore, 6)
```

排序后按照 `p = index / (n-1)` 划分：

- S：`p < 0.10`
- A：`p < 0.30`
- B：`p < 0.60`
- C：`p < 0.85`
- D：其余

对 100 个对象即 S/A/B/C/D = 10/20/30/25/15 个。对 2 个对象，第一个是 S、第二个是 D（相对分位）。英雄按全部 94 位排序后评级，按费用筛选不重算；阵容、装备、羁绊摘要也分别在各自全集上评级。

### 2.3 筛选样本阈值

| 对象 | 规则 | 目的 |
|---|---|---|
| 英雄 | `places` 非零、存在于目录 | 避免空行 |
| 羁绊「最佳档位」候选 | 档位 total ≥ `max(1000, 0.1% × 样本对局数)` | 剔除 21 人 K/DA、10 人离子火花等几十〜几千场的极端尾部；低样本结果保留在详情表并标注「样本少」 |
| 羁绊详情 | 保留全部有数据档位；`reliable` 布尔值标记是否达到上面门槛 | 透明展示，不掩盖数据 |
| 装备榜 | `total ≥ max(1000, 0.05% × 样本对局数)` | 去掉 38 场/43 场之类无法支撑结论的装备 |
| 阵容 | `total ≥ max(200, 0.005% × 样本总场次)` | 过滤偶发聚类；7 天全段位门槛最高约 2000 场 |
| 单英雄三件套 | `total ≥ max(50, 0.2% × buildGames)`，**按 total 降序** | 避免几十场高胜率小样本组合排到「热门」前面；同时保证有可读组合。若某范围无组合达到门槛则显示空态说明 |
| 单英雄热门单件 | 来自 `unit_items_processed`，最多 8 个、展示前 6 | 为全站默认口径；非默认筛选时 UI 明确标注 |

### 2.4 动量与滚动窗口

- 服务端每次刷新同一 `rank` 会额外拉取 `units?days=1`、`units?days=3`、`units?days=7` 三个窗口（所选窗口复用为主响应）。每名英雄保存 `windows[1|3|7] = {winRate, top4Rate, avgPlace}`。
- 动量：`winRateDelta = winRate(1d) − winRate(3d)`；`top4RateDelta` 同理；`avgPlaceDelta = avg1d − avg3d`（负数表示近期平均名次更好）。
- 页面展示时，`|delta|` 过小（<0.00005，约 0.005 个百分点）显示 `0.00%` 并保持中性色，不把四舍五入误差染成红/绿。
- 首页「正在升温」排序依据 `winRateDelta`，取前三名；没有正增长时展示相对最高的三名，标题仍为「正在升温」的动量含义。副标题明确公式。

### 2.5 单英雄详情

- **走势**：`unit_trends` daily 只取有该英雄数据且 `count > 0` 的行，按时间升序，保留最近 14 天，前端取最近 7 天。`avgPlace = sum_placement / count`。平均名次越低越好，画布纵轴按 `min` 在上映射（曲线向上 = 名次变好）；颜色与描述同步（下降为珊瑚红「走弱」，上升为青柠绿「走强」）。
- **三件套**：`buildNames` 以 `|` 分隔；每项去除结尾的 `-1/-2/-3` 重复序号并校验存在于目录；有效装备不足 3 件的组合忽略。统计用 `places[8]`，`build_games` 之和为分母。按 `total` 降序展示前 4。这里有意没用综合分排序——实测 75 场 70.7% 首名率的组合靠小样本排到第一，不符合“热门组合”的产品语义。
- **不响应时间窗口的字段**：走势仅受 rank 影响（上游限制），文案与脚注均说明；三件套则受 days 与 rank 影响。界面将两者分开展示来源说明，并提醒两条管线样本口径差异。
- 返回给前端的 `note` 字段记录同样的口径说明，便于 API 消费者理解。

### 2.6 阵容定义与展示

- 成员取 `units_string` 按逗号拆分，过滤不在目录中的 ID。
- 羁绊取 `traits_string` 的各激活档位，同一主羁绊保留最高档位，用 CommunityDragon `effects[minUnits]` 转成人数（例如 `DA_OceanSong19_3` → 海之歌 4 人），排序优先人数多的；独特羁绊单列。
- 标题：`name` 数组中第一个 trait + 第一个 unit，例如「护卫 · 贾克斯」。若出现完全同名（同主羁绊+同主 C 的不同变体），从 featured 或其余成员里找不同名字作后缀，否则加「变体 2」；最后还有同名就追加稳定序号。当前快照 63 套阵容标题全部唯一。
- 运营节奏：上游 `levelling` 翻译：`Fast 8/9/7` → 快速上 8/9/7；`lvl 5/6/7` → 5/6/7 级追三；`lvl 8/9` → 8 级运营/9 级大成；`Standard` → 常规运营。原始值保存在 `levelingRaw`。
- 核心出装：`builds[]` 中每项取 `unit` 与 `buildName` 的 3 个装备 ID；保留最多 6 个，UI 展示前 4；附带 `avgPlace`、`placeChange`（负值代表比该阵容平均名次更好）、场次。
- 热门装备：`top_itemNames` 前 6 个（带 avg/pcnt）。
- 近 7 日走势：`trends[]` 的 `day/avg/pick/count`；平均名次越低越好，纵轴同样反转；展示首尾值与涨跌色（+0.01 = 变差，显示红）。
- 数据摘要（「一眼看懂」）只根据已算出的主 C、三件套、平均名次、节奏标签拼装，不引入新判断。

### 2.7 装备与羁绊详情

- 装备分类优先规则：`Component` → 散件；任意标签包含 `Emblem`（包括 `Emblem.Elusive` 子标签）→ 纹章；`Radiant`/`Artifact` 或特殊标签（Tacticians/Support/GoldGenerating/Set19 等）→ 特殊；其余 `Craftable` → 成装。实测 146 个目录装备分布：成装 36、特殊 78、纹章 22、散件 10。
- 装备热门持有英雄来自 `unit_items_processed.itemNames[item].units` 前 5–6 个，与当前快照英雄指标合并展示。
- 羁绊详情表同时列出所有档位（含不可靠的小样本档）；最佳档位高亮，低样本档位降低透明度并标注。独特羁绊（id 含 `UniqueTrait` 或无档位效果）在副标题中不写「最佳 1 人档位」，避免歧义。
- 默认列表只显示常规羁绊；可切「全部」或「独特羁绊」。这是产品选择：常规羁绊对多数阵容规划更可操作，独特羁绊数据仍在详情可达。

### 2.8 文本与素材

- CommunityDragon 中文文案中的 `<br>`/标签被保留为换行；`@Var@` 与 `%i:scale...%` 变量会被数据源替换为实际数字，但静态 CDragon 里没有运行时取值，所以弈势会去掉未解析的占位符。
- 去掉占位符后可能出现「获得%额外伤害」这种残留 `%`；`cleanText` 移除中文之间的孤立 `%`。对于**装备说明**：只要原文含未解析变量，就不展示这段说明（避免「在战斗的最初秒内」这类缺失数字的病句）；仅无变量的 24 条装备保留说明文案。技能与羁绊文案保留为简介并明确提示「数值以游戏内为准」。
- 所有本地资源由构建脚本下载、用 Pillow 裁剪/压缩为 WebP：英雄头像 160×160，原画 720×405，羁绊/装备图标 96×96。共 384 张图片（94+94+50+146），约 3.5MB。资源失败时记录并在优化阶段生成带首字母的占位图；当前 384/384 成功，无占位。
- 原画来自 MetaTFT CDN 的 Cloudflare 图片缩放（900×506 裁切，构建时获取）；头像/图标主要来自 CommunityDragon，个别 CDN 缺失图标回退 MetaTFT 同款图标。均保存到本地 `public/assets/`，运行时不外链。

## 3. 刷新、缓存与一致性

### 3.1 服务端状态机

```text
启动：读 data/snapshots/*.json → 内存 records（带 fetchedAt）
  └─ 启动后台刷新默认筛选（不阻塞 HTTP 监听）

GET /api/meta：
  ├─ 有缓存且 age < 5min → 直接返回（stale=false）
  ├─ 有缓存但过期 → 立即返回旧快照（stale=true, refreshing=true）；后台刷新
  │     └─ 成功：写新快照（原子 rename）、追加 history、广播 SSE meta
  │     └─ 失败：记录 lastError，保留旧快照；下次请求/调度器再试
  └─ 无缓存 → 等待首次抓取（并发去重）；失败 → 503 JSON

POST /api/refresh：
  ├─ 距上次成功 < 15s → 返回旧快照 + throttled=true（不发 SSE）
  ├─ 成功 → 新快照 + 广播 SSE
  └─ 失败 → 返回旧快照 + refreshFailed=true + 错误信息

调度器（每 60s）：默认筛选 + 近 35 分钟被访问过的范围，若 age ≥ 5min 则后台刷新
```

- 每次上游抓取的 `updatedAt` 取各端点 `updated` 最大值；`fetchedAt` 是弈势抓取时间。两者都写入快照和界面。
- 写入快照与历史都使用临时文件 + rename，避免浏览器或下一次启动读到半截 JSON。历史按 60 秒去重，最多保留 144 条（约 12 小时）。
- 内存并发 Map 确保同一 `days-rank` 同时只向上游发一组请求；相同 `unit-detail` 同样去重并缓存 5 分钟，最大 120 条。
- 上游赛季保护：`raw.units.tft_set` 与 `catalog.setCode` 不一致时拒绝覆盖新快照，继续展示旧快照并标记失败原因。

### 3.2 前端状态与离线

- 启动顺序：读 localStorage 中的目录/快照/偏好 → 若目录与当前筛选快照存在则立即上屏（回访快速首屏）→ 请求 `/api/bootstrap?days&rank` 一次拿到 `{catalog,status,meta}` → 若数据有变化则保留滚动位置无感重绘。`/api/bootstrap` 不可用（旧服务端）或断网时走 `/api/catalog` + `/api/status` + `/api/meta` 的兼容/离线路径。
- snapshot 持久化：localStorage 只保留最近访问的 3 个筛选快照，避免超过 5MB 配额；目录约 160KB gzip 后亦缓存。
- 事件：SSE `meta` 事件 key 等于当前筛选才触发；`autoRefresh` 关闭时不自动拉取，只在刷新按钮上出现提示点，由用户手动刷新；页面隐藏时只记 pendingUpdate，重新可见再同步。每 60 秒轮询 `/api/status`，对比 `fetchedAt/updatedAt` 判断是否有新快照；SSE 不可用也能在最多 1 分钟内追上。
- Service Worker 版本 `yishi-*-1.2.1`：安装时 14 个壳资源并行预缓存，但 **`index.html` / `styles.css` / `app.js` 三件核心壳必须全部成功（各最多重试 2 次、18 秒超时）才能激活新 SW**；核心失败会抛错使新 SW 安装失败并保留旧 SW，避免此前“HTML 已缓存但 CSS/JS 超时丢失，隧道失效后进入无样式空白页”的故障。`fetch`/`cache.put` 优先使用 `cache:reload`；导航使用 stale-while-revalidate，但只有三件核心壳都存在于缓存才直接返回缓存 HTML；否则走网络，离线则返回内联样式的“联网修复”离线页（503，提示联网重载并指向 APK）。`/api/bootstrap`、`/api/catalog`、`/api/meta`、`/api/unit-detail` 使用 `networkFirst` 并写入 API 缓存，离线时返回最后一次成功响应（前端另有 localStorage 兜底）。`/api/status`、`/api/network`、`POST` 不缓存。
- 回访（尤其公网隧道高延迟时）先从 localStorage 立即渲染最近快照，再请求 `/api/bootstrap` 后台校对；此时用户点底部导航会按缓存立即切换路由，不等待网络。公网上下文实测 `#/home → #/heroes` 的 hash 切换在 31ms 内出现 15 行英雄。
- 本机 localhost 访问时，页面空闲 6 秒后向 Service Worker 发 `PRECACHE_ART`，顺序分批缓存全部 384 张图；公网/局域网访问不自动做全量图片预缓存，改为随浏览按需缓存，避免高延迟网络首次打开被图片预取拖慢。

### 3.3 Android APK 的数据路径（无 Node 服务端、无 SW）

APK 把「页面 + 数据层 + 离线种子」一起内置，实时数据从手机直连上游：

- **前端**：`apk.js` 由 `public/js/main.js` 打包，esbuild 插件把 `public/js/api.js` 解析为 `android/apk-src/api.js`，并直接打包 `server/normalize.mjs`、`server/config.mjs`；统计公式、阈值、评级、动量、三件套排序与走势计算与 Web 服务端是**同一份代码**，不是重新实现。
- **离线资源（v1.0.4 更新）**：`android/assets/www/` 含 `index.html`、`styles.css`、`apk.js`、384 张 WebP 与字体图标；`android/assets/apk-data/` 含 `catalog.json` 与全部 12 个种子快照。WebView 主路径改为 `http://127.0.0.1:47870/index.html`（优先固定端口 47870；仅在端口被其他进程占用时回退到系统分配的临时端口），由 `LocalAssetServer`（仅绑定回环，仅 GET/HEAD）从安装包读取后通过标准 HTTP 提供：v1.2.1 起优先用 `ZipFile(getApplicationInfo().sourceDir)` 直接读取 `assets/<path>`，失败再回退 `AssetManager`（针对 HarmonyOS 真机 `assets.open("www/index.html")` 失败导致页面显示“资源不存在”的修复）；`networkSecurityConfig` 只对 `127.0.0.1`/`localhost` 允许明文。**固定端口的目的是让 WebView 的 localStorage 源跨重启一致**：v1.0.2 的随机端口会导致收藏/偏好/缓存随进程重启丢失，因此 v1.0.4 作为修正版取代 v1.0.2；`v1.0.1` 的旧 localStorage 属于 `appassets.androidplatform.net` 源，不会迁移到新源（旧数据仍留在 WebView 的旧 origin 下，不自动删除）。旧的 `https://appassets.androidplatform.net/` + `shouldInterceptRequest` 仅作启动失败时的兼容回退。首屏不依赖网络，桌面模拟中约 0.2 秒渲染首页。`onCreate`/`onPageFinished` 后设 15 秒/6 秒看门狗，检查 `window.__YISHI_BOOTED__`/错误卡片/可见导航且样式生效；异常时弹出原生“页面加载遇到问题”对话框（更新系统 WebView/重新加载/退出）。v1.0.4 起 `onCreate` 不再用 `restoreState` 恢复可能指向旧随机端口或旧 appassets 的 WebView 状态，每次都加载本次 `LocalAssetServer` 地址（避免旧 origin 导致白屏）。检查更新弹层的数据提示按当前版本分支：当前 <1.0.3 时明确旧收藏/偏好不会迁移；>=1.0.3 时说明固定端口正常升级会保留，端口 47870 被占用回退随机则不保证。发布校验值不再手写：`scripts/release-metadata.mjs` 读取实际 APK 与 `apk-info.json` 生成 `dist/release-metadata.json`（**不写 zip 自身哈希，避免自引用**）；发布脚本从实际 zip 计算大小/SHA-256 写入中文 Release 正文；`scripts/verify-release-archive.py` 对 tag 树逐文件 git blob 校验 zip，并校验包内 metadata/APK（v1.2.1 新增）；v1.0.3 的 tag 已移到文档修正提交，Release 正文 zip 校验值同步为 `8fc0f81b…` / 30,844,825，v1.0.2 Release/tag 已删除。
- **手机直连上游**：`android/apk-src/api.js` 复刻 `server/upstream.mjs` 的请求组合：`units`（三个窗口）、`traits`、`items_matches`、`comps_data` → 取 `cluster_id` → `comps_stats`、`patch`、`unit_items_processed`。JS 在 WebView 中直接 `fetch` MetaTFT API；`MainActivity.proxyUpstream()` 在原生 `HttpURLConnection` 中转发 GET，补 `Origin/Referer/User-Agent/Accept`，响应加 `Access-Control-Allow-Origin: *` 等 CORS 头。只允许三个 MetaTFT 主机的 `/tft-stat-api/*` 与 `/tft-comps-api/*` 只读 GET（OPTIONS 返回 204），其他 URL 不代理。
- **刷新语义**：初始记录来自种子/本地缓存；若 `age ≥ 5min` 则在返回旧快照的同时后台 `refreshKey`；新鲜记录会设置 `setTimeout(TTL - age + 200ms)` 到期自动刷新；刷新成功后更新记录、写 `localStorage`（最多 2 个实时快照）并派发 `yishi-local-updated`，`main.js` 像处理 Web SSE 一样调用 `syncActiveFromServer('local')` 无感重绘；页面回到前台时 `checkForUpdates → fetchStatus` 会把过期记录放进后台刷新；失败后 60 秒再试。
- **手动刷新**：`refreshMeta` 复用 15 秒节流；上游失败返回旧快照并带 `refreshFailed/lastError`，页面提示失败但不丢失内容。无种子且离线时才报错。
- **单英雄详情**：`fetchUnitDetail` 直接请求 `unit_detail_items?...&num_items=3&artifact_count=0` 与 `unit_trends?time=daily`，调用同一 `normalizeUnitDetail`；内存缓存 5 分钟，失败回退旧缓存。
- **检查更新**：`public/js/views/me.js` 在“我的 → 应用更新”提供检查更新项，点击时调用 `https://api.github.com/repos/yishi-live/yishi-tft-live/releases/latest`（CSP 放行、GitHub API 支持 CORS），比较内置 `__YISHI_VERSION__`（构建时从 package.json 注入）与 `tag_name`；有新版本显示版本号/说明/APK 大小/下载链接，无更新提示最新，失败/限流显示原因与 Releases 链接。APK 内非本机链接由 `shouldOverrideUrlLoading` 交给系统浏览器（`setSupportMultipleWindows(false)` 让 `_blank` 也走同一路径）。不点击不访问 GitHub，不采集设备信息。
- **阵容工坊（v1.2.1）**：`public/js/planner-core.js` 纯逻辑 + `public/js/views/planner.js` UI。英雄/羁绊/装备来自 `data/catalog.json`；手牌匹配使用当前 `state.snapshot.comps`（随段位×时间窗筛选变化）。羁绊计数 = 上阵英雄的 `traitIds` + 已装备纹章（22 枚纹章按中文名→`traits[].name` 映射，各 +1）；档位按 `trait.tiers[].minUnits` 从低到高计算当前激活与下一档。匹配分 = 55% 阵容覆盖（与候选阵容的交集 / 候选人数） + 30% 保留手牌（交集 / 当前上阵数） + 15% 共同羁绊（与候选 `comp.traits` 的交集 / 候选羁绊数），无随机性；`sanitizeBoard` 限制 10 人口、每英雄唯一、1–3 星、最多 3 件装备；站位码 `YS1-<fnv1a32>-<base64url(JSON)>` 带版本与校验；保存键 `yishi:v1:planner`（`{draft, boards}`，最多 20 套）仅在本机 localStorage，不上传。**不引入海克斯/强化符文统计或游戏客户端数据**；Match 只匹配构筑，不读取备战席/商店/实际对局。
- **与 Web 版的差异**：没有 `/api/events` SSE（用本地事件替代）、没有 Service Worker（资源已在安装包内）、没有服务端共享上游缓存（每台手机各自请求）；数据口径完全一致。离线时回退到最近 2 个实时缓存或内置种子；`test:apk-web` 的 503 降级用例验证了旧快照保留与失败提示。
- **验证边界**：Android 资源（测试中用 Node HTTP 服务模拟 `LocalAssetServer` 的映射）与 CORS 代理由桌面 Chromium/Playwright 路由模拟验证（`tests/apk-web.e2e.mjs` 9/9，含检查更新与阵容工坊离线保存），Java 侧只做转发/本地服务，不做业务计算；`MainActivity`、`LocalAssetServer` 编译、APK 构建/签名/对齐/清单均检查。**2027-01-01 通过用户数据线读取 nova 16 SE（HarmonyOS 7.0.0.130）截图复核：v1.1.0 真机打开后只显示小字“资源不存在”并出现看门狗框，已确认 `assets/www/index.html` 在 APK 内但 `AssetManager.open` 失败；v1.2.1 已加入 ZipFile 双通道与对话框诊断，仍需用户安装后复测。** 其它真机触摸/离线体验未由自动化验证。
- **构建与签名**：`scripts/build-apk.mjs` 用 `aapt2`（compile/link）、`javac`、`d8`、`jar`、`zipalign`、`apksigner` 完成；v1.0.1 起使用新的 4096 位 RSA 私有密钥（由维护者私存，**不进入仓库/zip**），证书 SHA-256 `2aa95d863c9606b2a0f9d0072b26f4e7372a36bccc7b67322ee1eee7e5ad3e9b`；`dist/apk-info.json` 记录哈希与版本。无 Gradle/AndroidX，无第三方运行时依赖。
- **安全重发**：v1.0.0 曾误公开旧测试私钥/口令（证书 `8431acb6…612a`），已整把作废并从最新树/zip/文档移除；仓库已用干净历史重建，旧泄露仓库设为私有（匿名不可访问）。旧 1.0.0 用户须卸载重装；v1.0.1 和 v1.0.4 使用同一把新私钥，v1.0.1/v1.0.2 可覆盖安装到 v1.0.4，但会更换 localStorage 源，旧收藏/偏好不会迁移；v1.0.3→v1.0.4 同源可保留。构建脚本改为用 `YISHI_KEYSTORE_PATH`/`YISHI_KEYSTORE_PASS` 或 gitignore 的 `.secrets/` 取密钥，并在日志中隐去口令；GitHub 缓存/归档中的已失效旧密钥信息不保证即时清除，安全依赖密钥轮换。

## 4. 为什么不用别的方式（备选评估）

| 备选 | 结论 |
|---|---|
| Riot 官方 API | 需要 API Key、个人使用有有效期/地区限制；对局历史不包含所有第三方想展示的聚合数据，且无法覆盖当前 Set 19 的实时全服聚合；不适合零配置交付 |
| 浏览器直接请求 MetaTFT | 依赖 CORS 与上游策略、无法服务端缓存/统一口径/降级；首屏在手机上要多次跨域请求第三方；公网 HTTPS 下混合内容/隐私风险更难控 |
| 静态 JSON 站点 | 无法实时刷新，数据口径/阈值升级需重新部署；没有 SSE 与上游失败兜底 |
| 原生 Android 应用 | 开发/签名/分发成本高，当前没有 Android SDK；PWA 已能以独立窗口安装，并拥有与原生相近的体验；后续可用 TWA 封装 |
| Explorer API 按英雄过滤 | 实测服务端 bug / 返回空；改用 `unit_detail_items` + `unit_trends` 专用端点 |
| 用 `unit_detail_overall.dates` 画胜率趋势 | 该字段不响应 rank，会在高段位筛选下显示全段位走势，误导用户；因此只用 rank 生效的 `unit_trends` 展示平均名次 |

## 5. 已知数据限制（向用户明示）

1. **非 Riot 官方**：MetaTFT 公开聚合接口属于第三方，无 SLA；接口/字段/阈值可能被上游改变，服务端会以保留旧快照 + 错误提示的方式降级，而不是崩溃或展示空数据。
2. **聚合口径**：所有率为历史对局聚合（默认近 3 天），不是某一场的实时胜率预测，也不是「拿到这个英雄就必胜」的因果结论；高费英雄、低登场率英雄与高段位小样本仍然会有较宽置信区间。
3. **两条管线**：单英雄三件套/走势与列表快照有轻微统计差异；界面对此有说明，不混算分母。
4. **不响应筛选的字段**：热门单件默认全站口径；走势只响应段位。筛选切换时界面会更新标注。
5. **第 19 赛季静态目录**：新赛季需要重新生成目录与素材，并预热 12 个范围；这项是版本升级步骤，不是运行时自动功能。
6. **公网隧道**：Tunnelmole 免费服务是演示/临时分享用途，性能与可用性不保证；建议自托管 HTTPS 作为长期方案。

## 6. 可复现素材来源

| 数据/素材 | 来源 URL |
|---|---|
| 目录原始 JSON | `https://raw.communitydragon.org/latest/cdragon/tft/zh_cn.json`（快照存于 `data/source/cdragon-zh-cn.json`） |
| 英雄原画 | `https://cdn.metatft.com/cdn-cgi/image/width=900,height=506,fit=cover,format=webp,quality=82/https://cdn.metatft.com/file/metatft/championsplashes/<apiName小写>.png` |
| 英雄头像/羁绊/装备图标 | CommunityDragon `https://raw.communitydragon.org/latest/game/<path>`（`.tex` 换 `.png`）；个别缺失为 `https://cdn.metatft.com/file/metatft/traits/<apiName小写>.png` |
| 字体 | Google Fonts `Barlow Condensed` 500/600/700/800（Latin WOFF2，SIL OFL 1.1） |
| 单英雄/阵容/装备接口 | 本文件第 1 节；原始响应见 `docs/upstream-research/raw/` |

重建命令、依赖与检查见 README 与 QA 报告。若上游路径发生变化，修改集中在 `server/upstream.mjs`、`scripts/fetch-assets.mjs` 与 `scripts/build-catalog.mjs`。
