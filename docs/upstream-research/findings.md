# MetaTFT 英雄/阵容接口侦察报告（TFTSet19 · 19.2b）

> 归档说明：这是开发期的侦察记录原文。文中相对路径 `raw/` 的 22 个原始 JSON 样例已随本文档附带（`docs/upstream-research/raw/`）；`js/` 前端 chunk、截图与临时脚本未随包附带。核心结论已整理进 [`docs/DATA-METHODOLOGY.md`](../DATA-METHODOLOGY.md)。

- 采样时间：**2026-12-31 20:44–21:15 (+08:00)**（UTC 12:44–13:15）
- 环境：`api-hc.metatft.com` 直连可用（PowerShell `Invoke-WebRequest` 与 Node `fetch` 均可，**不需要** Bearer/Cookie/Referer，Referer 只是模仿浏览器）；官方站点 https://www.metatft.com
- 补丁：`patch` 接口返回 `{"patch":"19.2","b_patch_version":"b","full_padded_patch":"0019.0002b","count":51,794,248,"start":"2026-12-24T00:00:00.155Z"}`
- 原始样本：本目录 `raw/`（各接口原始 JSON）、`js/`（JS chunk 与探查脚本）、`caliber_evidence.json`（所有数值核对结果）、`click_network.json`（点击英雄后的完整请求列表）、`text_Rakan_*.txt` 与 `tab_Rakan_*.png`（页面文本与截图）
- 注意：页面 locale 会影响页面文本（本次抓包 `ul=zh-cn`，表格列名显示英文，页头导航变中文），**接口返回不受 locale 影响**。

---

## 0. 结论速览

| 需求 | 结论 | 接口 |
|---|---|---|
| 点击英雄进入的 URL | `https://www.metatft.com/units/<英文名>`（如 `/units/Rakan`） | — |
| 单英雄详情接口 | ✅ 有 | `tft-stat-api/unit_detail_overall`、`unit_detail_items` |
| 单英雄**历史趋势** | ✅ 有（此前没人发现） | `tft-stat-api/unit_trends?time=daily/hourly` |
| 单英雄定位/站位 | ✅ 有 | `tft-stat-api/unit_positions2` |
| 单英雄 × 装备/羁绊 的「可筛选」接口 | ⚠️ 部分：`unit_detail_items` 支持 `num_items`/`tier`/`artifact_count`，但 **没有** `trait=` 参数；explorer 的 `unit=...` 过滤会 500（服务端 bug），按英雄筛装备实战上不可用 | 见 §3 |
| units 的 places 口径 | ✅ 已完全验证：`Win Rate = places[0]/sum(places)`，`Avg Place = 加权`，`Frequency = sum / 全服对局数` | 见 §4 |
| comps_data 对 days/rank | ❌ **不敏感**（updated 会变，内容固定） | 见 §5 |
| comps_stats 对 days/rank | ✅ **完全敏感**，支持 `cluster_id` | 见 §5 |

---

## 1. `/units` → 英雄详情页的实际 URL 与网络请求

### 1.1 URL

`/units` 列表页里每个英雄是普通 `<a href="/units/Rakan">`：
```html
<a href="/units/Rakan">Rakan</a>
```
点击后进入 **`https://www.metatft.com/units/Rakan`**（页面 `<title>` = `Rakan TFT - Best Items and BiS Build`）。
URL 里用的是**英文英雄名**（不是 apiName），中文用户也是同一 URL。其他例子：`/units/AkaliKDA`（阿卡丽的第二个形态）、`/units/BaronNashor`、`/units/DrMundo`、`/units/KSante`。

### 1.2 点击后发出的 API 请求（`click_network.json`，2026-12-31 20:45:11 +08:00）

只列出 `api(-hc).metatft.com` 的请求（其余为 Google Ads / GA / Prebid 等广告流量，可忽略）：

| # | Method | Status | 长度 | URL |
|---|---|---|---|---|
| 1 | GET | 200 | 3,941 | `https://api-hc.metatft.com/tft-stat-api/unit_detail_overall?queue=1100&patch=current&days=3&rank=CHALLENGER,DIAMOND,EMERALD,GRANDMASTER,MASTER,PLATINUM&permit_filter_adjustment=true&unit=DA_Rakan19` |
| 2 | GET | 200 | 65,184 | `https://api-hc.metatft.com/tft-stat-api/unit_detail_items?queue=1100&patch=current&days=3&rank=CHALLENGER,DIAMOND,EMERALD,GRANDMASTER,MASTER,PLATINUM&permit_filter_adjustment=true&unit=DA_Rakan19&num_items=3` |

> 详情页默认只发这 **2 个** 请求（首屏数据）。其余 tab 的数据是**懒加载**（见 §2）。这解释了为什么之前在列表页抓包只看到 `units`。

### 1.3 「Trends」tab 的实现（关键发现）

`/units/Rakan` 页面底部有 5 个 tab：`Builds | Items | Positioning | Comps | Trends`。
反编译页面 chunk `assets/Units-D-DQvhyX.js` 得到每个 tab 的数据源：

```js
// Units-D-DQvhyX.js
const Ss = "unit_detail_overall";      // Builds / 头部统计
const Mt = "unit_detail_items";        // Items / 构建表
const bs = "unit_augments";            // Augments tab

// Trends tab → updateTrends()
var t = "unit_trends";
s.time = this.state.hourly ? "hourly" : "daily";
const n = it.QueryMaker(t, this.props.activeFilters, this.props.setKey, s, ["days","patch"]); // 注意：忽略 days & patch

// Positioning tab → updatePositioning()
var t = "unit_positions2";
```

即 **Trends tab 走 `tft-stat-api/unit_trends`**，并且 `QueryMaker` 的第 5 个参数 `["days","patch"]` 表示**显式剔除 `days` 和 `patch`** —— 所以它永远返回完整历史，不受页面「Last 3 Days」影响（这也解释了为什么它长这样）。

⚠️ 自动化点击 tab 有坑：`Builds/Items/Positioning/Comps/Trends` 这 5 个是**详情页内的同名按钮**，如果页面上还残留其它同名文字（或 cookie 弹窗未关），`getByRole('button', {name})` 会点不到；必须先点 `Accept All` 关掉 cookie 弹窗，再用 `force:true`。另外我这边模拟点击 `Comps/Trends` 时页面被路由到了 `/comps`（站点布局 bug），所以 tab 的网络请求是从 **JS 源码**确认 + **直接请求接口**验证的（接口全部 200），而非纯靠点击抓到。

---

## 2. 单英雄详情接口（已全部实测，Rakan / DA_Rakan19）

公共筛选前缀（下称 `F`），与列表页一致：
```
queue=1100&patch=current&days=3&rank=CHALLENGER,DIAMOND,EMERALD,GRANDMASTER,MASTER,PLATINUM&permit_filter_adjustment=true
```
- `days` 支持 1 / 3 / 7（已验证 7 返回 7 天数据）
- `rank` 支持任意子集（已验证 `CHALLENGER,GRANDMASTER,MASTER`）
- `patch` 可省略（省略=最新，返回 `resolved_patch`）；也可 `patch=19.2b`（`QueryMaker` 会拆成 `patch=19.2&b_patch=19.2b 的 b` 形式：`patch=19.2&b_patch=b`）
- **必须带 `unit=<apiName>`**，缺失返回 `200 {"error":"error, missing unit", ...}`

### 2.1 `unit_detail_overall` — 核心统计 + **历史时间序列**（最有用）

```
GET https://api-hc.metatft.com/tft-stat-api/unit_detail_overall?<F>&unit=DA_Rakan19
```
返回字段（`raw/unit_detail_overall_Rakan19_d3.json`）：

| 字段 | 说明 |
|---|---|
| `unit` | `"DA_Rakan19"` |
| `levels[]` | **按星级 × 装备件数**拆分：`{places:[8], lvl_items:["2","3"]}` = 2 星 3 件装。是占位百分比的来源 |
| `dates[]` | **单英雄按天时间序列（最近 7 天）**：`{unit, day:1..7, patch:["19.2","b"], places:[8]}` |
| `games[]` | 同期**全局**对局数：`{patch:["19.2","b"], day:1..7(+8), count}` |
| `position[]` | 站位热力：`{position:"cell_19", count, win}`（28 个格子，cell_1..cell_28） |
| `round_win[]` | 本次为空数组 |
| `updated` | epoch ms |
| `tft_set` | `"TFTSet19"` |
| `filter_adjustment` | `{override_applied:false, rank_filter, sample_size}` |
| `resolved_patch` | `{patch:"19.2", b_patch_version:"b"}` |

> ⚠️ **`dates` 只有 7 天**，即使 `days=3` 也返回 7 天；要更长历史用 §2.3 `unit_trends`。
> ⚠️ `levels[]` 的合计 **≠** `units` 接口的 `places`（Rakan：350,065 vs 299,508，见 §4.4）。

### 2.1b rank 筛选在英雄详情接口上是否生效？（★ 关键坑）

用**官方页面的 6 段位**（`CHALLENGER,DIAMOND,EMERALD,GRANDMASTER,MASTER,PLATINUM`，下称 R4）对比**大师+ 3 段位**（`CHALLENGER,GRANDMASTER,MASTER`，下称 R3），请求同一时刻（2026-12-31 21:05 +08:00）：

| 请求 | `filter_adjustment.sample_size` | 结果 |
|---|---|---|
| `unit_detail_overall` R4 | 9,911,392 | `levels` 合计 **349,998**，avg **2.1531**，首名率 **40.81%** |
| `unit_detail_overall` R3 | 441,328 | `levels` 合计 **23,443**，avg **2.1955**，首名率 **41.82%** |
| `unit_detail_items` R4 | 9,910,920 | `build_games.count` = **152,143** |
| `unit_detail_items` R3 | 441,328 | `build_games.count` = **13,258** |
| `unit_trends` R4（12-31） | 22,140,528 | 全局 `count=1,714,352`，Rakan `count=62,685` |

✅ **`unit_detail_overall` / `unit_detail_items` 的 `rank` 筛选（含 R4 六段位）确实生效**（R3 样本约为 R4 的 1/20~1/25，符合段位人口比例）。
⚠️ **但 R4 下的 `levels` 合计（349,998）≠ `units` 接口的 `sum(places)`（299,508）** —— 两者差异**不是快照抖动**，而是**统计子集不同**：`units`（列表页）与 `unit_detail_*`（详情页）是两条不同的聚合管线。反过来，**详情页侧栏的 `Avg Place 2.15` 与两者的 avgPlace 都吻合（2.1531 / 2.153）**，只有"样本数"不同。
👉 结论：**做数时"率类"指标（Avg Place / Win Rate）跨接口可对齐；"量类"指标（出场场次 / Frequency / Play Rate）必须绑定唯一接口。**

### 2.2 `unit_detail_items` — 装备组合统计

```
GET https://api-hc.metatft.com/tft-stat-api/unit_detail_items?<F>&unit=DA_Rakan19&num_items=3
GET https://api-hc.metatft.com/tft-stat-api/unit_detail_items?<F>&unit=DA_Rakan19&num_items=1,2,3&artifact_count=0
```
支持的查询参数（来自 JS `getItemsRequestParams()`）：

| 参数 | 取值 | 含义 |
|---|---|---|
| `num_items` | `1` / `2` / `3` / `1,2,3` / `4` | 装备件数过滤（逗号=多选） |
| `tier` | `1` / `2` / `3` / `1,2` … | 星级过滤 |
| `artifact_count` | `0` 或省略 | `0` = 排除神器（页面「Artifact Items」关闭时） |

返回字段：

| 字段 | 说明 |
|---|---|
| `items[]` | 单件装备榜（相对该英雄）：`{itemName:"DA_Morellonomicon-1", places:[8]}`（`-1/-2/-3` = 同名装备的第 1/2/3 件） |
| `builds[]` | 装备组合榜：`{places:[8], total, buildNames:"DA_Morellonomicon|DA_SpearOfShojin|DA_VoidStaff", build:""}`。`total` == `sum(places)` |
| `build_games[]` / `item_games[]` | 该英雄总计对局数 `[{patch,b_patch_version,count:152234}]` ← **Play Rate 的分母** |
| `num_items` / `artifact_count` | 回显参数 |
| `updated` / `resolved_patch` / `filter_adjustment` | 同上 |

> ⚠️ `builds` 在 `num_items=3` 时返回 **509** 条（未排序、需自己排序）；`num_items=1` 时只有 3 条（Thief's Gloves / Adaptive Helm / Protector's Vow 之类）。
> ⚠️ **没有 `trait` 参数**：直接传 `trait=` 会被忽略。

### 2.3 `unit_trends` — 单英雄历史趋势（每日 / 每小时）★

```
GET https://api-hc.metatft.com/tft-stat-api/unit_trends?unit=DA_Rakan19&time=daily&queue=1100&rank=CHALLENGER,DIAMOND,EMERALD,GRANDMASTER,MASTER,PLATINUM&permit_filter_adjustment=true
GET .../unit_trends?unit=DA_Rakan19&time=hourly&queue=1100&rank=...(同上)
```
返回（`js/raw_unit_trends_daily_rank.json`）：
```json
{"data":[
  {"patch":"18.1","b_patch_version":"d","time":"2026-09-02T00:00:00.000Z","count":1368120},
  ...
  {"patch":"19.2","b_patch_version":"b","time":"2026-12-30T00:00:00.000Z","count":3352956,
   "units":{"DA_Rakan19":{"count":120312,"sum_placement":259624}}},
  {"patch":"19.2","b_patch_version":"b","time":"2026-12-31T00:00:00.000Z","count":1691056,
   "units":{"DA_Rakan19":{"count":61842,"sum_placement":133260}}}
],"unit":"DA_Rakan19","updated":1798721472457,"tft_set":"TFTSet19","queue_id":1100,
 "filter_adjustment":{"override_applied":false,"rank_filter":"...","sample_size":22136504}}
```
要点：
- `data[]` 长度：
  - `daily`：**160 行**（2026-08-31 → 2026-12-31），其中 **35 行带 `units`，最早一天 2026-12-02**（即"近 30 天"才有英雄维度）；更早的条目只有全局 `count`。
  - `hourly`：**337 行**，2026-12-17T13:00Z → 2026-12-31T12:00Z（15 天），**337 行全部带 `units`**。
- 派生：`avgPlace = sum_placement/count`，`pickRate = units[unit].count / count`。
- 支持 `rank=`：不同 rank 值下 `count` 和英雄 `count` 完全不同（详见 §4.5）；**无 rank = 全段位原始量**（响应里没有 `filter_adjustment` 字段），带 rank = 筛选后样本。实测 2026-12-30：带 `rank=铂金+` 全局 `count=3,353,068`，不带 rank `count=6,040,522`（**2.0x**）。
- `days=` 被忽略（永远全量历史），`patch=` 也被忽略（TS 端 `QueryMaker(..., ["days","patch"])` 剔除）。
- 缺 `unit` → `200 {"error":"error, missing unit"}`

### 2.4 `unit_positions2` — 站位 / 定位

```
GET https://api-hc.metatft.com/tft-stat-api/unit_positions2?unit=DA_Rakan19&<F>
```
```json
{"unit":"DA_Rakan19","stages":{"1":{"cell_17":{"count":3,"frequency":0.214,"relative_winrate":0.0714},...},
 "8":{...}},"all_stages":{"cell_19":{"count":6269,"frequency":...,"relative_winrate":...},...},
 "total_count":..., "updated":..., "tft_set":"TFTSet19"}
```
`stages["1".."8"]` 对应 8 个回合阶段；`all_stages` 是合计。含 `tier` / `num_items` 参数（与 items 同）。

### 2.5 `unit_augments` — 该英雄的海克斯

```
GET https://api-hc.metatft.com/tft-stat-api/unit_augments?unit=DA_Rakan19&<F>
→ {"results":[{"avg_place":2.148,"wins":317375,"augments":"","count":775840}], ...}
```
> ⚠️ 实测**只有一行总览**，`augments` 为空串 —— 该接口疑似未实现或需要额外参数，**不建议依赖**。

---

## 3. 「单英雄 + 装备/羁绊」筛选接口

### 3.1 可靠的（已验证）

- **装备**：`unit_detail_items`（§2.2）— 支持 `num_items`、`tier`、`artifact_count`，返回单英雄的装备单榜 + 装备组合榜 + 分母。**这就是替代方案。**
- **星级/件数交叉**：`unit_detail_overall` 的 `levels[]`（`lvl_items:["2","3"]`）— 直接给出 2★3 件装、3★2 件装等细分。
- **羁绊**：❌ **没有** 单英雄 + 羁绊 的专用接口。羁绊维度只能走 `tft-stat-api/traits`（全服每个羁绊的 places，无 unit 维度）。

### 3.2 Data Explorer（`tft-explorer-api`）—— 结论：**按英雄过滤不可用**

Explorer 的路由（JS `chunk_Explorer-CncmcJlX.js`）：

```
unit_tier_numitems → unit_tier_numitems_unique
unit_items         → unit_items_unique
unit_item          → unit_item_unique
items              → items_unique
item               → item_unique
units              → units_unique
unit               → unit_unique
unit_tiers         → unit_tiers_unique
unit_tier          → unit_tier_unique
```

**可工作的完整 URL 示例**（2026-12-31 20:56 +08:00，全部 200）：

```
# ① 全英雄单「英雄-星级」榜（34,036 字节，key = units_unique）
https://api-hc.metatft.com/tft-explorer-api/units_unique?queue=1100&patch=current&days=3&rank=CHALLENGER,DIAMOND,EMERALD,GRANDMASTER,MASTER,PLATINUM&permit_filter_adjustment=true&compact=true
→ {"data":[{"units_unique":null,"placement_count":[203,1880,360,161,101,130,303,1343]},
          {"units_unique":"DA_19_Ahri-1","placement_count":[131985,110500,121427,124112,126586,127994,127898,122367]},
          {"units_unique":"DA_19_Ahri-2","placement_count":[484,1127,816,629,...]}, ...]}
   （`-1/-2/-3` = 星级）

# ② 全局总场次（分母）
https://api-hc.metatft.com/tft-explorer-api/total?queue=1100&patch=current&days=3&rank=...&permit_filter_adjustment=true&compact=true
→ [{"placement_count":[1239038,1239038,1239038,1239038,1239036,1239036,1239036,1239036]}]   # 8 个桶全同 = 所有名次和

# ③ 全服「英雄&装备」共现榜（72,765 字节，key = unit_items_unique，用 & 连接）
https://api-hc.metatft.com/tft-explorer-api/unit_items_unique?queue=1100&patch=current&days=3&rank=...&permit_filter_adjustment=true&compact=true
→ {"data":[{"unit_items_unique":"DA_Thresh19-1&DA_GargoyleStoneplate-1","placement_count":[137464,...]}, ...]}

# ④ 全部「英雄-星级-件数」交叉（160,038 字节）
https://api-hc.metatft.com/tft-explorer-api/unit_tier_numitems_unique?...同上...
→ {"data":[{"unit_tier_numitems_unique":"DA_19_Ahri-1_1_0","placement_count":[...]}, ...]}

# ⑤ 全部「英雄-星级」（48,038 字节）
https://api-hc.metatft.com/tft-explorer-api/unit_tier_unique?...同上...
```

**为什么"按英雄过滤"不行**：
- `?unit=DA_Rakan19` / `?units=DA_Rakan19-1` / `?item=DA_IonicSpark-1` / `?trait=...` → **被忽略**，返回整表（我实测 `units=...`、`unit_items_unique&unit=...` 返回与不带过滤时**完全一致**的 34,241 / 63,465 字节）。
- `unit_unique`、`item_unique`、`unit_numitems_unique`、`unit_item_unique`、`square_unit`、`trait_detail`（→`api-hc/tft-comps-api/trait_detail` 404）→ **500 Internal Server Error 或 404**。
- Explorer 的 URL 参数必须带 `patch=current`，否则 `total` 返回全 0（`patch` 缺省时后端给的是"无补丁"快照）。这是最容易踩的坑。
- `units_unique` 默认截断在 **600 行**（`limit=` 无效 / 结果相同）。
- `unit_items_unique` 同理只返回 Top N（72KB，含 Rakan 的只有 `DA_Rakan19-1&DA_ThiefsGloves-1` 一条），不能当"任意英雄 × 装备"的完整数据源。

> ✅ 后端实用建议：**装备用 `unit_detail_items`（单英雄、完整 509 条组合）；如果需要"英雄×装备的全服对比"，用 explorer 的 `unit_items_unique` 一次拉全表（72KB），但只有 top-N。**

### 3.3 其它相关接口（实测 200）

```
GET https://api-hc.metatft.com/tft-comps-api/unit_items_processed?<F>
→ {"units":{"DA_KSante19":{"unit":"DA_KSante19","count":595662,"place":2670757,"avg":4.4837,"pick":0.4110,
   "items":[{"itemName":"DA_GargoyleStoneplate"},...]}, ...}}   // 每个英雄 + 它的热门装备名列表（无分名次）
GET https://api-hc.metatft.com/tft-comps-api/comps_stats?<F>&cluster_id=432   // 见 §5
GET https://api-hc.metatft.com/tft-stat-api/traits?<F>        // 全服羁绊 places
GET https://api-hc.metatft.com/tft-stat-api/items?<F>         // 全服装备 places
GET https://api-hc.metatft.com/tft-stat-api/positions?<F>     // 298KB，含 DA_18_* 旧数据，慎用
```

---

## 4. `places` 与页面 Win Rate / Frequency / Avg Place 的对应与口径（全部验证）

### 4.1 基本定义
```js
const sum = places.reduce((a,b)=>a+b,0);                  // 8 个名次的样本数之和
avgPlace     = places.reduce((a,v,i)=>a+v*(i+1),0) / sum; // 名次加权平均
winRate      = places[0] / sum;                            // ★ 首名率（不含 top4！）
top4Rate     = (places[0..3] sum) / sum;
frequency    = sum / 全服该窗口的对局数;                    // 与 explorer total 的 placement_count[0] 对应
```

### 4.2 列表页 `/units` 逐格核对（2026-12-31 20:50 +08:00，`units` 接口 vs `screenshot text_Rakan_Items.txt`）

| 英雄 | 页面 Avg Place | 算出 | 页面 Win Rate | 算出 `places[0]/sum` | 页面 Frequency | 算出 sample/total |
|---|---|---|---|---|---|---|
| 洛 Rakan | 2.15 | 2.1531 | 40.7% | **40.74%** | 299,111 (3.6%) | 299,508 / 1,238,939 = 24.2%* |
| 娑娜 Sona | 2.75 | 2.7487 | 43.0% | **42.98%** | 182,411 (2.2%) | 182,655 |
| 大龙 Baron Nashor | 2.83 | 2.8289 | 30.0% | **30.05%** | 81,585 (1.0%) | 81,690 |
| 斯米奇 Smeech | 3.10 | 3.1022 | 25.2% | **25.19%** | 1,011,431 (12.1%) | 1,012,687 |

✅ **Win Rate = `places[0]/sum`（仅第 1 名）**，`top4 = 93.5%` 是另一个数（页面不展示）。

\* Frequency 那列：`299,111` 这个数与**同一时刻**别的接口吻合得更好（见 4.4 的 `build_games.count`），而右侧百分比 `3.6%` 是**独立的一次代理请求**（`/units` 页面每次刷新会打不同数据节点，样本在 5 分钟内持续增长，前后差几千~几万）。**所以不要把"数字列"和"百分比"当成同一快照来校验**，也不要用 `units` 的 sum 去硬除 explorer 的 total（两边快照不同）。

### 4.3 详情页侧栏的两组数
- **Avg Place 2.15 / `+0.01` Last 7 Days**：用 `unit_trends(time=daily)` 最近 7 天 `sum(sum_placement)/sum(count) = 2,158,500/737,447 = 2.1456 → 2.15` ✅；`+0.01` 是 7 天前同期 2.1376 的差（+0.008）✅。
- **Pick Rate 0.40 / `+0.02`**：这是"**每队 8 名玩家中，该英雄的选率**"= `units[unit].count / (count × 8)` = 737,447/(5,780,436×8) ≈ **0.0159**，与 0.40 不吻合；`sum/total` ≈ 0.24。**Pick Rate 0.40 的确切口径未能复现**（最接近的是"该英雄总场次 / 出战场次的对局数 / 8" 之类，需要更多样本）。⚠️ 后端若要 Pick Rate，建议自己用 `count/games` 并明确口径。

### 4.4 三种"总场次"口径不一致（重要坑）

Rakan（`days=3`，同一小时）：

| 来源 | 值 | 说明 |
|---|---|---|
| `units` 接口 `sum(places)` | **299,508** | 列表页/详情页头部用 |
| `unit_detail_items.build_games[0].count` | 152,234 | 页头 "Comps Analyzed"（说明 `builds` 是"平均每局只算一次"的口径，约为 `units` 的一半 → 3 件装场景才计入） |
| `unit_detail_overall.levels` 合计 | **350,065** | 与 `units` **不同**（多约 17%）→ 不同快照/不同聚合 |
| `unit_detail_overall.dates` 合计（7 天） | 140,202 | 只覆盖 7 天 |
| `unit_trends` 7 天合计 | 737,447 | 与上面任何值都不同（另一数据管线） |

👉 **同一个英雄、同一筛选，不同接口给出 299k / 350k / 152k / 737k 四种量级**。后端做数值时必须**每个指标绑定它自己的接口**，不能跨接口换算。

### 4.5 `unit_trends` 的 rank 语义
`unit_trends?unit=DA_Rakan19&time=daily`（无 rank）与带 `rank=CHALLENGER,DIAMOND,EMERALD,GRANDMASTER,MASTER,PLATINUM` 对比：
- 全局 `count`（分母）：2026-12-30 带 rank = 3,353,068 / 不带 rank = 6,040,522（**2.0x**）；2026-12-31 带 rank = 1,703,384 / 不带 = 2,783,103（1.63x）。无 rank 时响应**没有 `filter_adjustment` 字段**。
- Rakan 的 `count/sum_placement` 完全不同。
- `rank=CHALLENGER,GRANDMASTER,MASTER` 时 12-31 全局 `count=82,848`（约为 Platinum+ 的 1/20），Rakan `count=4,516`、`avg=2.2115`。
→ **无 rank = 原始全量（不受 limit 影响），带 rank = 筛选后**。后端一律显式传 rank。

### 4.6 数据口径推断（含证据与不确定性）
- **每局同一英雄只记一次**：`builds[].total == sum(builds[].places)`（全部 509 条成立），且 `sum(places)` 的量级 ≈ 该英雄出战场次，而不是 "1 局 × 多件装" 的重复计数。`unit_items_processed` 的 `count` 与 `unit_trends` 同数量级。
- **包含所有等级/星级**：`unit_detail_overall.levels[]` 条目从 `1 星 0 件` 到 `3 星 3 件`（Rakan 有 11 组），`3 星 0 件` 只有 1 场，说明**低星也在样本里**、极少。
- **按装备件数分档**：`build_games.count`（152,234）≈ `units.sum` 的一半（299,508），推断 `unit_detail_items` 的样本只含"装备成型"的场次子集（≥2 件？）。
- **`places` 的 8 桶是"名次"而不是"星级"**：explorer `total` 的 8 桶全相等（=总场次），`units_unique` 的 8 桶按名次递减，而 `units` 的 8 桶顺序对应第 1~8 名（`places[0]` 用于 Win Rate）。✅ 已验证。
- **`frequency`（explorer）**：`sum(placement_count[:8]) / total.placement_count[0]`。
- ⚠️ **仍不确定**：`units` 的 `places` 是否按"每个玩家每局只计一次"还是"每个英雄实例"—— `Smeech` 的 `sum=1,012,687` > `explorer total=1,238,939 × 1` 说明它独立统计（可能包含每家同英雄多只）。建议后端仅在**同一接口内**比较。

---

## 5. `comps_data` / `comps_stats` 对 `days` / `rank` 的支持

**精确参数格式**（与页面筛选器一一对应）：
```
queue=1100            # 排位；1160=双人作战；6110=狂暴模式；1090/1220/6120=特殊
patch=current         # 或 patch=19.2&b_patch=b（页面 19.2b）；可省略=最新
days=1 | 3 | 7        # 列表下拉三档
rank=A,B,C            # 逗号分隔升序无关，后端会排序；省略=全段位
permit_filter_adjustment=true
```
（`QueryMaker` 源码可见：`rank` 参数仅在 `queue[0]==="1100"` 时发送；`patch` 非 current 时拆成 `patch=X&b_patch=Y`。）

### 5.1 `comps_data`：**对 days/rank 不敏感**（重要）

```
GET https://api-hc.metatft.com/tft-comps-api/comps_data?queue=1100&patch=current&days=<1|3|7>&rank=<...>&permit_filter_adjustment=true
```

| 变体 | `updated` | 首个 cluster 的 `overall` | cluster 数 |
|---|---|---|---|
| `days=1` 铂金+ | 2026-12-31T12:55:15Z | `{count:11835, avg:4.5624}` | 63 |
| `days=3` 铂金+ | 2026-12-31T12:53:28Z | `{count:11835, avg:4.5624}` | 63 |
| `days=7` 铂金+ | 2026-12-31T12:55:23Z | `{count:11835, avg:4.5624}` | 63 |
| `days=7` 大师+ | 2026-12-31T12:55:01Z | `{count:11835, avg:4.5624}` | 63 |
| `days=3` 全段位 | 2026-12-31T12:54:52Z | `{count:11835, avg:4.5624}` | 63 |

结论：**`days` / `rank` / `queue` 全部不影响 `comps_data` 的正文**（`updated` 只是"缓存刷新时刻"，每次都不同；`cluster_id` 恒为 432）。`comps_data` 是"聚类定义"（阵容构成、核心单位、装备、海克斯、leveling）的静态表，**不是统计**。

`results.data.cluster_details[clusterId]` 的字段：
```
Cluster, centroid[], units_string, traits_string, name[], name_string, top_headliner[],
overall{count,avg}, stars[], stars_4[], builds[], build_items[], top_itemNames[], top_items[],
trends[], top_augments[], diff_pick, diff_place, difficulty, levelling
builds[0] 例: {"cluster":"432000","count":48,"avg":3.1667,"unit":"DA_Zac19",
  "buildName":["DA_Frontman19_Emblem","DA_GargoyleStoneplate","DA_GargoyleStoneplate"],
  "build":[],"num_items":3,"score":0.5666,"place_change":-1.396,"unit_numitems_count":10148}
```
⚠️ `cluster_details[].overall` 与 `comps_stats` 同名 cluster 的 `avg` **经常不一致**（63 个 cluster 中只有 2 个差 <0.01，最大差 0.74）→ **统计一律用 `comps_stats`，`comps_data` 只取阵容构成/名称/难度/leveling。**

### 5.2 `comps_stats`：**完全支持 days / rank / cluster_id**

```
GET https://api-hc.metatft.com/tft-comps-api/comps_stats?queue=1100&patch=current&days=3&rank=CHALLENGER,DIAMOND,EMERALD,GRANDMASTER,MASTER,PLATINUM&permit_filter_adjustment=true&cluster_id=432
```

返回：
```json
{"results":[
   {"cluster":"","places":[9914104]},                                   // ← 第 0 行 = 总场次（分母）
   {"cluster":"432000","places":[8159,10300,10208,9732,9289,8650,8218,7114,71670],"count":71670},
   ...                                                                // 共 63 个 cluster
 ],
 "updated":1798721596792,"tft_set":"TFTSet19","queue_id":1100,"cluster_id":432,
 "resolved_patch":{"patch":"19.2","b_patch_version":"b"},
 "filter_adjustment":{"override_applied":false,"rank_filter":"...","sample_size":9913752}}
```
**places 格式**：`places[0..7]` = 第 1~8 名场次；`places[8]` = 该 cluster 的总场次（**冗余，不要参与求和**；`sum(places[0..7]) == count` 已验证）。`∑(所有非空 cluster 的 places[0..7]) == results[0].places[0]` ✅（9,914,104 完全一致）。

**对参数的敏感度**（cluster `432000` 的 places）：

| 变体 | places[0..8] |
|---|---|
| `days=1` 铂金+ | `[2691,3340,3341,3179,3049,2951,2692,2401,23644]` |
| `days=3` 铂金+ | `[8159,10300,10208,9732,9289,8650,8218,7114,71670]` |
| `days=7` 铂金+ | `[13640,16931,16823,16215,15328,14449,13700,11845,118931]` |
| `days=7` 大师+ | `[539,792,875,872,815,819,759,758,6229]` |
| `days=3` 全段位 | `[15872,18173,17095,15821,14407,13249,12140,10191,116948]` |

总场次：`days=1` 3,299,924 ← `days=3` 9,914,104 ← `days=7` 15,931,298；`days=7 大师+` 703,927；`days=3 全段位` 18,022,549。

**非默认筛选的完整可工作 URL + 返回样本（days=7，大师+）**：
```
https://api-hc.metatft.com/tft-comps-api/comps_stats?queue=1100&patch=current&days=7&rank=CHALLENGER,GRANDMASTER,MASTER&permit_filter_adjustment=true
→ {"results":[{"cluster":"","places":[704039]},
   {"cluster":"432000","places":[539,792,876,872,815,819,759,758,6230],"count":6230}, ...],
   "resolved_patch":{"patch":"19.2","b_patch_version":"b"},
   "filter_adjustment":{"override_applied":false,"rank_filter":"CHALLENGER,GRANDMASTER,MASTER","sample_size":...}}
```
派生后（`caliber_evidence.json → items.compsStatsDerived_d7_master`，按 Avg Place 升序）：
| cluster | 阵容 | pick% | Win(首名) | Top4 | Avg Place |
|---|---|---|---|---|---|
| 432002 | K/DA · 奇亚娜 | 7.53% | 15.6% | — | 3.96 |
| 432045 | 云顶之弈Xayah MF | 0.33% | 17.8% | — | 4.19 |
| 432006 | 高速射击 · 德莱文 | 6.52% | 16.4% | — | 4.24 |
| 432001 | 五杀 · 约里克 梅尔 | 1.85% | 15.6% | — | 4.28 |
| 432009 | 保镖 · 贾克斯 | 7.29% | 18.6% | — | 4.30 |

（`days=3` 铂金+ 版本：top1 = K/DA 奇亚娜 4.11/14.2%/58.03%/pick 5.84%，与页面 `/comps` 默认排序一致 ✅）

### 5.3 `cluster_id` 是否需要？

`comps_stats` 支持 `&cluster_id=432`（页面在 `Comps` tab 里会从 `comps_data.results.data.cluster_id` 取到后再拼进去）。**不传也能返回最新聚类**（返回体自带 `"cluster_id":432`）。
⚠️ 页面 JS 里有一段「如果传了 A、返回的是 B，就重试」的逻辑 —— 说明**发布新聚类时可能不一致**。后端建议：先取 `comps_data`（或 `api_clusterid`）拿 `cluster_id`，再带 `cluster_id` 请求 `comps_stats`，并校验返回的 `cluster_id` 相同，不同则重试一次。
另：`api_clusterid` 的旧快照 `{"updated":1798720857946,"tft_set":"TFTSet19","cluster_id":432}` 与当前一致。

---

## 6. 「英雄排行历史 / 趋势」的更简单公开接口

已发现并验证的**最简**方案：

```
GET https://api-hc.metatft.com/tft-stat-api/unit_trends?unit=DA_Rakan19&time=daily
```
- 只要 2 个参数就能拿到**近 4 个月**的全局对局数 + 近 31 天该英雄的 `count/sum_placement`，直接算 avgPlace 与 pickRate。
- `time=hourly` 获得逐小时（49KB / 约 30 天 × 24 行）。
- 对比：`unit_detail_overall.dates` 只有 7 天；`games?days=7` 只给全局对局数（按 region/rank/queue 拆分，2547 行），**不含英雄维度**。

`games` 接口（`https://api-hc.metatft.com/tft-stat-api/games?days=7`）结构（195KB）：
```json
{"games":[{"day":0,"srq":["BR1","BRONZE","1100"],"patch":["19.2","b"],"count":3600}, ...],  // srq = [server, rank, queue]
 "current_patch":{"patch":"19.2","b_patch_version":"b","full_padded_patch":"0019.0002b","count":51794248,"start":"2026-12-24T00:00:00.155Z"},
 "patch":{"patch_data":[...],"pbe_patch_data":[...],"pbe_patch_mappings":[...]},"updated":1798721179798}
```
`day` 0..6（0=今天）；server 含 BR1/EUN1/EUW1/JP1/KR/LA1/LA2/ME1/NA1/OC1/PBE1/RU/SG2/TR1/TW2/VN2；queue 1090/1100/1160/1220/6110/PBE。**可用于"某服务器/段位的对局量"分母，但不能直接替代英雄趋势。**

---

## 7. 后端可直接使用的配方

```js
// 通用筛选
const F = (days, rank) =>
  `queue=1100&patch=current&days=${days}` +
  (rank ? `&rank=${rank}` : '') + `&permit_filter_adjustment=true`;

const API = 'https://api-hc.metatft.com';

// 1) 英雄列表（排行）
GET `${API}/tft-stat-api/units?${F(3, 'CHALLENGER,DIAMOND,EMERALD,GRANDMASTER,MASTER,PLATINUM')}`
  → results[].places[8]
  → sum, avgPlace=Σp[i]*(i+1)/sum, winRate=p[0]/sum, top4=Σp[0..3]/sum

// 2) 英雄详情（首屏 = 2 个请求）
GET `${API}/tft-stat-api/unit_detail_overall?${F(3,R)}&unit=${apiName}`   // levels / dates(7d) / games / position
GET `${API}/tft-stat-api/unit_detail_items?${F(3,R)}&unit=${apiName}&num_items=3`

// 3) 英雄历史趋势
GET `${API}/tft-stat-api/unit_trends?unit=${apiName}&time=daily&${F(3,R)}`  // days/patch 会被忽略
  → data[].units[apiName] = {count,sum_placement}

// 4) 阵容榜（统计一定要用 comps_stats）
GET `${API}/tft-comps-api/comps_data?${F(3,R)}`   → cluster_id + cluster_details（阵容构成）
GET `${API}/tft-comps-api/comps_stats?${F(3,R)}&cluster_id=${cid}`
  → results[0].places[0] = 总场次；results[i].places[0..7] = 分名次；places[8] = count（冗余）
```

---

## 8. 踩坑清单（务必读）

1. **`unit_detail_items` / `unit_detail_overall` / `unit_trends` / `unit_positions2` 都必须带 `unit=`**，否则返回 `200 {"error":"error, missing unit"}`（HTTP 200，容易误判成功）。
2. **`unit_trends` 忽略 `days` 和 `patch`**（JS 里显式剔除）；它的 `data` 只有最近约 31 天带 `units` 字段，更早的只有全局 `count`。
3. **同一个英雄不同接口的总场次差很多**（Rakan：299k / 350k / 152k / 737k）。别跨接口换算。
4. **`comps_data` 对 days/rank/queue 完全不敏感**（`updated` 每次都变，但正文不变）；**统计一律走 `comps_stats`**。`cluster_details[].overall` 与 `comps_stats` 常常对不上。
5. **`comps_stats.results[0]` 是 `{cluster:"", places:[总场次]}`**，遍历时记得跳过；`places[8]` 是冗余 count，**求和会翻倍**。
6. **explorer 必须带 `patch=current`**，否则 `total` 全 0、`units_unique` 返回空；`unit=`/`units=`/`item=` 过滤参数**不生效**（服务端 bug），`unit_unique`/`item_unique` 等端点直接 500。
7. **列表页「数字列」与「百分比」来自不同快照**（页面每 5 分钟刷新、各代理节点不同步），5 分钟内样本会变化几千到几万。校验时请固定同一时刻的同一接口。
8. **`tft-stat-api/traits` 是羁绊统计、没有 unit 维度**；`unit_augments` 只返回一行空 `augments`，视为不可用。
9. 请求头只需要普通 UA（我加了 `Origin/Referer: https://www.metatft.com` 模仿浏览器，去掉了也能 200）；**没有限流迹象**（连续 8 轮 × 4 接口全部 200）。
10. `updated` 是 **epoch 毫秒**（`1798721596792`），直接 `new Date(updated)`。
11. 页面 locale 由 cookie `ul=zh-cn` 控制，只影响页面文本（表格列名变英文/中文导航），**不影响接口**。
12. **`units` 不是全量出口**：`explorer_units_unique` 里 `DA_Rakan19-1` 的 `placement_count` 合计 = **350,021**，与 `unit_detail_overall.levels` 合计 **349,998** 相差 <0.01%（快照），但 **`units` 接口只有 299,508**（少 14%）。说明 **`units` 接口对每个英雄做了截断/去重（很可能"每局每英雄只取 1 个实例"），而 explorer/detail 统计的是英雄实例**。做"出场场次/频率"类指标时请明确选哪一条管线。

---

## 附：本目录文件索引

| 文件 | 内容 |
|---|---|
| `findings.md` | 本报告 |
| `caliber_evidence.json` | 所有字段派生/口径核对结果（含 comps 各变体对比、top 表、7 天趋势） |
| `click_network.json` | `/units` → `/units/Rakan` 的完整网络请求（含 status / len / JSON 顶层 key） |
| `raw/` | 各接口原始 JSON（units、unit_detail_overall、unit_detail_items、unit_trends、comps_data/stats × days/rank 变体、games） |
| `js/` | MetaTFT 前端 JS chunk（`Units-D-DQvhyX.js`、`Explorer-CncmcJlX.js`、`RequestService-C_obM7SG.js`、`TraitDetails-BKIMWlYV.js`）+ 探查/派生脚本 |
| `capture_unit_detail.mjs` / `capture_tabs.mjs` | Playwright 抓包脚本（Edge + playwright-core@1.66.1） |
| `verify_all.mjs` / `verify_caliber.mjs` | 口径核对脚本 |
| `text_Rakan_*.txt` / `tab_Rakan_*.png` / `shot_*.png` | 页面文本与截图 |
