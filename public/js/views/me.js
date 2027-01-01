import { state, savePrefs, toggleFavorite, removeCompare, clearAllLocalData, currentFilterLabel } from '../state.js';
import { savedPlannerBoards } from '../planner-core.js';
import { icon, iconFilled, brandMark } from '../icons.js';
import { esc, fmtPct, fmtAvg, fmtClock, vibrate } from '../util.js';
import { brandBar, pageHeading, snapshotNotice, tierBadge, contextRow, emptyState, livePill, compCard } from '../components.js';
import { openSheet, closeSheet, showToast, confirmSheet, copyText } from '../ui.js';
import { fetchNetwork } from '../api.js';

const APP_VERSION = typeof __YISHI_VERSION__ !== 'undefined' ? __YISHI_VERSION__ : '1.2.6';
const UPDATE_REPO = 'yishi-live/yishi-tft-live';
const RELEASES_API = `https://api.github.com/repos/${UPDATE_REPO}/releases/latest`;
const RELEASES_PAGE = `https://github.com/${UPDATE_REPO}/releases`;
const STAR_URL = `https://github.com/${UPDATE_REPO}`;
let startupPromptShown = false;

function parseVersion(value) {
  return String(value || '0')
    .trim()
    .replace(/^v/i, '')
    .split(/[.\-+]/)
    .map((part) => parseInt(part, 10) || 0);
}

function isNewerVersion(latest, current) {
  const a = parseVersion(latest);
  const b = parseVersion(current);
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i += 1) {
    if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
  }
  return false;
}

function safeUpdateUrl(url) {
  const value = String(url || '');
  return /^https:\/\/github\.com\//.test(value) ? value : RELEASES_PAGE;
}

function briefReleaseNotes(text) {
  return String(text || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`\[\]()!-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 420);
}

function updateCardHtml() {
  return `
  <section class="me-card update-card" aria-labelledby="update-heading">
    <div class="me-card-head">
      <div><div class="eyebrow">APP UPDATE</div><h2 id="update-heading">应用更新</h2></div>
      <span class="cat-tag">v${esc(APP_VERSION)}</span>
    </div>
    <button class="setting-row setting-button" type="button" data-me-update>
      <span class="setting-ico">${icon('refresh', 18)}</span>
      <span class="setting-text"><b>检查更新</b><small>从 GitHub Releases 检查最新版本并获取新 APK</small></span>
      <span class="setting-value">检查 ${icon('chevronRight', 14)}</span>
    </button>
    <label class="setting-row">
      <span class="setting-ico">${icon('sparkles', 18)}</span>
      <span class="setting-text"><b>启动时检查更新</b><small>默认开启：每次启动弹出开屏提示，可勾选「下次不再提示」</small></span>
      <input type="checkbox" class="switch-input" data-pref-toggle="updateStartupPrompt" ${state.prefs.updateStartupPrompt !== false ? 'checked' : ''}>
      <span class="switch" aria-hidden="true"></span>
    </label>
  </section>`;
}

function profileHtml() {
  const snapshot = state.snapshot;
  const favCount = state.favorites.units.length + state.favorites.comps.length;
  const isStandalone = state.standalone;
  return `
  <section class="profile-card" aria-label="本地档案">
    <div class="profile-main">
      <div class="profile-avatar">${brandMark(46)}</div>
      <div class="profile-info">
        <div class="eyebrow">LOCAL PROFILE</div>
        <h2>本地弈士</h2>
        <p>${isStandalone ? '已作为应用运行 · 数据仅保存在本机' : '无需登录 · 收藏与偏好只保存在这台设备'}</p>
      </div>
      <span class="profile-live">${livePill(snapshot)}</span>
    </div>
    <div class="profile-stats">
      <div><b class="num">${favCount}</b><span>收藏</span></div>
      <div><b class="num">${state.compare.length}</b><span>待对比</span></div>
      <div><b class="num">${state.favorites.units.length}</b><span>收藏英雄</span></div>
      <div><b class="num">${state.favorites.comps.length}</b><span>收藏阵容</span></div>
    </div>
  </section>`;
}

function compareCardHtml() {
  const heroes = state.compare.map((id) => state.championById.get(id)).filter(Boolean);
  if (!heroes.length) {
    return `
    <section class="me-card compare-card">
      <div class="me-card-head"><div><div class="eyebrow">VERSUS</div><h2>英雄对比</h2></div>${icon('compare', 20, 'muted-ico')}</div>
      <p class="me-card-desc">把 2–3 位英雄放在一起，对比登顶率、前四率、登场率与出装。选人不再凭感觉。</p>
      <a class="btn btn-soft full-btn" href="#/compare">${icon('plus', 16)} 选择英雄开始对比</a>
    </section>`;
  }
  return `
  <section class="me-card compare-card">
    <div class="me-card-head"><div><div class="eyebrow">VERSUS</div><h2>英雄对比 <small>${heroes.length} / 3</small></h2></div><a class="text-link" href="#/compare">详情 ${icon('arrowRight', 13)}</a></div>
    <div class="compare-strip">
      ${heroes
        .map(
          (h) => `<div class="compare-chip">
          <a href="#/hero/${encodeURIComponent(h.id)}" aria-label="查看 ${esc(h.name)}"><img src="${esc(h.asset)}" width="46" height="46" alt="" loading="lazy" decoding="async"><span>${esc(h.name)}</span></a>
          <button type="button" class="chip-x" data-me-remove-compare="${esc(h.id)}" aria-label="从对比中移除 ${esc(h.name)}">${icon('close', 13)}</button>
        </div>`,
        )
        .join('')}
      ${heroes.length < 3 ? `<a class="compare-add" href="#/compare">${icon('plus', 18)}<span>添加英雄</span></a>` : ''}
    </div>
    <a class="btn btn-primary full-btn" href="#/compare">${icon('compare', 17)} ${heroes.length >= 2 ? '查看并排对比' : '继续添加英雄并对比'}</a>
  </section>`;
}

function plannerCardHtml() {
  const savedCount = savedPlannerBoards().length;
  return `
  <section class="me-card compare-card planner-me-card">
    <div class="me-card-head"><div><div class="eyebrow">TEAM PLANNER</div><h2>阵容工坊</h2></div>${icon('layers', 20, 'muted-ico')}</div>
    <p class="me-card-desc">摆自己的 4×7 站位板、配装备、升星，实时看羁绊与纹章；还能根据手里的英雄匹配最契合的阵容。本机保存、可分享中文站位码。</p>
    <div class="planner-me-stats"><span><b class="num">${savedCount}</b><small>本机阵容板</small></span><span><b>离线可用</b><small>不登录 · 不上传</small></span></div>
    <a class="btn btn-primary full-btn" href="#/planner">${icon('layers', 17)} 打开阵容工坊 ${icon('arrowRight', 14)}</a>
  </section>`;
}

function starCardHtml() {
  const externalAttrs = window.__YISHI_LOCAL_MODE__ ? '' : ' target="_blank" rel="noopener noreferrer"';
  return `
  <section class="me-card star-card" aria-labelledby="star-heading">
    <div class="me-card-head">
      <div><div class="eyebrow">OPEN SOURCE · GITHUB</div><h2 id="star-heading">喜欢弈势？去 GitHub 点个 Star</h2></div>
      <span class="star-card-medal" aria-hidden="true">${iconFilled('star', 20)}</span>
    </div>
    <p class="me-card-desc">弈势是公开源码的独立项目。点一颗 Star，能让更多人看到它，也方便你关注后续更新与反馈问题。</p>
    <a class="btn btn-primary full-btn star-cta" href="${STAR_URL}"${externalAttrs} aria-label="去 GitHub 为弈势点 Star">${iconFilled('star', 17)} 去 GitHub 点 Star ${icon('external', 14)}</a>
    <p class="sheet-note">${icon('info', 13)} 点击后会打开 GitHub 仓库；安装版会交给系统浏览器，不会上传你的设备数据。</p>
  </section>`;
}

function favoriteListHtml() {
  const tab = state.ui.meFavTab === 'comps' ? 'comps' : 'units';
  const snapshot = state.snapshot;
  if (tab === 'units') {
    const ids = state.favorites.units.filter((id) => state.championById.has(id));
    if (!ids.length) {
      return emptyState({ iconName: 'star', title: '还没有收藏英雄', text: '在英雄榜或英雄详情页点星标，常看的英雄就会出现在这里。', actionHtml: `<a class="btn btn-soft" href="#/heroes">去英雄榜看看</a>` });
    }
    return `<div class="fav-list">${ids
      .map((id) => {
        const meta = state.championById.get(id);
        const unit = snapshot.units.find((u) => u.id === id);
        return `<article class="fav-row">
          <a class="fav-row-main" href="#/hero/${encodeURIComponent(id)}">
            <span class="fav-avatar cost-ring-${meta.cost}"><img src="${esc(meta.asset)}" width="46" height="46" alt="" loading="lazy" decoding="async"></span>
            <span class="fav-info"><b>${esc(meta.name)}</b><small>${meta.traits.slice(0, 2).map(esc).join(' · ')} · ${meta.cost} 费</small></span>
            <span class="fav-stat">${unit ? `<b class="num">${fmtPct(unit.winRate, 1)}</b><small>登顶率</small>` : '<small>当前范围暂无</small>'}</span>
          </a>
          <button class="icon-btn fav-row-remove" type="button" data-me-remove-fav="units" data-id="${esc(id)}" aria-label="取消收藏 ${esc(meta.name)}">${iconFilled('star', 18)}</button>
        </article>`;
      })
      .join('')}</div>`;
  }
  const ids = state.favorites.comps;
  if (!ids.length) {
    return emptyState({ iconName: 'star', title: '还没有收藏阵容', text: '在阵容详情页点星标，看到想试的阵容先存起来。', actionHtml: `<a class="btn btn-soft" href="#/comps">去阵容雷达</a>` });
  }
  return `<div class="fav-list">${ids
    .map((id) => {
      const comp = snapshot.comps.find((c) => c.id === id);
      const note = comp ? `${comp.leveling} · ${comp.units.length} 人` : '当前筛选范围暂无该阵容';
      return `<article class="fav-row">
        <a class="fav-row-main" href="${comp ? `#/comp/${encodeURIComponent(id)}` : '#/comps'}">
          <span class="fav-avatar fav-avatar-comp">${comp ? tierBadge(comp.tier) : icon('comps', 20)}</span>
          <span class="fav-info"><b>${esc(comp?.title || `收藏的阵容 #${id}`)}</b><small>${esc(note)}</small></span>
          <span class="fav-stat">${comp ? `<b class="num">${fmtPct(comp.top4Rate, 1)}</b><small>前四率</small>` : '<small>—</small>'}</span>
        </a>
        <button class="icon-btn fav-row-remove" type="button" data-me-remove-fav="comps" data-id="${esc(id)}" aria-label="取消收藏阵容">${iconFilled('star', 18)}</button>
      </article>`;
    })
    .join('')}</div>`;
}

function installCardHtml() {
  const installed = state.standalone;
  return `
  <section class="me-card install-card" id="install-card">
    <div class="install-card-top">
      <div class="install-card-icon">${icon('download', 22)}</div>
      <div><div class="eyebrow">APP MODE</div><h2>${installed ? '已安装为应用' : '把弈势装进手机'}</h2><p class="me-card-desc">${installed ? '当前正以全屏独立窗口运行，桌面启动更顺手。' : '添加到主屏幕，像原生 App 一样全屏启动，支持离线缓存最近快照。'}</p></div>
    </div>
    <div class="install-card-actions">
      <button class="btn btn-primary full-btn" type="button" data-me-install>${icon(installed ? 'check' : 'download', 17)} ${installed ? '正在应用模式运行' : state.installPrompt ? '立即安装到手机' : '查看安装方法'}</button>
      <button class="btn btn-soft full-btn" type="button" data-me-share>${icon('qr', 17)} 扫码在手机上打开 / 分享给好友</button>
    </div>
  </section>`;
}

function prefsCardHtml() {
  const label = currentFilterLabel();
  return `
  <section class="me-card prefs-card">
    <div class="me-card-head"><div><div class="eyebrow">PREFERENCES</div><h2>偏好设置</h2></div></div>
    <button class="setting-row setting-button" type="button" data-action="open-filter">
      <span class="setting-ico">${icon('sliders', 18)}</span>
      <span class="setting-text"><b>默认数据范围</b><small>段位与时间窗口，全站榜单联动</small></span>
      <span class="setting-value">${esc(label.rank)} · ${esc(label.days)} ${icon('chevronRight', 14)}</span>
    </button>
    <label class="setting-row">
      <span class="setting-ico">${icon('bolt', 18)}</span>
      <span class="setting-text"><b>自动同步实时更新</b><small>服务端数据更新后自动刷新当前页面</small></span>
      <input type="checkbox" class="switch-input" data-pref-toggle="autoRefresh" ${state.prefs.autoRefresh ? 'checked' : ''}>
      <span class="switch" aria-hidden="true"></span>
    </label>
    <label class="setting-row">
      <span class="setting-ico">${icon('target', 18)}</span>
      <span class="setting-text"><b>触感反馈</b><small>在支持的手机上，切换筛选时给出轻微振动</small></span>
      <input type="checkbox" class="switch-input" data-pref-toggle="haptics" ${state.prefs.haptics ? 'checked' : ''}>
      <span class="switch" aria-hidden="true"></span>
    </label>
  </section>`;
}

function aboutCardHtml() {
  const snapshot = state.snapshot;
  return `
  <section class="me-card about-card">
    <div class="me-card-head"><div><div class="eyebrow">ABOUT THE DATA</div><h2>数据与关于</h2></div></div>
    <div class="about-grid">
      <div><span>数据来源</span><b>MetaTFT 公开聚合</b><small>非 Riot 官方 API</small></div>
      <div><span>当前版本</span><b>${esc(snapshot.patch.label)} · ${esc(snapshot.set.name)}</b><small>SET ${esc(snapshot.set.number)}</small></div>
      <div><span>更新频率</span><b>约每 5 分钟</b><small>最近同步 ${esc(fmtClock(snapshot.fetchedAt))}</small></div>
      <div><span>覆盖范围</span><b>${snapshot.units.length} 英雄 · ${snapshot.comps.length} 阵容</b><small>${snapshot.items.length} 件装备 · ${snapshot.traitSummary.length} 个羁绊</small></div>
    </div>
    <div class="about-actions">
      <button class="btn btn-soft btn-sm" type="button" data-action="open-info">${icon('book', 15)} 查看数据口径</button>
      <button class="btn btn-soft btn-sm" type="button" data-me-install-guide>${icon('info', 15)} PWA 安装说明</button>
      <button class="btn btn-ghost-danger btn-sm" type="button" data-me-clear>${icon('trash', 15)} 清除本地数据</button>
    </div>
    <p class="about-disclaimer">弈势是独立开发的第三方数据工具，与 Riot Games、MetaTFT 无隶属或背书关系。云顶之弈及相关素材版权归 Riot Games 所有。统计结果受样本、段位与时间范围影响，仅供上分参考。</p>
        <p class="about-version">弈势 v${esc(APP_VERSION)} · PWA · 为手机而作</p>
  </section>`;
}

export function renderMe() {
  return `
  ${brandBar({ refresh: true, search: true })}
  <div class="view view-enter me-view">
    ${pageHeading({ eyebrow: `PROFILE · SET ${state.catalog.setNumber}`, title: '我的', lead: '收藏、对比与偏好，都只留在这台设备上。' })}
    ${snapshotNotice(state.snapshot)}
    ${profileHtml()}
    ${plannerCardHtml()}
    ${starCardHtml()}
    ${compareCardHtml()}
    <section class="me-card favorites-card" aria-labelledby="favorites-heading">
      <div class="me-card-head">
        <div><div class="eyebrow">BOOKMARKS</div><h2 id="favorites-heading">我的收藏</h2></div>
        <div class="mini-seg" role="tablist" aria-label="收藏类型">
          <button type="button" role="tab" class="${state.ui.meFavTab !== 'comps' ? 'is-active' : ''}" aria-selected="${state.ui.meFavTab !== 'comps'}" data-fav-tab="units">英雄 <small>${state.favorites.units.length}</small></button>
          <button type="button" role="tab" class="${state.ui.meFavTab === 'comps' ? 'is-active' : ''}" aria-selected="${state.ui.meFavTab === 'comps'}" data-fav-tab="comps">阵容 <small>${state.favorites.comps.length}</small></button>
        </div>
      </div>
      <div id="me-favorites-list">${favoriteListHtml()}</div>
    </section>
    ${installCardHtml()}
    ${updateCardHtml()}
    ${prefsCardHtml()}
    ${aboutCardHtml()}
  </div>`;
}

/* ---------------- 浮层 ---------------- */

export function openInfoSheet() {
  const snapshot = state.snapshot;
  const html = `
    <div class="info-sheet">
      ${
        window.__YISHI_LOCAL_MODE__
          ? `<div class="notice notice-loading">${icon('download', 16)}<div><b>Android 独立安装版</b><span>当前页面运行在 APK 内：实时数据由手机直接向 MetaTFT 获取，再复用与网页版完全相同的归一化、阈值与缓存规则。不经过弈势服务器，所以不需要电脑或隧道；离线时自动回退到最近一次结果或内置种子。</span></div></div>`
          : ''
      }
      <div class="info-block">
        <h3>${icon('layers', 16)} 数据从哪里来？</h3>
        <p>${
          window.__YISHI_LOCAL_MODE__
            ? '所有统计来自 MetaTFT 的公开聚合接口。Android 安装版由 APK 内的数据层直接请求聚合接口，并在手机上完成统一口径、阈值过滤与本地缓存；页面本身仍然不直接跨域访问第三方，实时请求由 Android 原生拦截器转发。'
            : '所有统计来自 MetaTFT 的公开聚合接口。弈势在服务端完成抓取、统一口径与缓存，浏览器只访问弈势自己的接口，不直接请求第三方，也不会触发跨域问题。'
        } MetaTFT 不是 Riot 官方 API，数据与口径以其实际返回为准。</p>
      </div>
      <div class="info-block">
        <h3>${icon('target', 16)} 四个核心指标</h3>
        <dl class="def-list">
          <div><dt>登顶率</dt><dd>第 1 名次数 ÷ 该英雄在统计范围内出现的总次数。例如 40.7% 意味着每次出现约有 40.7% 的概率拿到第一。</dd></div>
          <div><dt>前四率</dt><dd>第 1–4 名次数 ÷ 总出现次数，也就是常说的“吃分率”。</dd></div>
          <div><dt>登场率</dt><dd>该英雄出现次数 ÷ 统计范围对局数；装备、羁绊同理，使用各自的统计分母。</dd></div>
          <div><dt>平均名次</dt><dd>按第 1–8 名出现的频率加权平均。数值越低越好，例如 4.12 优于 4.50。</dd></div>
        </dl>
      </div>
      <div class="info-block">
        <h3>${icon('sparkles', 16)} 评级与强度分</h3>
        <p>综合分 = <b>45% 登顶率 + 35% 前四率 + 20% 平均名次分</b>（平均名次分 = (8 − 均名) ÷ 7）。按综合分从高到低排序后，S / A / B / C / D 分别对应前 10% / 30% / 60% / 85% / 其余。评级是<b>同组相对分位</b>，不是绝对胜率；筛选费用或类型后仍沿用全组评级，方便横向比较。</p>
      </div>
      <div class="info-block">
        <h3>${icon('shield', 16)} 样本与防误判</h3>
        <p>默认范围是铂金及以上、近 3 天，当前快照约 ${(snapshot.sample / 10000).toFixed(0)} 万场对局。装备登场率低于 0.05% 时不纳入装备榜；羁绊各档位只有登场率不低于 0.1% 时才参与“最佳档位”评选，避免 21 人口羁绊、冷门纹章等极小样本造成虚高胜率。阵容仅保留样本量足够的聚类，低样本结果会随数据源刷新而变化。</p>
        <p>英雄详情中的“热门三件套”与“近 7 日平均名次走势”按需从单英雄详情接口加载：三件套跟随段位与时间范围，走势只有段位筛选生效（上游固定返回最近自然日）。单英雄详情管线的样本口径与列表页略有差异，胜率与名次请以列表快照为准，详情管线只用于观察趋势与出装组合。</p>
      </div>
      <div class="info-block">
        <h3>${icon('clock', 16)} 实时更新</h3>
        <p>${
          window.__YISHI_LOCAL_MODE__
            ? '快照超过 5 分钟时，安装版会在后台由手机直接向 MetaTFT 获取最新数据，成功后通过本地事件立即刷新当前页面；也可以随时点右上角刷新按钮手动同步。上游暂时不可用或离线时，会继续展示最近一次结果/内置种子，并明确标记为缓存或离线快照。'
            : '服务端每 5 分钟向 MetaTFT 请求最新快照，并通过 SSE 把更新推送到已打开的页面。浏览器每分钟也会轻量校对一次状态。上游暂时不可用时，会继续展示最近一次快照并明确标记。'
        }页面顶部时间“${esc(fmtClock(snapshot.updatedAt))} 更新”是数据源更新时间，不是打开页面的时间。</p>
      </div>
      <div class="info-block">
        <h3>${icon('info', 16)} 如何正确使用</h3>
        <p>高胜率英雄不等于每局都要硬玩：还要看装备、羁绊、来牌与对手。建议先用英雄榜找到版本强势棋子，再到英雄详情看适配阵容与核心出装，最后在阵容页核对成型人口与运营节奏。</p>
      </div>
    </div>`;
  openSheet({ title: '数据口径与说明', subtitle: `SET ${state.catalog.setNumber} · ${snapshot.patch.label}`, html, className: 'info-sheet-wrap' });
}

export function openInstallGuideSheet() {
  const html = `
    <div class="guide-steps">
      <div class="guide-step"><span class="step-num">1</span><div><b>Android：用 Chrome 或 Edge 打开</b><p>点击浏览器右上角菜单（⋮），选择 <b>“安装应用”</b> 或 <b>“添加到主屏幕”</b>，确认后桌面上会出现“弈势”图标。红米 K40 的 MIUI / HyperOS 也可在系统浏览器中寻找“添加到桌面”。</p></div></div>
      <div class="guide-step"><span class="step-num">2</span><div><b>iPhone：用 Safari 打开</b><p>点击底部 <b>分享</b> 按钮，向下选择 <b>“添加到主屏幕”</b>，再点右上角“添加”。</p></div></div>
      <div class="guide-step"><span class="step-num">3</span><div><b>为什么有时看不到“安装”？</b><p>完整的 PWA 安装与离线能力需要 <b>HTTPS</b>（或 localhost）。通过局域网 <code>http://192.168.x.x</code> 打开时可以正常查看实时数据，但浏览器不会把它当作可安装应用。请使用公网 HTTPS 地址，或在电脑上运行项目附带的隧道脚本后扫码打开。</p></div></div>
      <div class="guide-step"><span class="step-num">4</span><div><b>安装之后</b><p>从桌面“弈势”启动会以全屏独立窗口运行，界面适配了刘海 / 挖孔安全区。最近一次快照会缓存到本地，网络暂时中断时仍可查看，恢复后会自动更新。</p></div></div>
    </div>
    <p class="sheet-note">${icon('info', 13)} 安装入口由浏览器决定；若当前页面没有出现安装提示，按上面的手动路径操作即可。</p>`;
  openSheet({ title: '把弈势安装到手机', subtitle: 'PWA · 全屏启动 · 离线快照', html, className: 'guide-sheet' });
}

async function openShareSheet() {
  if (window.__YISHI_LOCAL_MODE__) {
    openSheet({
      title: '分享弈势',
      subtitle: 'Android 独立安装版',
      className: 'share-sheet share-local',
      html: `
        <div class="apk-share-card">
          <div class="apk-share-hero">
            <span class="apk-share-ico">${icon('download', 28)}</span>
            <div><h3>已经装在手机里了</h3><p>当前是独立 APK：页面、数据规则与 12 个范围的离线种子都内置在安装包中，不需要电脑，也不需要保持公网隧道。</p></div>
          </div>
          <div class="apk-share-row"><span class="setting-ico">${icon('share', 18)}</span><div><b>把应用分享给好友</b><small>把安装包 APK 发给对方，允许“安装未知应用”后即可安装；在「我的 → 检查更新」可查看最新版；数据会由对方的手机直接更新。</small></div></div>
          <div class="apk-share-row"><span class="setting-ico">${icon('bolt', 18)}</span><div><b>实时更新</b><small>打开应用后会自动从手机网络获取最新 MetaTFT 数据；离线或网络不稳时使用最近一次结果或内置种子。</small></div></div>
          <div class="apk-share-row"><span class="setting-ico">${icon('share', 18)}</span><div><b>分享单页数据</b><small>在英雄、阵容详情底部点「分享」，即可复制当前数据文案发给好友。</small></div></div>
        </div>`,
    });
    return;
  }
  openSheet({
    title: '扫码在手机上打开',
    subtitle: '同一 Wi‑Fi 可直接访问；公网 HTTPS 地址可安装为应用',
    html: `<div class="share-loading"><span class="spinner"></span>正在生成二维码…</div>`,
    className: 'share-sheet',
  });
  let net;
  try {
    net = await fetchNetwork();
  } catch {
    net = null;
  }
  // 浮层可能在请求期间被用户关闭，或重新打开
  const body = document.querySelector('#sheet-root .share-sheet .sheet-body');
  if (!body) return;
  const host = location.hostname;
  const localOnly = host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]';
  const recommended = net?.lanUrls?.find((x) => x.recommended) || net?.lanUrls?.[0] || null;
  let primaryUrl = location.origin + '/';
  let primaryQr = net?.currentQrSvg || null;
  let primaryHint = '任何网络下扫这个二维码都能打开（由当前访问地址生成）。';
  if (net?.publicUrl) {
    primaryUrl = net.publicUrl;
    primaryQr = net.publicQrSvg || null;
    primaryHint = '公网 HTTPS 临时地址：手机在任何网络下都能打开，可直接安装为应用；电脑上的隧道窗口保持开启时有效。';
  } else if (localOnly && recommended) {
    primaryUrl = recommended.url;
    primaryQr = recommended.qrSvg;
    primaryHint = `手机与电脑连接同一个 Wi‑Fi，扫码或输入地址。当前接口识别到 ${recommended.interface} 网卡。`;
  }
  const others = (net?.lanUrls || []).filter((x) => x.url !== primaryUrl && (localOnly || Boolean(net?.publicUrl) || x.address === host));
  const isHttps = primaryUrl.startsWith('https://');
  const isLocalUrl = /^http:\/\/(localhost|127\.0\.0\.1)/.test(primaryUrl);
  body.innerHTML = `
    <div class="share-primary">
      <div class="qr-box">${primaryQr || `<div class="qr-missing">${icon('qr', 48)}<span>二维码暂不可用</span></div>`}</div>
      <div class="share-primary-text">
        <span class="cat-tag">${primaryUrl.startsWith('https://') ? 'HTTPS · 可安装 PWA' : '手机访问地址'}</span>
        <code class="share-url">${esc(primaryUrl)}</code>
        <button class="btn btn-primary btn-sm" type="button" data-share-copy="${esc(primaryUrl)}">${icon('share', 15)} 复制链接</button>
      </div>
    </div>
    <p class="share-hint">${esc(primaryHint)}</p>
    ${
      !isHttps && !isLocalUrl
        ? `<div class="notice notice-warn">${icon('info', 16)}<div><b>当前是 HTTP 局域网地址</b><span>实时查看没问题，但浏览器不会提供 PWA 安装与离线能力。要安装成应用，请使用 HTTPS 公网地址（可运行项目里的隧道脚本），或在电脑本机的 localhost 上安装。</span></div></div>`
        : ''
    }
    ${
      others.length
        ? `<section class="sheet-section share-other"><h4>其他可用地址</h4>${others
            .map(
              (x) => `<div class="share-other-row"><span><b>${esc(x.url)}</b><small>${esc(x.interface)}${x.virtual ? ' · 虚拟网卡' : ''}</small></span><button class="icon-btn" type="button" data-share-copy="${esc(x.url)}" aria-label="复制 ${esc(x.url)}">${icon('share', 16)}</button></div>`,
            )
            .join('')}</section>`
        : ''
    }
    <p class="sheet-note">${icon('info', 13)} 局域网地址无法访问时，请检查电脑防火墙是否允许端口，并确认手机没有使用流量或访客 Wi‑Fi。需要公网访问时，可运行项目附带的 <code>start-tunnel.cmd</code> 获取临时 HTTPS 地址。</p>`;
  body.onclick = async (event) => {
    const copyBtn = event.target.closest('[data-share-copy]');
    if (!copyBtn) return;
    const ok = await copyText(copyBtn.dataset.shareCopy);
    showToast(ok ? '链接已复制' : '复制失败，请长按链接手动复制', ok ? { iconName: 'check' } : { tone: 'warn' });
  };
}

async function openUpdateSheet() {
  openSheet({
    title: '检查更新',
    subtitle: `GitHub Releases · ${UPDATE_REPO}`,
    className: 'update-sheet',
    html: `<div class="share-loading"><span class="spinner"></span>正在检查最新版本…</div>`,
  });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  let release = null;
  let failure = '';
  try {
    const res = await fetch(RELEASES_API, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!res.ok) {
      failure = res.status === 403 ? 'GitHub API 暂时限流，请稍后再试，或直接打开 Releases 页面查看。' : `GitHub 返回了 HTTP ${res.status}。`;
    } else {
      release = await res.json();
    }
  } catch (err) {
    failure = err?.name === 'AbortError' ? '检查更新超时，请确认网络连接后重试。' : '无法连接 GitHub Releases，请检查网络后重试。';
  } finally {
    clearTimeout(timer);
  }
  const body = document.querySelector('#sheet-root .update-sheet .sheet-body');
  if (!body) return;
  const localMode = Boolean(window.__YISHI_LOCAL_MODE__);
  const externalAttrs = localMode ? '' : ' target="_blank" rel="noopener noreferrer"';

  if (!release) {
    body.innerHTML = `
      <div class="update-state is-error">
        <span class="update-state-ico">${icon('wifiOff', 22)}</span>
        <div><span class="cat-tag">CHECK FAILED</span><h3>暂时无法检查更新</h3><p>${esc(failure || '网络暂时不可用。')}</p></div>
      </div>
      <div class="update-actions">
        <a class="btn btn-soft full-btn" href="${esc(RELEASES_PAGE)}"${externalAttrs}>${icon('external', 15)} 打开 GitHub Releases</a>
      </div>
      <p class="sheet-note">${icon('info', 13)} 检查更新与启动开屏提示只读取 GitHub 的公开版本信息，不会上传任何设备信息。当前版本 v${esc(APP_VERSION)} 仍可正常使用。</p>`;
    return;
  }

  const latestRaw = String(release.tag_name || '').replace(/^v/i, '');
  const hasUpdate = latestRaw ? isNewerVersion(latestRaw, APP_VERSION) : false;
  const assets = Array.isArray(release.assets) ? release.assets : [];
  const apk = assets.find((a) => /^yishi-tft-android-v.*\.apk$/i.test(a.name || '')) || assets.find((a) => /\.apk$/i.test(a.name || ''));
  const downloadUrl = safeUpdateUrl(apk?.browser_download_url || release.html_url);
  const releaseUrl = safeUpdateUrl(release.html_url);
  const notes = briefReleaseNotes(release.body);
  const date = release.published_at ? new Date(release.published_at).toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }) : '';
  const apkSize = apk && Number(apk.size) > 0 ? `${(Number(apk.size) / 1048576).toFixed(2)} MB` : '';
  const legacyStorage = localMode && isNewerVersion('1.0.3', APP_VERSION);
  const storageNote = !localMode
    ? '网页 / PWA 版本由电脑上的弈势服务提供；如需脱离电脑使用，请下载 Android APK。检查更新与启动开屏提示只读取 GitHub 的公开版本信息，不会上传设备信息。'
    : legacyStorage
      ? `数据影响：你当前是 v${APP_VERSION}，升级到 v1.0.3 及之后会更换本地存储源（从 appassets 或随机端口改为 127.0.0.1:47870），旧收藏、对比与偏好不会迁移。请先记录重要收藏，再安装新版；不要先卸载旧版。`
      : 'APK 下载会交给系统浏览器打开。从 v1.0.3 起使用固定回环端口 127.0.0.1:47870，后续同签名覆盖升级会保留本机收藏与偏好；若端口 47870 被其他应用占用而回退随机端口，该次会话的本地状态可能无法保留。安装包不需要电脑或隧道。';

  body.innerHTML = `
    <div class="update-state ${hasUpdate ? 'is-new' : ''}">
      <span class="update-state-ico">${icon(hasUpdate ? 'bolt' : 'check', 22)}</span>
      <div>
        <span class="cat-tag">${hasUpdate ? '发现新版本' : '当前已是最新'}</span>
        <h3>v${esc(latestRaw || '—')}${hasUpdate ? ` <small>当前 v${esc(APP_VERSION)}</small>` : ''}</h3>
        <p>${hasUpdate ? '新版本已发布到 GitHub Releases。' : `你正在使用最新的 v${esc(APP_VERSION)}。`}</p>
      </div>
    </div>
    ${
      hasUpdate && notes
        ? `<div class="update-notes"><h4>更新内容</h4><p>${esc(notes)}${String(release.body || '').length > 420 ? '…' : ''}</p></div>`
        : ''
    }
    <div class="update-meta">
      ${apk ? `<span>APK ${esc(apkSize)}</span>` : `<span>Release 资产</span>`}
      ${date ? `<span>${esc(date)}</span>` : ''}
      <span>${localMode ? 'Android 安装版' : 'Web / PWA'}</span>
    </div>
    <div class="update-actions">
      ${hasUpdate ? `<a class="btn btn-primary full-btn" href="${esc(downloadUrl)}"${externalAttrs}>${icon('download', 17)} 下载新版本 v${esc(latestRaw)}</a>` : ''}
      <a class="btn btn-soft full-btn" href="${esc(releaseUrl)}"${externalAttrs}>${icon('external', 15)} 查看 Release 详情</a>
    </div>
    <p class="sheet-note">${icon('info', 13)} ${
      storageNote
    }</p>`;
}

/**
 * 启动开屏更新提示。默认开启；勾选「下次不再提示」后写入偏好，可在「我的 → 应用更新」重新开启。
 * 离线时静默跳过；WebDriver 下的既有自动化默认不弹，专用用例可用 localStorage 标记强制验证。
 */
export async function maybePromptStartupUpdate() {
  if (startupPromptShown) return;
  if (state.prefs.updateStartupPrompt === false) return;
  if (navigator.onLine === false) return;
  if (navigator.webdriver && localStorage.getItem('yishi:v1:test-startup-update') !== '1') return;
  startupPromptShown = true;
  openSheet({
    title: '开屏提示',
    subtitle: `弈势 v${APP_VERSION} · 启动时自动检查更新`,
    className: 'update-sheet startup-update-sheet',
    html: `<div class="share-loading"><span class="spinner"></span>正在检查新版本…</div>`,
  });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  let release = null;
  let failure = '';
  try {
    const res = await fetch(RELEASES_API, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!res.ok) failure = res.status === 403 ? 'GitHub API 暂时限流，请稍后再试，或直接打开 Releases 页面查看。' : `GitHub 返回了 HTTP ${res.status}。`;
    else release = await res.json();
  } catch (err) {
    failure = err?.name === 'AbortError' ? '检查更新超时，请确认网络连接后重试。' : '无法连接 GitHub Releases，请检查网络后重试。';
  } finally {
    clearTimeout(timer);
  }
  const body = document.querySelector('#sheet-root .startup-update-sheet .sheet-body');
  if (!body) return;
  const localMode = Boolean(window.__YISHI_LOCAL_MODE__);
  const externalAttrs = localMode ? '' : ' target="_blank" rel="noopener noreferrer"';
  const latestRaw = release ? String(release.tag_name || '').replace(/^v/i, '') : '';
  const hasUpdate = latestRaw ? isNewerVersion(latestRaw, APP_VERSION) : false;
  const assets = Array.isArray(release?.assets) ? release.assets : [];
  const apk = assets.find((a) => /^yishi-tft-android-v.*\.apk$/i.test(a.name || '')) || assets.find((a) => /\.apk$/i.test(a.name || ''));
  const downloadUrl = safeUpdateUrl(apk?.browser_download_url || release?.html_url);
  const releaseUrl = safeUpdateUrl(release?.html_url || RELEASES_PAGE);
  const notes = release ? briefReleaseNotes(release.body) : '';
  let content = '';
  if (!release) {
    content = `<div class="update-state is-error"><span class="update-state-ico">${icon('wifiOff', 22)}</span><div><span class="cat-tag">CHECK FAILED</span><h3>暂时无法检查更新</h3><p>${esc(failure || '网络暂时不可用。')}</p></div></div>
      <div class="update-actions"><a class="btn btn-soft full-btn" href="${esc(RELEASES_PAGE)}"${externalAttrs}>${icon('external', 15)} 打开 GitHub Releases</a></div>`;
  } else if (hasUpdate) {
    const size = apk && Number(apk.size) > 0 ? `${(Number(apk.size) / 1048576).toFixed(2)} MB` : '';
    content = `<div class="update-state is-new"><span class="update-state-ico">${icon('bolt', 22)}</span><div><span class="cat-tag">发现新版本</span><h3>v${esc(latestRaw)} <small>当前 v${esc(APP_VERSION)}</small></h3><p>${localMode ? '新版本已发布，下载后打开即可覆盖安装。' : '新版本已发布到 GitHub Releases。'}</p></div></div>
      ${notes ? `<div class="update-notes"><h4>更新内容</h4><p>${esc(notes)}${String(release.body || '').length > 420 ? '…' : ''}</p></div>` : ''}
      <div class="update-meta"><span>APK ${esc(size || 'Release 资产')}</span><span>${localMode ? 'Android 安装版' : 'Web / PWA'}</span></div>
      <div class="update-actions"><a class="btn btn-primary full-btn" href="${esc(downloadUrl)}"${externalAttrs}>${icon('download', 17)} 下载新版本 v${esc(latestRaw)}</a><a class="btn btn-soft full-btn" href="${esc(releaseUrl)}"${externalAttrs}>${icon('external', 15)} 查看 Release 详情</a></div>`;
  } else {
    content = `<div class="update-state"><span class="update-state-ico">${icon('check', 22)}</span><div><span class="cat-tag">当前已是最新</span><h3>v${esc(APP_VERSION)}</h3><p>启动检查完成，你正在使用最新版本。</p></div></div>
      <div class="update-actions"><a class="btn btn-primary full-btn" href="#/me" data-startup-go-me>${icon('me', 16)} 去「我的」看看</a></div>`;
  }
  body.innerHTML = `${content}
    <p class="startup-update-guide">${icon('info', 13)} ${localMode ? '安装引导：下载 APK 后点开并按系统提示覆盖安装；同签名会保留本机收藏、偏好与阵容草稿。' : '使用引导：可随时在「我的 → 检查更新」再次查看；Android 用户可下载 APK 离线使用。'}</p>
    <label class="startup-update-check"><input type="checkbox" id="startup-update-never"> <span>下次不再提示</span></label>
    <div class="startup-update-actions"><button class="btn btn-soft full-btn" type="button" data-startup-close>稍后再说</button></div>
    <p class="sheet-note">${icon('info', 13)} 启动检查只读取 GitHub 的公开版本信息；关闭本提示不影响手动检查更新。勾选「下次不再提示」后可在「我的 → 应用更新」重新开启。</p>`;
  body.addEventListener('change', (event) => {
    const input = event.target.closest('#startup-update-never');
    if (!input) return;
    savePrefs({ updateStartupPrompt: !input.checked });
    showToast(input.checked ? '已设置：下次启动不再自动弹出' : '已开启：每次启动仍会给出开屏提示');
  });
  body.addEventListener('click', (event) => {
    if (event.target.closest('[data-startup-close]')) closeSheet();
    else if (event.target.closest('[data-startup-go-me]')) closeSheet();
  });
}

export function mountMe(root) {
  const favoritesList = root.querySelector('#me-favorites-list');
  root.querySelector('.favorites-card .mini-seg')?.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-fav-tab]');
    if (!btn) return;
    state.ui.meFavTab = btn.dataset.favTab === 'comps' ? 'comps' : 'units';
    root.querySelectorAll('[data-fav-tab]').forEach((el) => {
      const active = el.dataset.favTab === state.ui.meFavTab;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-selected', String(active));
    });
    if (favoritesList) favoritesList.innerHTML = favoriteListHtml();
    if (state.prefs.haptics) vibrate(6);
  });

  root.querySelector('.compare-card')?.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-me-remove-compare]');
    if (!btn) return;
    removeCompare(btn.dataset.meRemoveCompare);
    event.preventDefault();
    window.dispatchEvent(new CustomEvent('yishi:rerender', { detail: { preserveScroll: true } }));
  });
  root.querySelector('.favorites-card')?.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-me-remove-fav]');
    if (!btn) return;
    const type = btn.dataset.meRemoveFav;
    if (type === 'units' || type === 'comps') {
      toggleFavorite(type, btn.dataset.id);
      window.dispatchEvent(new CustomEvent('yishi:rerender', { detail: { preserveScroll: true } }));
      showToast('已取消收藏');
    }
  });

  root.querySelectorAll('[data-pref-toggle]').forEach((input) => {
    input.addEventListener('change', () => {
      const key = input.dataset.prefToggle;
      if (key === 'autoRefresh' || key === 'haptics' || key === 'updateStartupPrompt') {
        savePrefs({ [key]: input.checked });
        showToast(
          key === 'autoRefresh'
            ? input.checked ? '已开启自动同步' : '已关闭自动同步，仍可手动刷新'
            : key === 'haptics'
              ? input.checked ? '已开启触感反馈' : '已关闭触感反馈'
              : input.checked ? '已开启启动更新提示' : '已关闭启动更新提示，仍可手动检查更新',
        );
        if (key === 'haptics' && input.checked) vibrate(8);
        if (key === 'autoRefresh' && input.checked) window.dispatchEvent(new CustomEvent('yishi:check-updates'));
      }
    });
  });

  root.querySelector('[data-me-install]')?.addEventListener('click', async () => {
    if (state.standalone) {
      showToast('当前已经在应用模式中运行');
      return;
    }
    if (state.installPrompt) {
      const prompt = state.installPrompt;
      state.installPrompt = null;
      prompt.prompt();
      try {
        const choice = await prompt.userChoice;
        if (choice?.outcome === 'accepted') showToast('安装请求已发送，请按系统提示完成');
        else showToast('已取消安装，可随时再试');
      } catch {
        showToast('安装没有完成，可查看安装说明手动添加', { tone: 'warn' });
      }
    } else {
      openInstallGuideSheet();
    }
  });
  root.querySelectorAll('[data-me-install-guide]').forEach((btn) => btn.addEventListener('click', openInstallGuideSheet));
  root.querySelector('[data-me-share]')?.addEventListener('click', openShareSheet);
  root.querySelector('[data-me-update]')?.addEventListener('click', openUpdateSheet);

  root.querySelector('[data-me-clear]')?.addEventListener('click', async () => {
    const ok = await confirmSheet({
      title: '清除本地数据？',
      message: '会清空这台设备上的收藏、对比、偏好与离线快照。不会影响实时数据源，也不会删除其他设备的数据。',
      confirmLabel: '清除并刷新',
      danger: true,
    });
    if (!ok) return;
    clearAllLocalData();
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => caches.delete(key)));
      }
    } catch {
      /* noop */
    }
    showToast('本地数据已清除，正在重新加载…');
    setTimeout(() => location.reload(), 500);
  });
}
