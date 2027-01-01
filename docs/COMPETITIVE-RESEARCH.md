# 云顶之弈辅助软件竞品调研与「弈势」功能整合记录

调研日期：2027-01-01（当前赛季：第 19 赛季，数据快照 19.2b）。目标：找出与「弈势」定位相同的云顶之弈实时数据 / 阵容辅助软件，识别用户好评较多的独特功能，并选出能在现有离线优先架构、MetaTFT 公开聚合数据和 Android/PWA 双端能力内可靠落地的部分。

> 调研边界：以下信息来自公开网站、GitHub 仓库、应用商店页面与 NGA 帖子；未做大规模应用商店抓取或量化评分。用户评价是定性样本（例如“好用”“终于上铂金”），不代表全量用户统计。App Store / 腾讯应用宝页面的功能描述属于开发者自述，用于识别功能，不等同于独立好评。

## 1. 竞品概览

| 产品 | 形态 / 定位 | 公开可见的受好评或差异化功能 | 来源 |
|---|---|---|---|
| **Tactician's Forge** | Web + 原生 Android；无账号、无广告、无跟踪的 TFT 助手 | 阵容库；**Team Builder**：从全英雄池拖入棋盘、升星、每人最多 3 件装备，**实时计算羁绊与档位**；**本机保存**、分享链接、**导入导出 Team Planner 阵容码**；**Comp Finder**：输入手里已有的英雄、装备、海克斯、羁绊，返回最合适的阵容并展示理由；全站搜索；本机收藏 | [GitHub README](https://github.com/JSGamingggg/Tactician-s-Forge) |
| **DataTFT**（国内大数据站） | Web 数据检索 + 羁绊模拟器；国内速度、中文搜索 | **羁绊天梯模拟器**：左键选必需英雄、右键禁用，特殊棋子多羁绊、**纹章多选/反选**，可设人口与高费卡数量；结果页给**阵容码、C 位/T 位装备简推**；中文拼音/外号搜索、保存检索条件、**模拟器导入导出阵容代码** | [NGA：S18 羁绊天梯](https://ngabbs.com/read.php?tid=47327716)、[NGA：DataTFT 大数据检索器](https://ngabbs.com/read.php?tid=42182422) |
| **TFTForge.gg** | 独立 TFT Team Builder / 攻略站 | 可视化棋盘规划：前后排、给 C 位配装备、**实时追踪激活羁绊**，生成可分享的攻略卡片（含羁绊、核心英雄、推荐海克斯） | [PeerPush 介绍](https://peerpush.com/p/tftforgegg)、[VibeRank 介绍](https://viberank.dev/apps/TFTForge.gg) |
| **TFT 云顶工具箱**（iOS） | 国内付费工具箱，打“永久无广告、极速、全赛季” | 用户评论明确提到要“**编辑保存阵容**”；产品页强调“**智能阵容推荐：模拟站位直观呈现**”；另一条评论称使用后升到铂金，但同时吐槽广告多/部分赛季数据不全。说明“无广告 + 自己的阵容能保存 + 站位可视化”是强需求 | [App Store 页面](https://apps.apple.com/cn/app/%E4%BA%91%E9%A1%B6%E5%B7%A5%E5%85%B7%E7%AE%B1-for-%E4%BA%91%E9%A1%B6-%E9%87%91%E9%93%B2%E9%93%B2/id1550972092?l=en-GB) |
| **云顶攻略助手** | Android，手游攻略 + 数据 | “**模拟阵容站位：模拟排兵布阵，组成羁绊，创建属于自己的阵容**”；“**智能推荐：根据场上英雄和装备匹配合适阵容**”；手游悬浮窗、外服战绩/排行。评论里有用户称“终于爬出黄金，上了铂金”，也有广告干扰的吐槽 | [腾讯应用宝页面](https://sj.qq.com/appdetail/cloud.miplus.tft) |
| **MetaTFT** | Web / Overwolf / 移动端实时数据与阵容 | 阵容详情按 Units/Items 拆分，**Items 页可点装备看该阵容内最佳携带者**；各英雄按星级与装备统计；对局内 Overlay 与个人数据 | [MetaTFT 官方 App 指南](https://www.metatft.com/guides/how-to-use-the-metatft-app)、功能矩阵对照 [TFTSense Comparison](https://tftsense.gg/comparison/) |
| **Blitz / TFTSense / Mobalytics Plus** | 对局内实时教练 / Overlay | 自动识别商店并选阵容、读出已持纹章并调整路线、在游戏里画出建议站位、看对手棋盘/大厅侦察；Mobalytics Plus 有“**Saved Team Comps Library** / 导入 Overlay” | [TFTSense 对比表](https://tftsense.gg/comparison/)、[Mobalytics Plus](https://mobalytics.gg/tft/glp/plus) |
| **HexCall** | Web 阵容探索 / Build Advisor | 可筛选当前强势阵容、**对比两套阵容**、**从已有装备规划阵容**；免费、对局内只做钉选参考 | [GitHub README](https://github.com/buinguyenbaokhanh/hexcall) |
| **Team Builder: Comps for TFT** | iOS 阵容/棋盘 App | 最终站位、分阶段升级指南、前期/中期棋盘、推荐海克斯与装备；平均名次/前四率/登顶率等指标 | [App Store 页面](https://apps.apple.com/eg/app/team-builder-comps-for-tft/id6752505303) |
| **HexForge Companion / TFT Premium** | macOS / Overwolf 对局内助手 | 读取屏幕中的海克斯与武器库并叠加评级、固定阵容悬浮面板、赛后复盘时间线 | [HexForge GitHub](https://github.com/hungp1601/TFT-Companion)、[Overwolf 页面](https://overwolf.com/app/tft_premium_team-tft_premium) |

## 2. 被反复提到、且有别于普通“胜率表”的功能

1. **可交互的阵容/站位板（而非只看攻略图）**：Tactician's Forge、TFTForge.gg、云顶工具箱、云顶攻略助手的用户或产品都强调“模拟站位、自己搭阵容、实时看羁绊”。App Store 与 NGA 评论表明用户不满足于固定攻略，想保存和调整自己的构筑。
2. **实时羁绊/档位反馈 + 纹章模拟**：Tactician's Forge 的 Team Builder 会随上阵英雄、星级和装备更新羁绊与档位；DataTFT 的“羁绊天梯”把纹章多选/反选、必需/禁用棋子、人口作为建队约束，结果页还给阵容码和 C/T 位装备建议。NGA 回复有“牛逼，好用”“这才是科学云顶”等直接好评。
3. **本机保存自己的阵容板**：Tactician's Forge 以“无需账号、无广告、无跟踪，收藏与阵容板只留本机”为卖点；云顶工具箱评论明确要求“编辑保存阵容”。这验证了在不登录前提下保护用户数据并允许反复调整的价值。
4. **可分享/可导入的阵容码或链接**：Tactician's Forge 支持链接分享与 Team Planner 码导入导出；DataTFT 支持阵容代码导入导出并直接用于游戏。用户不需要截图、文字描述即可复用一套构筑。
5. **“我手里这些牌/装备适合玩什么”的匹配器**：Tactician's Forge Comp Finder 按现有英雄、装备、海克斯、羁绊给候选并解释理由；HexCall Build Advisor 从已有装备出发；云顶攻略助手也以“根据场上英雄和装备智能匹配阵容”为主打。相比单向攻略，这显著降低新手选择成本。
6. **中文语境与“知道自己在看什么”**：DataTFT 主打国内访问速度、中文拼音/外号搜索、可保存检索条件；云顶工具箱以“干净无广告”为卖点。这提醒我们：中文、离线可用、本地数据可控是「弈势」已经具备并应继续强化的优势。

## 3. 取舍：本次真正整合进「弈势」的功能

### 3.1 已选：全新的「阵容工坊」（Team Planner）

- **4×7 六边形站位板**：从英雄库挑选当前赛季英雄逐格摆放；支持空位添加、点击已上阵英雄进行 **1–3 星切换、最多 3 件装备、移动/交换、移除**；最多 10 人口。
- **实时羁绊追踪（含纹章）**：每放一个英雄、换装或升星，立即重算所有羁绊人数、当前激活档位（铜/银/金/棱彩/独特）与下一档还差几人；纹章按对应羁绊额外 +1（例如“大触打击乐纹章”计作 1 名大触打击乐），并显示在羁绊明细里。
- **补羁绊建议**：对还差 1–2 人即可升档的羁绊，列出可加入的候选英雄（按费用与名称排序），点选即可加入第一个空位。
- **手牌匹配阵容**：根据当前上阵英雄（以及已激活羁绊）给当前 MetaTFT 阵容快照做匹配度排序，展示前 3 套、契合度、已有/缺失英雄与共同羁绊；一键载入候选阵容继续调整。算法与权重公开于 `public/js/planner-core.js`，无黑盒“AI 推荐”。
- **从现有阵容开始**：任何阵容详情页新增“在阵容工坊调整”，自动把该阵容的英雄（按角色/射程自动排前后排）、核心三件套、三星星级与阵容名载入，复制自 `comp.builds` / `comp.avgStars`，不额外编造数据。
- **本机保存与草稿**：阵容板保存在 `localStorage`（最多 20 套已保存 + 1 份草稿），不登录、不上传；支持载入、删除、重命名。
- **分享与中文站位码**：生成 `YS1-<校验位>-<base64url>` 紧凑中文站位码（含版本、校验和、名称、英雄、星级、站位、装备），支持复制、导入、深链 `#/planner/code/<code>` 打开；不能解析或被篡改时给出明确中文错误，不会污染本机阵容板。
- **分享摘要**：可一键复制中文文本摘要（阵容名、英雄+星级+装备、激活羁绊、匹配来源），供微信/QQ 粘贴。

### 3.2 未纳入本次范围（及原因）

| 功能 | 来源 | 为什么不纳入 |
|---|---|---|
| 对局内 Overlay / 自动识别商店、海克斯、纹章并实时选阵容 | TFTSense、Blitz、Mobalytics Plus、HexForge Companion、TFT Premium | 需要 Reading the game screen / 悬浮窗权限 / 对局进程或 Riot 官方数据接口；当前「弈势」定位是离线可用的对局外助手，且 Android 只申请 INTERNET / ACCESS_NETWORK_STATE，不扩权。 |
| 海克斯/强化符文评级与统计 | TFT Premium、HexForge、Tactician's Forge | 当前 MetaTFT 快照无 augment 统计；宁可暂缓，也不伪造或引入未经核实的数据。 |
| 玩家匹配历史 / 外服战绩 / 世界排行 | LoLChess、云顶攻略助手 | 需要 Riot 账号/OAuth 或额外服务端代理，会改变“无账号、本机数据、离线优先”的隐私模型与架构；不做范围外扩张。 |
| 对局后视频/时间线复盘、对手侦察 | TFT Premium、Mobalytics Plus | 依赖对局录像、客户端数据或官方接口，不适合当前的离线 PWA/APK。 |
| 攻略海报图片导出 | TFTForge.gg | 可做的轻量替代是中文文本摘要 + 站位码；生成图片增加 Canvas 维护成本与可访问性风险，本次先不做。 |

## 4. 与现有产品的差异点

- **数据来源透明**：英雄/阵容/羁绊/装备全部来自仓库内 `data/catalog.json` 与当前 MetaTFT 快照；角色/羁绊/装备统计与「阵容工坊」的匹配算法都是本地确定性计算，无额外 AI 接口、无额外权限。
- **离线可用**：阵容工坊不请求网络；APK 与 PWA 均可使用；不登录、不上传。
- **中文与移动优先**：全部中文界面、面向触屏的抽屉与点击交互、导出码带校验和并支持深链；沿用「弈势」红米 K40 优先的响应式布局。

## 5. 来源链接（可点击）

- <https://github.com/JSGamingggg/Tactician-s-Forge>
- <https://ngabbs.com/read.php?tid=47327716>（DataTFT 羁绊天梯）
- <https://ngabbs.com/read.php?tid=42182422>（DataTFT 大数据检索器）
- <https://github.com/buinguyenbaokhanh/hexcall>
- <https://peerpush.com/p/tftforgegg>
- <https://viberank.dev/apps/TFTForge.gg>
- <https://apps.apple.com/cn/app/%E4%BA%91%E9%A1%B6%E5%B7%A5%E5%85%B7%E7%AE%B1-for-%E4%BA%91%E9%A1%B6-%E9%87%91%E9%93%B2%E9%93%B2/id1550972092?l=en-GB>
- <https://sj.qq.com/appdetail/cloud.miplus.tft>
- <https://www.metatft.com/guides/how-to-use-the-metatft-app>
- <https://tftsense.gg/comparison/>
- <https://mobalytics.gg/tft/glp/plus>
- <https://apps.apple.com/eg/app/team-builder-comps-for-tft/id6752505303>
- <https://github.com/hungp1601/TFT-Companion>
- <https://overwolf.com/app/tft_premium_team-tft_premium>
