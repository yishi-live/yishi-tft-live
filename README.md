# 弈势 · 云顶之弈实时数据

> 把版本，握在手里。  
> 一款**为手机而作**的云顶之弈实时数据应用：既有可安装 PWA，也有**真正的 Android APK 安装包**；英雄胜率、上分阵容、装备与羁绊、英雄对比，一屏掌握当前版本答案。优先适配 **红米 K40（393 × 873 CSS 像素，1080 × 2400 @ 2.75x）**，同时兼容 360–430px 主流手机与桌面浏览器。

**搜索关键词 / Keywords（SEO）**：云顶之弈 胜率 GitHub 开源 · 云顶之弈 胜率计算器 开源 GitHub · TFT winrate predictor · TFT assist GitHub open source · 云顶 胜率 模拟 · TFT winrate data · TFT 阵容模拟器 · 英雄联盟（League of Legends / LoL）云顶之弈英雄胜率、羁绊、装备与阵容工坊。弈势是独立开源的云顶之弈数据与阵容规划工具（非 Riot 官方产品）。  

![弈势首页](docs/screenshots/01-home.png)

**GitHub 组织仓库**：<https://github.com/yishi-live/yishi-tft-live>（GitHub Organization：`yishi-live`）  
**共同作者 / 共同维护者 / 组织所有者**：[566636665（黄智远）](https://github.com/566636665) 与 [gt33a](https://github.com/gt33a) 均为 `yishi-live` 组织 **owner（admin）**，也是项目共同作者与 CODEOWNERS 共同维护者。仓库已从个人名下迁入双方共同管理的组织，组织层面共同所有权已生效。详见 [AUTHORS.md](AUTHORS.md) 与 [.github/CODEOWNERS](.github/CODEOWNERS)。

> **当前 v1.2.7（versionCode 16）**：新增 **「我的 → 阵容工坊」** 与阵容详情「调整站位」入口——4×7 可交互站位板、升星、最多 3 件装备、**实时羁绊（含 22 枚纹章各 +1）**、补羁绊建议、**按手牌匹配最契合的前 3 套阵容**、本机保存/草稿、带校验位的中文 YS1 站位码与中文分享摘要。离线可用、无需登录、不上传。调研来源与取舍见 [docs/COMPETITIVE-RESEARCH.md](docs/COMPETITIVE-RESEARCH.md)。  
> **v1.2.7 新增功能**：①「我的」GitHub Star 引导卡；② 启动开屏更新提示（默认自动检查，含「下次不再提示」与安装/查看更新引导，可在「我的 → 应用更新」重新开启）；③ 阵容站位板改用 **英雄/装备拖拽池**（搜索、费用筛选，拖拽上阵/配装备，也支持点选后点目标格；移除旧的加号「添加英雄」按钮）；④ 站位板右上角 **横屏/竖屏切换**：APK 内使用原生屏幕方向桥，桌面/网页回退 Web API；横屏为英雄池居左 + 4×7 棋盘居右，下滑仍能看到羁绊、手牌匹配、我的阵容板；⑤ 0/10 人口徽标左移到标题旁，手机顶部左右图标水平内收。已在 v1.2.1 真机验证启动、我的页 Star 入口、阵容工坊横竖屏；planner E2E 25/25。  
> **v1.2.7 筛选入口显示修复**：横屏下英雄池的「筛选」按钮此前只显示滑块图标（文字被隐藏），难以找到；现横屏也始终显示 **“筛选”** 文字与图标（保留 44px 高度）。真机 v1.2.4 已通过 ADB 安装并在真机横屏/竖屏实测筛选面板；v1.2.7 未在真机安装（设备未连接）；v1.2.6 已通过 ADB 安装（未启动）；v1.2.5 已通过 ADB 安装并启动。  
> **v1.2.7 修复（独立复核 + 真机反馈）**：① Android 回环资源服务新增 **APK zip 直读**（`ZipFile`）并保留 `AssetManager` 回退；真机上出现的“资源不存在”404 页面（`assets.open("www/index.html")` 在鸿蒙/HarmonyOS 设备上返回失败）现可绕过，并在看门狗对话框显示实际失败资源/页面诊断；② 从阵容详情或分享码深链进入后编辑，刷新优先恢复草稿，只有显式点「重新载入原阵容/重新载入分享码」才回到原始内容；③ 羁绊档位严格按 CommunityDragon：`style 6=棱彩`、`style 4=独特`（7 心之钢等棱彩档位正常显示）；④ 已装备槽点击后真正**替换该槽**，满 3 件时也可直接更换；⑤ 发布 zip 内 `release-metadata.json` 不再包含 zip 自身哈希（消除自引用），新增 `scripts/verify-release-archive.py` 校验 zip 与 tag 树逐文件一致，重新构建 v1.2.7 的元数据/zip/Release 资产；v1.1.0 已撤回（Release/tag 删除）。  
> **此前版本继承**：v1.0.4 起已有「我的 → 检查更新」（读取 GitHub Releases、比较版本并展示更新说明与 APK 下载链接）；Android 页面由应用内 **127.0.0.1 回环 HTTP 服务**提供（**优先固定端口 47870**，占用时才回退随机端口），启动异常有原生提示与重试；PWA 修复了关键壳预缓存不完整导致空白页的问题。v1.0.4 整改还修正了旧版升级数据提示、启动 origin 重校验与机器生成发布元数据。  
> v1.0.1 是安全重发版本：v1.0.0 的测试签名密钥与口令已作废（旧 1.0.0 请卸载后重装）；当前版本继续使用同一把 4096 位私有密钥（证书 `2aa95d86…ad3e9b`），**私钥与口令不在仓库/zip 中**。v1.0.1/v1.0.2 可覆盖安装到 v1.2.7，但**本地收藏/偏好不会迁移**（页面存储源从 `appassets.androidplatform.net` 或随机端口改为 `127.0.0.1:47870`）；v1.0.3→v1.2.7 使用同一固定端口与签名，可保留本机收藏与阵容工坊数据。

## 直接安装 Android APK（无需电脑，推荐）

**下载安装包：[GitHub Release v1.2.7 · yishi-tft-android-v1.2.7.apk](https://github.com/yishi-live/yishi-tft-live/releases/download/v1.2.7/yishi-tft-android-v1.2.7.apk)**（仓库内副本：[dist/yishi-tft-android-v1.2.7.apk](dist/yishi-tft-android-v1.2.7.apk)）  
`4.67 MB` · 包名 `com.yishi.tft` · Android 7.0+（建议 Android 9+ 且系统 WebView 保持更新）· 已签名（v2/v3）

1. 把 APK 传到红米 K40（USB 文件传输、微信“文件传输助手”、网盘或局域网下载均可；本机服务运行时也可访问 `http://localhost:8787/download/yishi.apk`）。
2. 在手机「文件管理」中点击 APK；MIUI / HyperOS 若提示“禁止安装未知应用”，按引导为当前文件管理器/浏览器开启权限后继续。
3. 若出现 Play 保护或安全检测提示，确认来源是本安装包后选择“仍然安装”；安装完成后从桌面打开「弈势」。

**它是独立运行的**：安装包内置全部页面、384 张图片素材和 12 个筛选范围的离线种子快照，**不依赖电脑、不依赖隧道、也不依赖任何弈势服务器**。实时数据由手机直接向 MetaTFT 聚合接口获取（经 Android 原生拦截器补齐 CORS），每 5 分钟自动同步；离线或上游异常时自动使用最近一次结果或内置种子。权限仅有 `INTERNET` 与 `ACCESS_NETWORK_STATE`，没有账号、广告或第三方统计 SDK。

**Android 适配（v1.0.3 起）**：应用内自带只监听 `127.0.0.1` 的静态资源服务，WebView 不再通过请求拦截提供 `index.html`/CSS/JS，避免系统 WebView 版本差异导致的“深色背景 + 未样式文本”空白页；启动 15 秒仍没有完成时会弹出原生诊断提示（更新系统 WebView / 重新加载 / 退出）。外部链接（更新下载与 Release 详情）交给系统浏览器打开。应用内「我的 → 检查更新」可查看最新 GitHub Release 并前往下载，本版本新增阵容工坊且完全离线可用。

> 这是自签名安装包，未上架应用商店，因此需要“允许安装未知应用”。SHA-256、签名证书指纹与构建信息见 [dist/apk-info.json](dist/apk-info.json)。已通过 ADB 在华为畅享 70z（Android 10 / API 29）真机安装并启动 v1.2.2；v1.2.1 真机已验证首页、我的 Star、工坊拖拽池/横竖屏与触摸滚动/长按拖拽；v1.2.7 的筛选可访问性修复由自动化回归覆盖，v1.2.7 未在真机安装（设备未连接）；v1.2.6 已通过 ADB 安装（未启动）；v1.2.5 已通过 ADB 安装并启动。其他机型首次安装仍建议实际走一遍。

### 不安装 APK？直接用手机浏览器体验（PWA）

不安装 APK 也可以把网页版安装为 PWA：在电脑上运行 `start-tunnel.cmd` 生成临时 HTTPS 地址（或按「部署到公网」托管到自己的 HTTPS 域名），再用手机浏览器打开并“添加到主屏幕”。临时隧道地址会随进程重启而改变，因此仓库不固定写出某一次会话的地址。

---

## 目录

- [为什么是「弈势」](#为什么是弈势)
- [功能全景](#功能全景)
- [阵容工坊（v1.2.7 新增）](#阵容工坊v120-新增)
- [直接安装 Android APK](#直接安装-android-apk无需电脑推荐)
- [在手机上使用（多种方式）](#在手机上使用多种方式)
- [本地启动](#本地启动)
- [Android APK：独立安装包](#android-apk独立安装包)
- [红米 K40 与多机型适配](#红米-k40-与多机型适配)
- [数据口径与可信度](#数据口径与可信度)
- [技术架构与接口](#技术架构与接口)
- [项目结构](#项目结构)
- [测试与验收](#测试与验收)
- [部署到公网](#部署到公网)
- [已知边界与后续路线](#已知边界与后续路线)
- [第三方声明与许可](#第三方声明与许可)

---

## 为什么是「弈势」

云顶之弈的信息工具很多，但在手机上真正好用的很少：网站往往表格密集、字号很小、依赖广告或登录。弈势从零开始按**原生手机软件**的形态设计——可安装的 PWA、全屏独立窗口、底部五栏导航、安全区适配、离线可看——并把「实时英雄胜率」做成一等公民。

视觉上采用深空墨黑 + 酸性青柠黄 + 电光青的战术电竞语言：数据密度高，但有清晰的层级；重点数字用 Barlow Condensed 窄体呈现；英雄立绘来自当前赛季原始素材；每个板块都能落到具体操作（看榜 → 看英雄 → 看阵容/出装 → 对比 → 收藏）。

## 功能全景

| 模块 | 能做什么 |
|---|---|
| **速览首页** | 当前版本与更新状态、版本主视觉、「登顶王 / 最热阵容 / 最强成装」三张风向卡、综合前五「版本之子」横向卡片、前三套上分阵容、近 1 日 vs 近 3 日的「正在升温」英雄 |
| **英雄强度榜（核心）** | 94 位英雄实时排名；搜索英雄/羁绊；1–5 费筛选；综合评级、登顶率、前四率、登场率、平均名次、短期升温 6 种排序；渐显加载；每行展示独有费用色环、评级、趋势与 4 项指标 |
| **英雄详情** | 立绘头图与羁绊；四项核心 KPI；**近 1 / 3 / 7 日滚动窗口**与短期动量；**近 7 日平均名次真实走势图**（来自单英雄 `unit_trends` 日数据，随段位筛选）；热门单件 TOP 6；**热门三件套**（按出现场次排序）；适配阵容；技能简介与基础属性；收藏 / 加入对比 / 分享 |
| **阵容雷达** | 综合强度模型排名全部聚类阵容；「本期首选」大卡；搜索阵容/英雄/羁绊；前四率、登顶率、登场率、平均名次四种排序；卡片展示成员、核心、登场率与运营节奏标签 |
| **阵容详情** | 核心指标；「一眼看懂」数据摘要；完整成员（可点进英雄，带核心标记）；**核心三件套**（真实对局中的装备组合）；热门装备；羁绊构成；**近 7 日平均名次走势图**；收藏 / 分享 |
| **阵容工坊（v1.2.7 新增）** | 4×7 六边形可交互站位板；英雄/装备池长按约 0.2 秒拖拽上阵（或点选后点空位）、点击英雄升星/配最多 3 件装备/移动或交换/移除；**实时羁绊**人数、档位与下一档缺口（22 枚纹章对应羁绊 +1）；**补羁绊建议**（离下一档 1–3 人时给候选英雄，一键上阵）；**手牌匹配**（按当前上阵英雄与激活羁绊，给出前 3 套 MetaTFT 快照阵容、契合度、已有/缺失英雄与共同羁绊，可确认载入）；任意阵容详情可“调整站位”自动带入；本机草稿 + 最多 20 套保存；中文摘要与 `YS1` 校验站位码、导入码与深链；离线可用 |
| **装备与羁绊** | 装备强度榜：分类筛选（成装/特殊/纹章/散件）、搜索、排序；装备详情抽屉含合成路径、持有英雄与来源说明。羁绊强度榜：常规/独特/全部切换、搜索、排序；羁绊抽屉含各档位表现表、全档位样本提示、可入选英雄 |
| **英雄对比** | 同时并排 2–3 位英雄；11 行指标：综合评级、登顶率、前四率、登场率、平均名次、近期动量、1/3/7 日滚动登顶、羁绊、推荐装备、适配阵容；每行最佳项高亮；自动结论摘要；从收藏快速添加；选择持久化 |
| **我的** | 本地档案（无需登录）；收藏英雄/阵容；对比管理；安装入口与说明；**检查更新（GitHub Releases）**；扫码分享；默认数据范围；自动同步与触感反馈开关；数据口径、关于与清除本地数据 |
| **全局体验** | 全局搜索（英雄/阵容/装备/羁绊）；底部抽屉（筛选、详情、安装、分享）；骨架屏、空态、错误重试；Toast、离线横幅；键盘 ⌘/Ctrl+K 搜索；Esc 关闭与焦点管理；`prefers-reduced-motion` 支持 |

| 英雄强度榜 | 英雄详情走势 | 英雄详情出装 |
|---|---|---|
| ![英雄榜](docs/screenshots/02-heroes.png) | ![近7日走势](docs/screenshots/03b-hero-trends.png) | ![热门三件套](docs/screenshots/03c-hero-items.png) |

| 阵容雷达 | 阵容详情 | 英雄对比 |
|---|---|---|
| ![阵容雷达](docs/screenshots/04-comps.png) | ![阵容详情](docs/screenshots/05-comp-detail.png) | ![英雄对比](docs/screenshots/14-compare.png) |

| 装备与羁绊 | 数据范围 | 扫码分享 |
|---|---|---|
| ![装备](docs/screenshots/06-items.png) | ![筛选](docs/screenshots/10-filter-sheet.png) | ![分享](docs/screenshots/12-share.png) |

### 阵容工坊（v1.2.7 新增）

![阵容工坊 · 移动端](docs/screenshots/15-planner-mobile.png)

**入口**：`我的 → 阵容工坊`，或任意「阵容雷达 → 阵容详情 → 调整站位」。做的是同类云顶助手广受好评、但「弈势」此前没有的「可交互站位板 + 实时羁绊 / 纹章模拟 + 手牌匹配」组合：

1. **摆自己的站位**：4×7 六边形棋盘（前排在上、后排在下，最多 10 人口）。从英雄/装备池 **长按约 0.2 秒拖到空位**上阵（或点英雄再点空位）；点已上阵英雄可切换 1–3 星、为它装备最多 3 件装备（含纹章）、移动或交换站位；**快速点两下**或**拖回英雄池**可移除（5 秒内可撤销）。点“筛选”可按费用/弈子类型/种族/职业筛选英雄；同一英雄只能上一次。
2. **实时羁绊与纹章**：每上阵一个英雄、换一件装备都立即重算；22 枚可合成/特殊纹章按中文名映射到对应羁绊并 **+1 人**（如“大触打击乐纹章”计入大触打击乐），列表注明“含 N 枚纹章”，并显示当前档位（铜/银/金/棱彩/独特）与下一档还差几人。未激活羁绊可展开查看。
3. **补羁绊建议**：对还差 1–3 人即可升档的羁绊，列出尚未上阵的候选英雄（按费用从低到高），点击即可上阵。
4. **“这手牌适合玩什么”匹配**：只根据当前棋盘上的英雄与激活羁绊，在当前筛选范围（段位 × 时间窗）的 MetaTFT 阵容快照里排序前 3 套。**契合度 = 55% 阵容覆盖 + 30% 保留手牌 + 15% 共同羁绊**（权重写在界面与 `public/js/planner-core.js`，不是“AI 黑盒推荐”）；显示已有/缺失英雄，点“载入这套阵容”确认后带入自动站位、核心装备和推荐星级。空板不显示伪推荐。
5. **从阵容库 / 从当前阵容开始**：`从阵容库载入` 可按排名挑选任意当前快照阵容；阵容详情页的“调整站位”自动带入该阵容、按近战/远程自动排前后排、用 `comp.builds` 填核心三件套、用 `comp.avgStars` 标 3 星（其余默认 2 星）。载入后可继续改，不锁定原始数据。
6. **本机保存、草稿与分享**：每次修改自动写草稿，刷新/重开可恢复；`保存` 将当前阵容存入本机“我的阵容板”（最多 20 套，可再次载入/删除）；同一设备、无账号、无上传。`分享` 复制中文摘要 + `YS1-<8位校验>-<base64url>` 站位码（含名称、英雄、星级、站位、装备；带 FNV-1a 校验，截断/篡改会给出中文错误）。可在 `导入码` 粘贴，或打开 `#/planner/code/<code>`；Web 版摘要还带可点击链接，APK 内则提示到“导入码”粘贴。
7. **数据与边界**：英雄/羁绊/装备/纹章来自 `data/catalog.json`（第 19 赛季）；阵容匹配来自当前 `data/snapshots/*.json`；全部计算在浏览器/APK 本地完成，无额外网络请求，不读取游戏客户端，不申请悬浮窗/存储权限。站位为**推荐/规划用**，不是游戏内真实自动摆位；阵容匹配只做构筑匹配，不读取你尚未上阵的备战席。

**调研依据（完整链接与取舍见 [docs/COMPETITIVE-RESEARCH.md](docs/COMPETITIVE-RESEARCH.md)）**：Tactician's Forge（Team Builder 实时羁绊、本机阵容板、码导入导出、Comp Finder）、DataTFT 羁绊天梯与纹章模拟（NGA 用户“好用/科学云顶”）、TFTForge.gg（可视化站位与羁绊）、云顶工具箱/云顶攻略助手（用户要求“模拟站位/编辑保存阵容”“根据手里英雄装备推荐”）、MetaTFT 当前数据。**未纳入**对局内 Overlay/自动读屏、海克斯评级（当前无 augment 统计）、玩家战绩/排行榜（需 Riot 账号或额外数据）、海报图片导出等——原因与影响见调研文档。

| 桌面双栏（阵容工坊） | 手牌匹配 / 补羁绊建议 |
|---|---|
| ![桌面阵容工坊](docs/screenshots/16-planner-desktop.png) | 见上方移动端截图：实时羁绊追踪、补羁绊建议、前 3 套手牌匹配与我的阵容板 |

### 手机应用形态（PWA）

- `manifest.webmanifest`：`standalone` 全屏显示、`portrait-primary`、主题色、快捷方式（英雄榜 / 阵容 / 装备）、192/512 普通图标 + 512 蒙版图标、宽高比正确的 4 张安装预览截图。
- `sw.js`（v1.2.7）：预缓存应用壳（14 个文件：HTML、CSS、单文件 `app.js`、字体、图标、manifest）；**`index.html`/`styles.css`/`app.js` 三个关键壳文件必须全部成功缓存才会激活新 Service Worker**（否则保留旧版本），壳不完整时导航会返回自带样式的“联网修复”离线页，而不会展示无样式空白页；游戏图片与已浏览页面按需缓存（本机 localhost 空闲 6 秒后会后台缓存全部 384 张图片）；`/api/bootstrap`、`/api/meta`、`/api/catalog`、`/api/unit-detail` 网络优先并缓存兜底；已安装后的回访导航秒开。
- 离线：断网刷新仍能显示应用壳、**最近一次访问的筛选快照**与离线提示；恢复网络后通过 `online` 事件自动校对更新。
- 安全区：`viewport-fit=cover` 与 `env(safe-area-inset-*)` 适配挖孔屏、状态栏与底部手势条；触控目标 ≥ 36–44px；`-webkit-tap-highlight-color: transparent`、惯性滚动与 120Hz 友好的轻量动画。
- **安装条件**：Chrome/Edge 等浏览器要求 **HTTPS 或 localhost** 才提供 PWA 安装与 Service Worker。局域网 `http://192.168.x.x` 可正常实时查看，但不会出现安装入口；公网 HTTPS 隧道或正式部署后即可安装。

## 在手机上使用（多种方式）

### 方式 A：Android 独立 APK（首选，离线也可用）

- 获取并安装 [dist/yishi-tft-android-v1.2.7.apk](dist/yishi-tft-android-v1.2.7.apk)（步骤见上方“直接安装 Android APK”）。无需电脑在线、无需开启隧道；数据由手机自己更新，应用内「我的 → 检查更新」可查看新版。
- 也可以把 APK 发给好友，对方同样独立使用。

### 方式 B：一键公网 HTTPS（PWA 安装）

1. 电脑上双击 **`start-tunnel.cmd`**（首次会自动下载 Tunnelmole 隧道组件，约 30–90 秒；需要 Node.js 18+）。
2. 窗口里会打印一个 `https://xxxx.tunnelmole.net` 地址和二维码。**保持窗口开启**，用手机扫码或在手机浏览器（推荐 Android 的 Chrome / Edge）打开。
3. 浏览器菜单 →「安装应用」或「添加到主屏幕」。红米 K40 上从桌面「弈势」启动即全屏独立窗口。也可以回到电脑上打开 `http://localhost:8787` →「我的」→「扫码在手机上打开」，此时分享面板会优先显示该 HTTPS 地址。

> 免费隧道是随机域名、临时可用，首次打开约数秒（经免费服务器转发）；依赖公网服务可用性。正式使用建议按「部署到公网」部署到你自己的 HTTPS 域名。

### 方式 C：同一 Wi‑Fi 局域网直连（网页版，最快、最稳定）

1. 电脑双击 **`start.cmd`**，窗口会打印 `http://<电脑局域网 IP>:8787/`。
2. 手机连同一个 Wi‑Fi，浏览器打开该地址即可实时查看。
3. 若打不开：确认 Windows 防火墙允许 Node/8787 端口，手机未使用流量或访客 Wi‑Fi。此方式为 HTTP，**不提供安装与离线能力**（可以正常浏览所有实时数据）。

### 方式 D：iPhone（PWA）

- 用 Safari 打开公网 HTTPS 地址 → 分享 →「添加到主屏幕」。
- 应用内「我的 → 查看安装方法」给出 Android / iPhone 分步说明。

## 本地启动

### 环境要求

- Windows 10/11（红米 K40 用户场景）、macOS 或 Linux。
- **Node.js ≥ 18.17**（使用内置 `fetch`、`AbortSignal.timeout`）。本交付工作区也可以自动发现 DeepSeek Harness 的便携 Node 运行时，无需额外安装。

### Windows 一键启动

```bat
:: 在项目目录双击，或命令行运行
start.cmd
```

- 默认监听 `0.0.0.0:8787`，自动打开 `http://localhost:8787/`。
- 自定义端口：`set PORT=8790 && start.cmd`。
- 若从压缩包解压且目录中没有 `node_modules`，脚本会在首次运行时自动执行 `npm install --omit=dev` 安装唯一的生产依赖 `qrcode`（需要电脑已安装带 npm 的 Node.js 且能访问 npm 源），随后照常启动。

### 命令行

```bash
# 安装依赖（生产只需 qrcode；开发测试另含 playwright-core / axe-core / esbuild）
pnpm install
# 或 npm install

# 启动（先确保已构建 public/app.js；本仓库已包含构建产物）
pnpm start
# 访问 http://localhost:8787/
```

`start.sh` 适用于 macOS / Linux。`pnpm run share` 或 `node scripts/share-tunnel.mjs` 等价于 Windows 的 `start-tunnel.cmd`。

### 刷新数据

```bash
# 只刷新默认范围（铂金+ · 近 3 天）
pnpm run refresh

# 预热全部 12 个范围快照（3 个时间窗 × 4 个段位）
pnpm run refresh:all

# 重新打包前端（修改 public/js/** 或 public/styles.css 后必须执行，否则页面仍加载旧 app.js）
pnpm run build:client
```

服务端内置每 5 分钟刷新当前活跃筛选、SSE 推送、启动预取与快照过期降级；一般不需要手工刷新。CLI 刷新用于预热种子快照或部署前更新离线兜底包。

## Android APK：独立安装包

**产物**

| 项 | 值 |
|---|---|
| 安装包 | [`dist/yishi-tft-android-v1.2.7.apk`](dist/yishi-tft-android-v1.2.7.apk) |
| 大小 / SHA-256 | 4.67 MB（4,913,182 字节） / `efa27c9e9773e2e720d36bae70469b8ba0f1e18c0c128e7f80b39e18ea67d040` |
| 包名 / 版本 | `com.yishi.tft` · versionName `1.2.7` · versionCode `16` |
| 兼容范围 | minSdk 24（Android 7.0），targetSdk 34；compileSdk 35。红米 K40（Android 12/13 或升级 HyperOS）推荐 |
| 入口 Activity | `com.yishi.tft.MainActivity`（竖屏、深色状态栏/导航栏、单任务） |
| 权限 | 仅 `INTERNET`、`ACCESS_NETWORK_STATE`；`usesCleartextTraffic=false`，`networkSecurityConfig` 仅为本机回环 `127.0.0.1`/`localhost` 放行明文；不申请存储/定位/相机等权限 |
| 签名 | v2 + v3（`apksigner` 校验通过）；4096 位 RSA 私有密钥（不在仓库/zip）；证书 SHA-256 `2aa95d863c9606b2a0f9d0072b26f4e7372a36bccc7b67322ee1eee7e5ad3e9b`（v1.0.1 起的新证书，旧 1.0.0 证书已废弃） |
| 构建工具 | JDK 21 + Android SDK Platform 35 + Build-Tools 35.0.1（未使用 Gradle/Android Studio） |

**为什么这个 APK 可以脱离电脑**

- `android/assets/www/` 内置完整页面（`index.html`、`styles.css`、`apk.js`、384 张 WebP、字体和图标），**主要由 `LocalAssetServer`（只绑定 `127.0.0.1`、优先固定端口 47870 的回环 HTTP 服务）本地提供**；`https://appassets.androidplatform.net/` 虚拟源拦截仅保留作兼容回退。
- **启动看门狗**：`MainActivity` 在加载后 15 秒（以及页面加载完成后 6 秒）检查 `window.__YISHI_BOOTED__` 或已渲染的错误卡片；如果系统 WebView 未能正常显示（白屏/未加载样式），弹出原生提示（更新 Android System WebView / 重新加载 / 退出），不再让用户只看到深色空白页。
- **外部链接**：更新下载与 Release 详情等 `http(s)` 外链交给系统浏览器打开；本机回环页面仍在 WebView 内。设置 `setSupportMultipleWindows(false)` 以便 `target=_blank` 也走外链拦截。
- `android/assets/apk-data/` 内置 `catalog.json` 与 12 个 `days × rank` 种子快照。
- `apk.js` 由 `scripts/build-apk-web.mjs` 打包：把 `public/js/api.js` 替换为 `android/apk-src/api.js`，直接复用 `server/normalize.mjs` 与 `server/config.mjs` 的统计口径。
- 当数据超过 5 分钟 TTL 或用户手动刷新时，APK 内 JS 直接请求 `api-hc.metatft.com` / `api-hc2.metatft.com` / `api.metatft.com` 的只读 `tft-stat-api`、`tft-comps-api` 路径；`MainActivity` 的拦截器在原生网络栈中转发这些 GET 并补 `Access-Control-Allow-Origin: *`，其他路径/方法一律拒绝，不是通用代理。
- 刷新结果缓存进 WebView 的 `localStorage`（最多 2 个实时快照，避免配额溢出）；离线时按“最近实时缓存 → 内置种子”回退。数据到期前会设置定时器自动后台更新，页面重新可见时也会校对状态。
- Android 版没有服务端 SSE，数据层刷新成功后用 `yishi-local-updated` 自定义事件通知页面，行为与 Web 版 SSE 一致；「我的 → 分享」为 APK 专属说明（不再显示无效二维码）；单页数据分享会复制纯文案，不会附带 `appassets` 无效链接。
- **检查更新**：`我的 → 应用更新 → 检查更新` 在用户点击时请求 `https://api.github.com/repos/yishi-live/yishi-tft-live/releases/latest`，与内置版本 `__YISHI_VERSION__` 比较；有新版本时展示版本号、更新说明、APK 大小与下载按钮，下载打开系统浏览器；已是最新时给出明确提示；失败/限流时显示原因与 Releases 页面链接。CSP 仅额外允许 `https://api.github.com`，不会后台上报设备信息。

> 已通过 ADB 在华为畅享 70z（Android 10 / API 29）上实际执行安装并启动 v1.2.2；v1.2.7 未在真机安装（设备未连接）；v1.2.6 已通过 ADB 安装（未启动）；v1.2.5 已通过 ADB 安装并启动；v1.2.4 真机实测筛选面板；v1.2.1 真机已验证横竖屏；触摸滚动/长按拖拽由 CDP touch 在移动仿真中验证（非 ADB 真机自动化，见下）。已验证：APK 构建/v2+v3 签名校验/zipalign、`aapt2 dump badging`/清单属性、`zip` 完整性、DEX/资源/内置种子/脚本结构，以及用 Playwright 模拟 Android 资源与 CORS 转发跑通 APK 内置 Web 包的核心流程（`tests/apk-web.e2e.mjs`，9 项，含“检查更新”新版本提示与下载链接、**阵容工坊离线添加/保存**）。**用户反馈手机入口曾出现无样式深色空白页**：已把 Android 主加载路径改为本机回环 HTTP 服务并加原生失败提示，同时修复 PWA Service Worker 关键壳缓存不完整的问题；这两项修复仍需在红米 K40 上复测确认。如仍异常，请确认系统 WebView 已更新并反馈画面/机型系统版本。

**从源码重新构建**

```bash
# 准备 JDK 17+（设置 JAVA_HOME）与 Android SDK Platform 35 + Build-Tools 35.0.1：
#   把 platform-35 解压到 android-sdk/platforms/android-35（含 android.jar）
#   把 build-tools 35.0.1 解压到 android-sdk/build-tools/35.0.1（含 aapt2/zipalign/lib/d8.jar/lib/apksigner.jar）
# 或用环境变量 ANDROID_SDK_DIR 指向已有 SDK
#
# 签名：发布私钥由维护者私有保存，不在仓库中。用自己的密钥时可这样传入（PowerShell 示例）：
#   $env:YISHI_KEYSTORE_PATH = 'C:\私有目录\yishi-release.jks'
#   $env:YISHI_KEYSTORE_PASS = '******'          # 或同目录提供 keystore-password.txt
#   pnpm run build:apk
# 不提供密钥时，脚本会在 .secrets/（已 gitignore）生成一个本地自签名密钥，仅适合测试。
```

构建流程：`scripts/build-apk-web.mjs`（复制素材/种子并打包 `apk.js`）→ `aapt2 compile/link` → `javac`（Java 8 字节码）→ `d8` → `jar ufM` 写入 `classes.dex` → `zipalign` → `apksigner sign` → 校验并写出 `dist/apk-info.json`、`.sha256`。测试 APK 内置 Web 数据层：

```bash
pnpm run test:apk-web
# 期望：APK Web 包验证全部通过：9 项 ✓

pnpm run release:metadata
# 从 dist/ 实际 APK 计算大小/SHA-256，校验 apk-info.json 后写出 dist/release-metadata.json
# （zip 自身 hash 不写入包内 metadata，避免自引用；zip hash 由发布脚本从实际 zip 计算并写入 Release 正文）

python scripts/verify-release-archive.py --tag v1.2.7
# 对照 GitHub tag 树逐文件校验 zip（git blob SHA）；并校验 zip 内 metadata 的 version/APK SHA-256
```

**签名与升级（v1.2.7 更新与 v1.0.1 安全重发说明）**

- v1.0.0 的签名密钥与口令曾误入公开仓库，现已**全部作废并从公开内容中移除**；v1.0.1 使用新生成的 4096 位 RSA 私有密钥重新签名，证书指纹 `2aa95d863c9606b2a0f9d0072b26f4e7372a36bccc7b67322ee1eee7e5ad3e9b`，旧 Release 与旧 tag 已删除。公开仓库与发布 zip 只包含证书指纹，不包含私钥、口令或含口令的日志。
- 发布私钥由维护者私有保管（不在本仓库/zip 中）；相同包名 + 同一私钥才能覆盖升级。若想从源码重打包出可覆盖升级的当前版本，需要使用同一私钥（通过 `YISHI_KEYSTORE_PATH`/`YISHI_KEYSTORE_PASS` 或 `.secrets/` 提供）。`*.jks`、`.secrets/`、`tests/output/` 已在 `.gitignore` 中排除。
- **v1.2.7 与 v1.0.1 起使用同一把新私钥**：v1.0.1/v1.0.2 可直接覆盖安装为 v1.2.7（versionCode 16），无需先卸载，但**本地收藏/偏好/缓存不会迁移**（WebView 存储源不同）；**v1.0.3 → v1.2.7 使用相同的固定端口 47870**，可保留本机收藏、偏好与阵容工坊数据（没有回退到随机端口的情况下）。v1.0.0 属于已作废的旧证书，需先卸载；**不要安装或信任旧 1.0.0**。
- 安装包内目录是 **Set 19（19.2b）** 打包时的快照；游戏更新新赛季后需要重跑目录/素材/快照构建再执行 `build:apk`。

更多 Android 实现、拦截器白名单、故障排查见 [`android/README.md`](android/README.md)。

## 红米 K40 与多机型适配

| 项目 | 说明 |
|---|---|
| 主要目标 | Redmi K40 / K40 Pro，6.67″ AMOLED 1080×2400，CSS 视口约 **393×873**，DPR 2.75 |
| 布局策略 | 单列移动优先，最大内容宽度 480px；桌面端显示为居中「手机画布」，并非简单拉伸表格 |
| 已自动化验证视口 | 393×873（K40 主视口，2.75x）、360×740（小屏 Android，3x）、375×667（iPhone SE，2x）、412×915（Pixel 7，2.625x）、430×932（大屏手机）、1366×900（桌面） |
| 结果 | 上述视口全部无页面级横向溢出；布局审计脚本检查 `scrollWidth <= innerWidth` |
| 触控与安全区 | 按钮至少 34–46px 高；底栏与详情操作条使用 `env(safe-area-inset-bottom)`；详情头图与顶栏避开状态栏/挖孔 |
| 可读性 | 正文 10.5–14px，关键数字 16–38px；最小说明文字 9–10px 仅承担次级辅助，均通过 axe 对比度检查 |
| 性能 | 前端无框架，单个 `app.js` 236,146 字节（gzip 71,588 字节，约 230.6KB / 69.9KB），首屏数据单次 `/api/bootstrap`；本地 WebP 素材总计约 3.5MB；图标按需懒加载并由 SW 缓存 |
| 红米/MIUI 提示 | 系统自带浏览器对 PWA 支持不一，建议用 Chrome 或 Edge 打开并安装；若从微信/QQ 内打开，请用右上角「在浏览器打开」再用 Chrome/Edge 安装 |

> 手机竖屏截图以 393×873 CSS @2.75x 生成（全页按内容高度展开）；另有桌面 1366×900 与横屏 800×336 CSS（2200×924）截图。`public/screenshots/` 中的 393×873 DPR1 截图用于 PWA manifest 安装预览。

## 数据口径与可信度

> 完整推理与接口验证记录见 **[docs/DATA-METHODOLOGY.md](docs/DATA-METHODOLOGY.md)**，其中引用了对 MetaTFT 页面与接口的逐项实测。

### 来源

- **统计与对局数据**：MetaTFT 公开聚合接口（`api-hc.metatft.com`，备选 `api-hc2.metatft.com`）。**不是 Riot 官方 API**，没有官方 SLA；接口变化时可通过 [upstream.mjs](server/upstream.mjs) 适配。
- **静态目录、中文名、技能/羁绊文案、图标与英雄原画**：CommunityDragon 最新 `cdragon/tft/zh_cn.json`；少量缺失的羁绊图标用 MetaTFT CDN 同款资源补齐后本地化。所有图片都压缩为 WebP 并随应用本地提供，运行时不依赖第三方 CDN。
- **队列**：标准排位 `queue=1100`，全球聚合，不包含双人作战/狂暴模式。

### 四个核心指标

| 指标 | 定义 |
|---|---|
| **登顶率（页面标题里也简称胜率）** | 第 1 名次数 ÷ 该英雄在统计范围内出现的总次数，即 `places[0] / Σ places[0..7]`。MetaTFT 页面的 “Win Rate” 就是该口径，**不是前四率** |
| **前四率** | 第 1–4 名次数 ÷ 总出现次数（吃分率） |
| **登场率** | 该英雄出现次数 ÷ 统计范围对局数。阵容/装备/羁绊各自使用对应样本对局数作为分母 |
| **平均名次** | `Σ(名次 × 次数) ÷ 总出现次数`，越低越好 |

实测样例（2026-12-31，19.2b，铂金+ 近 3 天）：洛的 `places=[121594,83159,47989,26352,12687,5163,1355,192]` → 登顶率 40.74%，前四率 93.50%，平均名次 2.153，登场率 3.58%，与 MetaTFT 榜单页面一致。

### 筛选与更新

- 时间窗口：近 1 天 / 近 3 天 / 近 7 天（服务端向 `units`、`traits`、`items_matches`、`comps_stats`、`unit_detail_items` 传 `days`）。
- 段位：全段位 / 铂金+（默认，含铂金、翡翠、钻石、大师、宗师、王者）/ 钻石+ / 大师+；服务端把中文选择映射为 Riot 段位代码并传 `rank=`。
- 当前快照：`updatedAt` 是上游数据更新时间；`fetchedAt` 是弈势最近一次成功抓取时间。页面同时显示更新钟点与实时/缓存/离线状态。
- **实时**：服务端 5 分钟 TTL；60 秒调度器刷新活跃范围；刷新成功即通过 SSE `meta` 事件通知已打开页面，页面随后重新拉取 `/api/meta` 并保留滚动位置。SSE 断开时每分钟用 `/api/status` 轻量校对；手动刷新按钮调用 `POST /api/refresh`（15 秒节流，避免误触刷爆上游）。上游失败时保留最近快照并标记 `stale`，不会白屏。
- 离线：SW 与 localStorage 双重兜底；离线时继续显示最近一次快照，并明确标注「离线快照」，不会伪装成实时数据。

### 评级与防误判规则

- **综合分**：`0.45 × 登顶率 + 0.35 × 前四率 + 0.20 × (8 − 平均名次) ÷ 7`。
- **评级**：按综合分从高到低排序后的相对分位：**S ≤ 10% · A ≤ 30% · B ≤ 60% · C ≤ 85% · D 其余**。这是同组相对评级，不是绝对胜率；切换费用或分类不会改变评级基准。
- **英雄**：94 位本赛季可统计英雄；`places` 为零的跳过；未出现在目录中的上游 ID 不展示。
- **羁绊**：`DA_*_1/2/3…` 后缀解析为激活档位，并映射到 CommunityDragon 的 `effects[tierIndex-1].minUnits`。只有登场率 ≥ 0.1% 的档位才参与「最佳档位」评选；更低样本档位仍保留在全部档位表里并标注「样本少」。这避免了 21 人 K/DA、10 人离子火花等数十场极端样本刷出 80%+ 的虚高胜率。
- **装备**：登场率 < 0.05% 的装备不纳入装备榜（文本会说明原因）；原始最高条目会随 `days/rank` 变化。
- **阵容**：只使用 `comps_stats` 计算名次分布（`comps_data` 对 days/rank 不敏感，仅作为阵容定义）；`comps_stats.results` 中第 9 个位置或 `count` 是总数，不重复相加；过滤 `total < max(200, 0.005% × 样本数)` 的聚类；标题取「主羁绊 · 主 C」，重复标题自动追加副 C 或变体序号。
- **单英雄增强数据**：英雄详情的「近 7 日平均名次」来自 `unit_trends?time=daily`（平均名次 = `sum_placement / count`）。该接口**只响应段位筛选，忽略 days/patch**，因此文案明确写「最近 7 个自然日」。三件套来自 `unit_detail_items?num_items=3&artifact_count=0`，过滤低于 `max(50, 0.2% × 该英雄 3 件套样本)` 的组合，**按出现场次降序**展示，避免低样本组合靠 90% 胜率排第一。
- **两条管线的差异**：`units` 列表与 `unit_detail_*` / `unit_trends` 是不同聚合管线，率类指标接近但样本量不同；弈势不会把两条管线的次数混算。热门单件来自 `unit_items_processed`（全站默认口径：铂金+ / 近 3 天），切换其他范围时界面会明确标注；三件套与走势才跟随当前筛选。详见 [docs/DATA-METHODOLOGY.md](docs/DATA-METHODOLOGY.md)。

### 已验证的边界与降级

- 上游缺 `unit=` 时部分接口仍返回 HTTP 200 + `{"error":"..."}`——适配器会识别并当作失败处理。
- 上游超时/5xx：每个请求最多重试 1 次，再切换备选主机；主快照刷新失败保留旧快照（不清空历史）。
- 上游赛季变更：若响应 `tft_set` 与目录 `TFTSet19` 不一致，拒绝覆盖旧快照并记录错误，避免把新赛季 ID 错配到旧目录。
- 上游 `comps_data` 与 `comps_stats` 聚类版本不一致：先取 `cluster_id` 再带 `cluster_id` 请求 `comps_stats`，避免错配。
- 没有公开数据的模式 / 范围返回空数组与空态，不编造占位数字。

## 技术架构与接口

```
┌────────────────────────── 手机浏览器 / PWA ──────────────────────────┐
│  public/index.html + styles.css + app.js (esbuild IIFE, 无框架)      │
│  路由 (#/home, #/heroes, #/hero/:id, #/comps, #/comp/:id, #/items,   │
│        #/me, #/compare)、状态机、图表（内联 SVG）、底部抽屉、Toast     │
│  Service Worker：应用壳预缓存 + 图片按需缓存 + API 离线兜底            │
│  localStorage：收藏、对比、偏好、最近 3 个快照、目录缓存               │
└───────────────┬───────────────────────────────▲─────────────────────┘
                │ 同源 fetch / SSE               │ 静态资源
┌───────────────▼───────────────────────────────┴─────────────────────┐
│ server/index.mjs  Node 原生 http（无框架）：静态、gzip、ETag、CSP、SSE  │
│  /api/bootstrap  /api/meta  /api/catalog  /api/status  /api/network   │
│  /api/unit-detail  /api/refresh  /api/events  /api/history（兼容保留）  │
├───────────────────────────────────────────────────────────────────────┤
│ server/store.mjs：磁盘快照、5 分钟 TTL、并发去重、stale-while-revalidate│
│        后台调度器、单英雄详情缓存、SSE 广播、紧凑历史文件               │
│ server/normalize.mjs：统计、综合分、相对评级、阵容标题/装备/档位归一化  │
│ server/upstream.mjs：MetaTFT 两个主机、超时重试、分步聚类请求           │
├───────────────────────────────────────────────────────────────────────┤
│ data/catalog.json + data/snapshots/*.json（12 个范围种子）+ public/assets│
└───────────────────────────────────────────────────────────────────────┘
```

### HTTP API 一览

| 方法 & 路径 | 说明 |
|---|---|
| `GET /api/bootstrap?days=3&rank=platinum` | 首屏合并：`{catalog, status, meta}`，一次往返完成启动（高延迟网络优化） |
| `GET /api/meta?days=3&rank=platinum` | 指定范围归一化快照；旧快照存在但过期时立即返回并后台刷新（带 `stale`/`refreshing`） |
| `GET /api/catalog` | 当前赛季静态目录（英雄/羁绊/装备、中文名、本地资源路径），带 ETag |
| `GET /api/status` | 服务状态、目录版本、快照新鲜度列表、上游成功/失败时间 |
| `GET /api/unit-detail?days=&rank=&unit=` | 单英雄增强数据：三件套、热门单件、每日平均名次历史（内存缓存 5 分钟，失败可回退旧缓存） |
| `POST /api/refresh?days=&rank=` | 手动强制刷新（15 秒节流）；上游失败时返回旧快照并带 `refreshFailed` |
| `GET /api/events` | SSE：`hello` / `meta` 事件；25 秒心跳；断开后浏览器按 5 秒重连 |
| `GET /api/network` | 局域网 IP 列表、当前来源、推荐地址与二维码 SVG；若存在活跃公网隧道则附带 `publicUrl` |
| `GET /api/history?days=&rank=&unit=` | 弈势自身观测快照序列（兼容保留；界面现使用 `unit-detail` 的真实日走势） |

筛选：`days ∈ {1,3,7}`；`rank ∈ {all, platinum, diamond, master}`。非法参数返回 400；首次无缓存且上游不可用返回 503 标准错误 JSON。

### 缓存与安全

- 服务端不存储任何用户账号或个人数据；收藏/对比/偏好/离线快照只存在浏览器 localStorage。
- 响应头含 CSP（`default-src 'self'`，禁止第三方脚本）、`X-Content-Type-Options: nosniff`、`X-Frame-Options: SAMEORIGIN`、`Referrer-Policy`、`Permissions-Policy`；模板对所有动态文本（含上游名称/描述）做 HTML 转义。
- 静态文本资源 gzip；图片、字体长缓存；`/sw.js` 明确 `no-store` 以便更新；Service Worker 对导航文档用 stale-while-revalidate、对 `app.js` / 样式 / 字体 / 图标用**带版本号的缓存优先**（发布时同步提升 `sw.js` 的 `VERSION` 即原子切换新壳，避免旧代码锁死并让已安装 PWA 秒开）。
- 公网隧道会把本地 8787 端口暂时暴露给互联网；本应用没有登录、密钥或写入数据库的接口，但 `POST /api/refresh` 可被访问（有 15 秒节流）。不需要公网分享时请关闭 `start-tunnel.cmd` 窗口。

## 项目结构

```
tft-live/
├─ start.cmd / start-tunnel.cmd / start.sh   Windows 一键启动 / 公网分享 / macOS-Linux 启动
├─ server/
│  ├─ index.mjs       HTTP 服务、API、SSE、静态与压缩、二维码、网络发现
│  ├─ store.mjs       快照缓存、TTL、调度、事件订阅、单英雄详情缓存
│  ├─ normalize.mjs   核心统计与数据归一化（配单元测试）
│  ├─ upstream.mjs    MetaTFT 适配器（双主机、重试、聚类对齐）
│  ├─ config.mjs      端口、筛选选项、缓存周期
│  └─ refresh.mjs     离线/部署前刷新 CLI
├─ public/
│  ├─ index.html / styles.css / app.js（构建产物）
│  ├─ js/             前端源码（无框架 ES Modules，esbuild 打包）
│  │  ├─ main.js state.js api.js ui.js components.js icons.js util.js planner-core.js（阵容工坊纯逻辑）
│  │  └─ views/ home heroes hero comps comp items me compare planner（阵容工坊）
│  ├─ sw.js manifest.webmanifest
│  ├─ assets/         champions/ splashes/ traits/ items/ fonts/（全部本地 WebP / WOFF2）
│  ├─ icons/          PWA / Apple / favicon
│  └─ screenshots/    manifest 安装截图（393×873 DPR1）
├─ data/
│  ├─ catalog.json    第 19 赛季静态目录（由 scripts/build-catalog.mjs 生成）
│  ├─ snapshots/      12 个 days×rank 的归一化快照种子
│  ├─ history/        每次成功刷新的紧凑历史（服务端观测）
│  └─ source/         CommunityDragon 原始中文数据与接口样本（用于重建目录）
├─ scripts/
│  ├─ build-catalog.mjs / fetch-assets.mjs / optimize_assets.py / make_icons.mjs
│  ├─ build-client.mjs（esbuild 打包）
│  ├─ build-apk-web.mjs / build-apk.mjs（APK Web 包与 aapt2/javac/d8/apksigner 构建）
│  ├─ release-metadata.mjs（从实际 APK 生成 dist/release-metadata.json；zip 校验值不进包内避免自引用）
│  ├─ verify-release-archive.py（发布 zip ↔ tag 树逐文件 git blob 校验 + 包内 metadata/APK 校验）
│  ├─ make_android_icons.py（APK 启动图标密度）
│  └─ share-tunnel.mjs（Tunnelmole 一键公网 HTTPS + 二维码）
├─ android/
│  ├─ AndroidManifest.xml / res/（主题、颜色、mipmap 图标）
│  ├─ src/com/yishi/tft/MainActivity.java（WebView 壳 + 回环资源加载 + 看门狗 + 外链 + 只读上游拦截器）
│  ├─ src/com/yishi/tft/LocalAssetServer.java（127.0.0.1 固定端口 47870 回环 HTTP 资源服务）
│  ├─ res/xml/network_security_config.xml（仅回环允许明文，其余强制 HTTPS）
│  ├─ apk-src/api.js（APK 本地数据层：种子 + 手机直连 + 同口径归一化）
│  └─ assets/（构建生成，不随仓库提交：www 页面 + apk-data 目录与 12 个种子）
├─ dist/
│  ├─ yishi-tft-android-v1.2.7.apk（可直接安装 / 侧载）
│  ├─ apk-info.json / .apk.sha256 / release-metadata.json
├─ android-sdk/（本机构建工具，未随压缩包分发）
├─ tests/
│  ├─ unit.test.mjs   11 组统计/归一化/真实数据完整性测试
│  ├─ planner.test.mjs 11 组阵容工坊纯逻辑测试（站位码/羁绊/纹章/建议/匹配/本机保存）
│  ├─ e2e.mjs         13 组真实 Edge 端到端断言（含 SSE 与离线 PWA）
│  ├─ planner.e2e.mjs 25 项阵容工坊真实 Edge 端到端（拖拽/触摸滚动与长按、筛选、横屏首屏、撤销移除、双击/拖回移除、保存/分享/导入/深链/匹配/响应式）
│  ├─ apk-web.e2e.mjs 9 组 APK 内置 Web 数据层、CORS 代理与“检查更新”测试
│  ├─ audit.mjs       axe-core WCAG 2.1 A/AA 审计（16 个页面状态，含阵容工坊）
│  ├─ screenshots.mjs 交付截图与 manifest 截图生成
│  └─ output/         最近一次单元/E2E/审计日志与审计 JSON（本地生成，已 gitignore，不随仓库/zip 发布；截图在 docs/screenshots）
├─ docs/
│  ├─ DATA-METHODOLOGY.md  数据口径、上游侦察与管线差异
│  ├─ COMPETITIVE-RESEARCH.md 竞品调研来源、受好评功能与取舍
│  ├─ QA-REPORT.md         测试、机型视口、可访问性与验收记录
│  └─ screenshots/         交付截图 22 张（手机竖屏为主，另含桌面/横屏）
├─ Dockerfile / .dockerignore
├─ .logs/             本地运行日志（仅开发期）
├─ package.json / pnpm-lock.yaml
├─ LICENSE / README.md / AUTHORS.md
```

## 测试与验收

最近一次完整结果（2027-01-02，Windows + Edge 无头 + Node 24 便携运行时）：

| 检查 | 命令 | 结果 |
|---|---|---|
| 单元测试 | `node --test tests/unit.test.mjs tests/planner.test.mjs` | **22 / 22 通过**（原 11 + 阵容工坊 11） |
| 端到端 | `node tests/e2e.mjs` | **13 组断言全部通过**（首页、英雄榜、详情、阵容、装备/羁绊、我的、对比、筛选持久化、手动刷新、SSE、离线 PWA、多尺寸、无错误） |
| 阵容工坊端到端 | `node tests/planner.e2e.mjs` | **25 / 25 项通过**（拖拽/触摸滚动与长按、费用/类型/种族/职业筛选、移动端 44px 触摸目标、横屏 800×336 首屏、5 秒撤销、双击与拖回移除、保存/刷新、分享/导入/深链、手牌匹配、桌面两栏、无控制台错误） |
| **Android APK** | `pnpm run build:apk` + `pnpm run test:apk-web` | **APK 4.67 MB（4,913,182 字节）构建/签名成功**；`apksigner`/`zipalign`/`aapt2` 通过；APK Web 数据链路 **9 / 9 组通过**（离线种子、直连刷新、筛选、详情、降级、APK 分享、**检查更新**、**阵容工坊离线添加/保存**） |
| 可访问性 | `node tests/audit.mjs` | **16 个页面状态，WCAG 2.1 A/AA 违规节点 0**（axe-core 4.14.1；含阵容工坊空白/筛选面板/英雄池选中/载入阵容） |
| 视觉/视口 | 开发期视口研究审计（结果见 `docs/viewport-audit-summary.json`）+ e2e 多尺寸段 | 6 种视口无页面级横向溢出；关键页面已逐张截图人工走查 |
| 测试依赖 | `playwright-core@1.66.1`（使用系统 Edge）、`axe-core`、`esbuild` | 均为 devDependencies |

> 详细结果、覆盖范围与残留限制见 **[docs/QA-REPORT.md](docs/QA-REPORT.md)**。

## 部署到公网

### 带 HTTPS 的长期方案（推荐）

1. 准备一台有公网 IP 或 PaaS 的 Node 18+ 主机，把本目录放入（至少 `server/ public/ data/catalog.json data/snapshots/ package.json pnpm-lock.yaml`）。
2. `pnpm install --prod --frozen-lockfile`，设置环境变量 `PORT=8787`、`HOST=0.0.0.0`，启动 `node server/index.mjs`。
3. 前置 Nginx / Caddy / 云平台负载均衡并配置 TLS 证书。PaaS 通常自动提供 HTTPS；Caddy 反代示例：

```caddy
yishi.example.com {
    encode zstd gzip
    reverse_proxy 127.0.0.1:8787
}
```

4. 手机访问 `https://yishi.example.com/`，安装为 PWA。SSE 需要反代关闭对 `text/event-stream` 的缓冲（服务端已发 `X-Accel-Buffering: no`，Nginx 可加 `proxy_buffering off;`）。

### Docker

```bash
docker build -t yishi .
docker run -d --name yishi -p 8787:8787 yishi
```

镜像内置 Node 20、仅生产依赖（`qrcode`），已 COPY 目录与 12 个种子快照；运行后由容器访问 MetaTFT 拉取实时数据。长期运行请挂载卷保存 `/app/data/snapshots` 与 `/app/data/history`，并放在 HTTPS 反代后。

### 固定域名 / 自建隧道

`start-tunnel.cmd` 使用 Tunnelmole 免费随机地址（无需账号），适合临时手机测试；若需要固定子域名，可在 Tunnelmole 购买并配置 API Key 后把 `scripts/share-tunnel.mjs` 的启动参数改为 `tmole <port> as <subdomain>.tunnelmole.net`，或直接采用上面的 HTTPS 部署方案。

## 已知边界与后续路线

**边界（已在界面与文档中明示）**

- 统计来自第三方公开聚合接口，非 Riot 官方；更新频率与口径以数据源为准；不同范围/时间点数值会有正常波动。
- 「实时」指约每 5 分钟更新的对局聚合，不是逐场直播或游戏内实时插件；网页无法读取游戏客户端内数据（没有公开浏览器 API）。
- 目前目录固定为 **第 19 赛季（TFTSet19）**；换赛季需要更新目录、素材与种子快照并重跑构建（见脚本说明与 DATA-METHODOLOGY）。
- 免费公网隧道带宽/延迟有限，首次打开需要数秒，且随机域名会随隧道进程变化；长期使用请自行部署 HTTPS。
- 不做账号系统、云端同步与历史长期趋势仓库；收藏等只存在当前设备。
- **Android APK 是自签名侧载包**，未上架应用商店，首次安装需开启“安装未知应用”；更新 APK 需要重新安装（相同密钥可覆盖升级）。已在华为畅享 70z（Android 10）真机验证；其他机型仍建议实际试一遍；若系统 WebView 过旧（Android 7/8 长期未更新）可能影响现代 JS 表现，红米 K40 建议保持系统 WebView 更新。
- APK 的实时数据由每台手机直接请求 MetaTFT 并本地归一化，没有弈势服务端缓存；网络所在地区若无法访问上游，会自动回退到最近本地缓存/内置种子，不会白屏。数据源或赛季变化时需要重新构建 APK 才能更新内置目录与种子。
- 上游偶发个别字段缺失（例如某个英雄无适配阵容聚类）时，页面展示空态与解释，不凭空生成建议。

**后续可增值方向**

- 玩家个人战绩 / 最近对局（需要 Riot API Key 与用户授权，这是独立的大功能）。
- 用更多快照沉淀 24 小时/跨版本趋势，并提供异动推送。
- 把「阵容 → 装备」进一步做成可交互的装备合成规划器（散件推荐）。
- 让「检查更新」可以直接在应用内下载并调起安装器（当前打开系统浏览器下载后安装）、增加可选的固定后端镜像（改善部分地区直连 MetaTFT 的速度），以及上架应用商店的原生壳（TWA/Compose）。
- 为低配/省流用户提供「仅文字模式」以及海外加速镜像。
- 更细的地区/队列（双人作战等）切换（需先验证上游对各队列的实际支持）。

## 第三方声明与许可

- **代码**：本项目原创代码采用 [MIT License](LICENSE)。
- **游戏与商标**：云顶之弈（Teamfight Tactics）、英雄联盟及所有相关名称、英雄/装备/羁绊图像与文案版权归 **Riot Games, Inc.** 所有；本项目与 Riot Games 无隶属、赞助或背书关系，游戏素材用于非商业的粉丝工具展示。
- **数据**：聚合统计来自公开可访问的 **MetaTFT** 接口，与 MetaTFT 无隶属或背书关系；其接口属非官方、未承诺 SLA，如上游条款或接口变化，请以官方渠道为准并自行评估使用。数据仅用于学习与个人参考，不构成游戏内保证。
- **静态资源**：CommunityDragon（Riot 公共游戏数据镜像）与 MetaTFT 图标 CDN，仅用于构建阶段采集并本地化；不热链。
- **开源组件**：`qrcode`（MIT）、开发工具 `playwright-core`（Apache-2.0）、`axe-core`（MPL-2.0）、`esbuild`（MIT）；字体 Barlow Condensed（SIL OFL 1.1，通过 Google Fonts 获取）。公网分享使用 Tunnelmole 免费服务，受其自身条款约束。

---

**弈势 · 为手机而作**  
数据会变，版本会变；把判断建立在数字上，而不是印象里。
