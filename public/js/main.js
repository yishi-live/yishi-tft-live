import {
  state,
  hydrateCatalog,
  loadCachedCatalog,
  saveCachedCatalog,
  loadCachedMeta,
  storeSnapshot,
  getCachedMeta,
  savePrefs,
  filterKey,
  toggleFavorite,
  toggleCompare,
  currentFilterLabel,
  getRouteMeta,
} from './state.js';
import { fetchCatalog, fetchStatus, fetchBootstrap, fetchMeta, refreshMeta } from './api.js';
import { icon, brandMark } from './icons.js';
import { esc, fmtPct, fmtAvg, fmtCompact, fmtClock, vibrate, CATEGORY_LABELS } from './util.js';
import { openSheet, closeSheet, showToast, copyText } from './ui.js';
import { brandBar, snapshotNotice, skeletonRows, heroRow, compCard } from './components.js';
import * as HomeView from './views/home.js';
import * as HeroesView from './views/heroes.js';
import * as HeroView from './views/hero.js';
import * as CompsView from './views/comps.js';
import * as CompView from './views/comp.js';
import * as ItemsView from './views/items.js';
import * as MeView from './views/me.js';
import * as CompareView from './views/compare.js';
import * as PlannerView from './views/planner.js';

const VIEWS = {
  home: { render: HomeView.renderHome, mount: HomeView.mountHome },
  heroes: { render: HeroesView.renderHeroes, mount: HeroesView.mountHeroes },
  hero: { render: HeroView.renderHero, mount: HeroView.mountHero },
  comps: { render: CompsView.renderComps, mount: CompsView.mountComps },
  comp: { render: CompView.renderComp, mount: CompView.mountComp },
  items: { render: ItemsView.renderItems, mount: ItemsView.mountItems },
  me: { render: MeView.renderMe, mount: MeView.mountMe },
  compare: { render: CompareView.renderCompare, mount: CompareView.mountCompare },
  planner: { render: PlannerView.renderPlanner, mount: PlannerView.mountPlanner },
};

const FALLBACK_FILTERS = {
  days: [
    { id: 1, label: '近 1 天', short: '1天' },
    { id: 3, label: '近 3 天', short: '3天' },
    { id: 7, label: '近 7 天', short: '7天' },
  ],
  ranks: [
    { id: 'all', label: '全段位', hint: '黑铁至王者' },
    { id: 'platinum', label: '铂金+', hint: '铂金及以上 · 推荐' },
    { id: 'diamond', label: '钻石+', hint: '钻石及以上' },
    { id: 'master', label: '大师+', hint: '大师及以上 · 高分局' },
  ],
};

const TIER_NAMES = {
  IRON: '黑铁',
  BRONZE: '青铜',
  SILVER: '白银',
  GOLD: '黄金',
  PLATINUM: '铂金',
  EMERALD: '翡翠',
  DIAMOND: '钻石',
  MASTER: '大师',
  GRANDMASTER: '宗师',
  CHALLENGER: '王者',
};

const TABS = [
  { id: 'home', href: '#/home', label: '首页', icon: 'home' },
  { id: 'heroes', href: '#/heroes', label: '英雄', icon: 'heroes' },
  { id: 'comps', href: '#/comps', label: '阵容', icon: 'comps' },
  { id: 'items', href: '#/items', label: '装备', icon: 'items' },
  { id: 'me', href: '#/me', label: '我的', icon: 'me' },
];

const TITLES = {
  home: '弈势 · 云顶之弈实时数据',
  heroes: '英雄强度榜 · 弈势',
  comps: '阵容雷达 · 弈势',
  items: '装备与羁绊 · 弈势',
  me: '我的 · 弈势',
  compare: '英雄对比 · 弈势',
  planner: '阵容工坊 · 弈势',
};

let currentRouteKey = '';
let currentViewName = '';
let eventSource = null;
let pollTimer = null;
let booting = true;
let refreshing = false;
let syncInFlight = false;

const $ = (selector, root = document) => root.querySelector(selector);

/* ----------------------------- 路由 ----------------------------- */

function parseHash() {
  const raw = (location.hash || '#/home').replace(/^#\/?/, '');
  const clean = raw.split('?')[0].replace(/\/+$/, '');
  const path = `/${clean || 'home'}`;
  state.route.path = path;
  const meta = getRouteMeta();
  return { ...meta, path };
}

function setRecordInRoute(route) {
  state.route = { ...route };
}

function goBack() {
  if (window.history.length > 1) window.history.back();
  else location.hash = '#/me';
}

function updateTabbar(route) {
  const tabbar = $('#tabbar');
  if (!tabbar) return;
  const detail = ['hero', 'comp', 'compare', 'planner'].includes(route.name);
  tabbar.hidden = detail;
  document.body.classList.toggle('is-detail-route', detail);
  document.body.classList.toggle('is-tab-route', !detail);
  const activeId = route.name === 'hero' ? 'heroes' : route.name === 'comp' ? 'comps' : route.name === 'compare' || route.name === 'planner' ? '' : route.name;
  tabbar.querySelectorAll('.tab-item').forEach((el) => {
    const active = el.dataset.tab === activeId;
    el.classList.toggle('is-active', active);
    if (active) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
}

function buildTabbar() {
  const tabbar = $('#tabbar');
  if (!tabbar) return;
  tabbar.innerHTML = TABS.map(
    (t) => `<a class="tab-item" href="${t.href}" data-tab="${t.id}"><span class="tab-ico">${icon(t.icon, 22)}</span><span class="tab-label">${t.label}</span></a>`,
  ).join('');
}

/* -------------------------- 首次启动 / 数据 -------------------------- */

function fallbackFilters() {
  return FALLBACK_FILTERS;
}

function applyStatus(status) {
  if (!status) return;
  state.status = status;
  if (status.filters?.days && status.filters?.ranks) state.filters = status.filters;
  if (status.defaults) state.defaults = status.defaults;
  const validDays = state.filters?.days?.some((d) => d.id === state.filter.days);
  const validRank = state.filters?.ranks?.some((r) => r.id === state.filter.rank);
  if (!validDays || !validRank) {
    const fallback = state.defaults || { days: 3, rank: 'platinum' };
    savePrefs({ days: fallback.days, rank: fallback.rank });
    state.filter = { days: fallback.days, rank: fallback.rank };
    savePrefs({});
  }
}

function renderFatal(title, detail) {
  const view = $('#view');
  if (!view) return;
  const tabbar = $('#tabbar');
  if (tabbar) tabbar.hidden = true;
  view.innerHTML = `
    <div class="boot-screen">
      <div class="boot-brand">${brandMark(52)}<div><b>弈势</b><small>TFT LIVE</small></div></div>
      <div class="boot-error-card">
        <div class="boot-error-ico">${icon('wifiOff', 28)}</div>
        <h1>${esc(title)}</h1>
        <p>${esc(detail || '请确认网络连接后重试。')}</p>
        <div class="boot-error-actions">
          <button class="btn btn-primary" type="button" data-action="retry-boot">${icon('refresh', 17)} 重新加载</button>
        </div>
        <small>如果是在手机上访问，请确认服务器正在运行、手机与电脑在同一网络；或稍后再试。</small>
      </div>
    </div>`;
  window.__YISHI_BOOTED__ = true;
}

function renderBlocking() {
  const view = $('#view');
  if (!view) return;
  const label = currentFilterLabel();
  const isError = !state.metaLoading && state.metaError;
  const detail = state.metaError || '正在获取最新的英雄、阵容与装备数据…';
  view.innerHTML = `
    ${brandBar({ refresh: true, search: false })}
    <div class="view blocking-view">
      <div class="page-heading">
        <div class="page-heading-copy">
          <div class="eyebrow">${isError ? 'CONNECTION ISSUE' : 'LOADING LIVE DATA'}</div>
          <h1>${isError ? '数据暂时没有赶上' : '正在读取版本数据'}</h1>
          <p>${esc(isError ? '实时源暂时不可用，已保留你的操作与网络设置。' : `正在加载 ${label.rank} · ${label.days} 的快照。`)}</p>
        </div>
      </div>
      <div class="context-row">
        <button class="filter-trigger" type="button" data-action="open-filter">${icon('sliders', 16)}<span>${esc(label.rank)} · ${esc(label.days)}</span>${icon('chevronDown', 14)}</button>
        <span class="update-pill"><span class="live-indicator is-stale"><i class="live-dot"></i><span>${isError ? '暂不可用' : '加载中'}</span></span></span>
      </div>
      ${isError ? `<div class="notice notice-warn">${icon('wifiOff', 16)}<div><b>无法获取该范围的数据</b><span>${esc(detail)}</span></div></div><div class="blocking-actions"><button class="btn btn-primary" type="button" data-action="retry-meta">${icon('refresh', 17)} 再试一次</button><button class="btn btn-soft" type="button" data-action="open-filter">换个数据范围</button></div>` : `<div class="loading-line"><span class="spinner"></span>${esc(detail)}</div>${skeletonRows(5, 'hero')}`}
    </div>`;
  updateTabbar(state.route);
}

async function ensureMetaOnBoot() {
  const key = filterKey();
  const cached = getCachedMeta(key);
  if (cached) {
    state.snapshot = cached;
    state.metaLoading = false;
  } else {
    state.metaLoading = true;
    state.snapshot = null;
  }
  // 先把缓存放上屏，再请求实时接口；没有缓存则等接口返回后一起渲染，避免闪烁
  if (cached) renderRoute({ preserveScroll: false, animation: false, initial: true });
  try {
    const data = await fetchMeta(state.filter.days, state.filter.rank);
    if (filterKey() !== key) return;
    storeSnapshot(data);
    state.snapshot = data;
    state.metaLoading = false;
    state.metaError = null;
    if (!cached) renderRoute({ preserveScroll: false, animation: true, initial: true });
    else if (data.updatedAt !== cached.updatedAt || data.stale !== cached.stale || data.fetchedAt !== cached.fetchedAt) renderRoute({ preserveScroll: true, animation: false });
  } catch (err) {
    if (filterKey() !== key) return;
    state.metaLoading = false;
    state.metaError = err?.message || '加载失败';
    if (cached) {
      renderRoute({ preserveScroll: true, animation: false });
      if (state.online) showToast('实时更新失败，当前展示最近一次缓存', { tone: 'warn' });
    } else {
      renderRoute({ preserveScroll: false, animation: false });
    }
  }
}

async function syncActiveFromServer(source, eventData = null) {
  if (syncInFlight) return;
  const key = filterKey();
  if (eventData?.key && eventData.key !== key) return;
  if (source === 'sse' && eventData?.updatedAt && state.snapshot?.filter?.key === key && eventData.updatedAt === state.snapshot.updatedAt) return;
  syncInFlight = true;
  try {
    const data = await fetchMeta(state.filter.days, state.filter.rank);
    if (filterKey() !== key) return;
    const changed = !state.snapshot || state.snapshot.filter?.key !== key || data.updatedAt !== state.snapshot.updatedAt || data.fetchedAt !== state.snapshot.fetchedAt || data.stale !== state.snapshot.stale;
    storeSnapshot(data);
    state.snapshot = data;
    state.pendingUpdate = false;
    clearUpdateBadge();
    if (changed) {
      renderRoute({ preserveScroll: true, animation: false });
      if (source !== 'poll') showToast(`已同步最新数据 · ${fmtClock(data.updatedAt)}`, { iconName: 'refresh', duration: 2200 });
    }
    state.sseConnected = Boolean(eventSource && eventSource.readyState === 1);
  } catch {
    /* 保留当前快照，由下一次轮询或 SSE 再尝试 */
  } finally {
    syncInFlight = false;
  }
}

async function checkForUpdates() {
  if (!state.online) return;
  if (syncInFlight || state.metaLoading) return;
  try {
    const status = await fetchStatus();
    state.status = status;
    if (status.filters?.days && status.filters?.ranks) state.filters = status.filters;
    const key = filterKey();
    const rec = status.snapshots?.find((s) => s.key === key);
    if (rec && state.snapshot) {
      const newer = Number(rec.fetchedAt) > Number(state.snapshot.fetchedAt || 0) || rec.updatedAt !== state.snapshot.updatedAt || (rec.stale === false && state.snapshot.stale === true);
      if (newer) {
        if (state.prefs.autoRefresh) await syncActiveFromServer('poll');
        else markPendingUpdate();
      }
    }
  } catch {
    /* 状态校对失败不打断用户 */
  }
}

async function manualRefresh() {
  if (refreshing) return;
  refreshing = true;
  document.querySelectorAll('.refresh-btn').forEach((b) => b.classList.add('is-spinning'));
  if (state.prefs.haptics) vibrate(8);
  try {
    const data = await refreshMeta(state.filter.days, state.filter.rank);
    storeSnapshot(data);
    if (state.snapshot?.filter?.key === data.filter?.key || !state.snapshot) {
      state.snapshot = data;
      state.metaError = null;
      state.metaLoading = false;
    }
    state.pendingUpdate = false;
    clearUpdateBadge();
    renderRoute({ preserveScroll: true, animation: false });
    if (data.throttled) showToast('刚刚已同步过，稍后再试');
    else if (data.refreshFailed) showToast('上游暂时繁忙，继续展示最近一次快照', { tone: 'warn' });
    else showToast(`已同步最新数据 · ${fmtClock(data.updatedAt)}`, { iconName: 'refresh' });
  } catch (err) {
    showToast(err?.message || '刷新失败，请稍后重试', { tone: 'error', iconName: 'info' });
  } finally {
    refreshing = false;
    document.querySelectorAll('.refresh-btn').forEach((b) => b.classList.remove('is-spinning'));
  }
}

function markPendingUpdate() {
  state.pendingUpdate = true;
  document.querySelectorAll('.refresh-btn').forEach((b) => b.classList.add('has-update'));
}

function clearUpdateBadge() {
  document.querySelectorAll('.refresh-btn').forEach((b) => b.classList.remove('has-update'));
}

async function switchFilter(days, rank) {
  if (days === state.filter.days && rank === state.filter.rank) {
    closeSheet();
    return;
  }
  savePrefs({ days, rank });
  state.filter = { days, rank };
  state.ui.heroLimit = 15;
  state.ui.compLimit = 10;
  state.ui.itemLimit = 12;
  state.ui.traitLimit = 12;
  state.pendingUpdate = false;
  clearUpdateBadge();
  const key = filterKey();
  const cached = getCachedMeta(key);
  state.metaError = null;
  state.metaLoading = true;
  state.snapshot = cached || null;
  renderRoute({ preserveScroll: false, animation: false, scrollTop: true });
  try {
    const data = await fetchMeta(days, rank);
    if (filterKey() !== key) return;
    storeSnapshot(data);
    state.snapshot = data;
    state.metaLoading = false;
    state.metaError = null;
    renderRoute({ preserveScroll: Boolean(cached), animation: false });
  } catch (err) {
    if (filterKey() !== key) return;
    state.metaLoading = false;
    state.metaError = err?.message || '加载失败';
    renderRoute({ preserveScroll: Boolean(cached), animation: false });
    if (cached) showToast('实时更新失败，当前展示本地缓存', { tone: 'warn' });
  }
}

/* ----------------------------- 渲染 ----------------------------- */

function titleFor(route) {
  if (route.name === 'hero') {
    const meta = state.championById.get(route.params.id);
    return meta ? `${meta.name} · 英雄数据 · 弈势` : TITLES.heroes;
  }
  if (route.name === 'comp') {
    const comp = state.snapshot?.comps?.find((c) => c.id === route.params.id);
    return comp ? `${comp.title} · 阵容详情 · 弈势` : TITLES.comps;
  }
  return TITLES[route.name] || TITLES.home;
}

function renderRoute({ preserveScroll = false, animation = true, scrollTop = false, initial = false, route = null } = {}) {
  if (route) setRecordInRoute(route);
  else state.route = parseHash();
  const current = state.route;
  const view = $('#view');
  if (!view) return;
  const changed = current.key !== currentRouteKey;
  if (changed) currentRouteKey = current.key;
  const scrollBefore = window.scrollY || 0;
  view.classList.toggle('no-enter', !animation);
  if (!state.catalog) {
    renderFatal('基础数据还没有准备好', '无法加载本地或线上的游戏目录数据。');
    return;
  }
  if (!state.snapshot) {
    renderBlocking();
    updateTabbar(current);
    document.title = titleFor(current);
    if (scrollTop || changed || initial) {
      requestAnimationFrame(() => window.scrollTo(0, 0));
    }
    return;
  }
  const mod = VIEWS[current.name] || VIEWS.home;
  if (currentViewName === 'planner' && current.name !== 'planner') {
    try {
      PlannerView.leavePlanner?.();
    } catch {
      /* 忽略方向恢复失败 */
    }
  }
  let html;
  try {
    html = mod.render(current);
  } catch (err) {
    console.error('[render]', err);
    html = `<div class="view"><div class="empty-state">${icon('info', 30)}<h3>页面渲染遇到问题</h3><p>${esc(err?.message || '未知错误')}</p><button class="btn btn-primary" type="button" data-action="reload-page">重新加载</button></div></div>`;
  }
  // 保留滚动条位置：先记录，再替换 DOM，mount 完成后的下一帧恢复
  const y = scrollBefore;
  view.innerHTML = html;
  try {
    mod.mount?.(view, current);
  } catch (err) {
    console.error('[mount]', err);
  }
  updateTabbar(current);
  document.title = titleFor(current);
  currentViewName = current.name;
  document.body.classList.toggle('is-home', current.name === 'home');
  document.body.classList.toggle('is-planner', current.name === 'planner');
  if (!animation) {
    requestAnimationFrame(() => view.classList.remove('no-enter'));
  }
  if (scrollTop || (changed && !preserveScroll) || initial) {
    requestAnimationFrame(() => window.scrollTo(0, 0));
  } else if (preserveScroll) {
    requestAnimationFrame(() => window.scrollTo(0, y));
  }
}

/* -------------------------- 全局交互（动作委托） -------------------------- */

async function handleShare(el) {
  const path = el.dataset.sharePath || '/home';
  const title = el.dataset.shareTitle || '弈势 · 云顶之弈实时数据';
  const text = el.dataset.shareText || '实时查看云顶之弈英雄胜率、阵容与装备数据。';
  const localMode = Boolean(window.__YISHI_LOCAL_MODE__);
  const url = `${location.origin}${location.pathname}#${path}`;
  if (navigator.share) {
    try {
      await navigator.share(localMode ? { title, text } : { title, text, url });
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  const ok = await copyText(localMode ? text : `${text}\n${url}`);
  if (ok) showToast(localMode ? '数据文案已复制，去粘贴分享吧' : '链接与文案已复制，去粘贴分享吧');
  else showToast('复制失败，请手动复制地址栏链接', { tone: 'warn' });
}

function onDocumentClick(event) {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  switch (action) {
    case 'open-search':
      event.preventDefault();
      openSearchOverlay();
      break;
    case 'refresh':
      event.preventDefault();
      manualRefresh();
      break;
    case 'retry-boot':
      event.preventDefault();
      location.reload();
      break;
    case 'open-filter':
      event.preventDefault();
      openFilterSheet();
      break;
    case 'open-info':
      event.preventDefault();
      MeView.openInfoSheet();
      break;
    case 'open-item':
      event.preventDefault();
      ItemsView.openItemSheet(el.dataset.itemId);
      break;
    case 'open-trait':
      event.preventDefault();
      ItemsView.openTraitSheet(el.dataset.traitId);
      break;
    case 'open-compare-picker':
      event.preventDefault();
      CompareView.openComparePickerSheet();
      break;
    case 'toggle-fav': {
      event.preventDefault();
      const type = el.dataset.favType;
      const id = el.dataset.favId;
      if (type !== 'units' && type !== 'comps') break;
      const active = toggleFavorite(type, id);
      if (state.prefs.haptics) vibrate(6);
      showToast(active ? (type === 'units' ? '已收藏英雄' : '已收藏阵容') : '已取消收藏');
      renderRoute({ preserveScroll: true, animation: false });
      break;
    }
    case 'toggle-compare': {
      event.preventDefault();
      const id = el.dataset.unitId;
      const res = toggleCompare(id);
      if (res.reason === 'full') {
        showToast('最多同时对比 3 位英雄，先移除一位再添加', { tone: 'warn' });
        break;
      }
      if (state.prefs.haptics) vibrate(6);
      if (res.added) showToast(`已加入对比（${res.count}/3）${res.count >= 2 ? ' · 点击按钮进入对比' : ''}`);
      else showToast('已从对比中移除');
      renderRoute({ preserveScroll: true, animation: false });
      break;
    }
    case 'share':
      event.preventDefault();
      handleShare(el);
      break;
    case 'go-back':
      event.preventDefault();
      goBack();
      break;
    case 'skip-main':
      event.preventDefault();
      $('#view')?.focus();
      break;
    case 'retry-meta':
      event.preventDefault();
      if (state.filter) switchFilterForce();
      break;
    case 'reload-page':
      location.reload();
      break;
    default:
      break;
  }
}

async function switchFilterForce() {
  const { days, rank } = state.filter;
  state.metaLoading = true;
  state.metaError = null;
  renderRoute({ preserveScroll: false, animation: false });
  try {
    const data = await fetchMeta(days, rank);
    if (filterKey() !== filterKey(days, rank)) return;
    storeSnapshot(data);
    state.snapshot = data;
    state.metaLoading = false;
    renderRoute({ preserveScroll: false, animation: false });
  } catch (err) {
    state.metaLoading = false;
    state.metaError = err?.message || '加载失败';
    renderRoute({ preserveScroll: false, animation: false });
  }
}

/* ----------------------------- 筛选浮层 ----------------------------- */

function rankDescription(rank) {
  const r = (state.filters?.ranks || FALLBACK_FILTERS.ranks).find((x) => x.id === rank);
  if (!r) return '';
  if (Array.isArray(r.tiers) && r.tiers.length) return `${r.hint || ''}（${r.tiers.map((t) => TIER_NAMES[t] || t).join(' / ')}）`.trim();
  return r.hint || '';
}

function openFilterSheet() {
  const filters = state.filters || fallbackFilters();
  let draft = { days: state.filter.days, rank: state.filter.rank };
  const currentKey = filterKey(draft.days, draft.rank);
  const matchingSnapshot = state.snapshot?.filter?.key === currentKey ? state.snapshot : null;
  const html = `
    <div class="filter-sheet">
      <p class="filter-intro">${icon('info', 15)}<span>数据范围同时作用于首页、英雄、阵容、装备与对比。切换后会读取对应快照，通常只需几秒。</span></p>
      <section class="filter-group" aria-labelledby="filter-rank-label">
        <h3 id="filter-rank-label">段位范围</h3>
        <div class="filter-options filter-ranks" role="radiogroup" aria-labelledby="filter-rank-label">
          ${filters.ranks
            .map(
              (r) => `<button class="filter-option ${draft.rank === r.id ? 'is-selected' : ''}" type="button" role="radio" aria-checked="${draft.rank === r.id}" data-filter-rank="${esc(r.id)}">
              <span class="filter-radio" aria-hidden="true"><i></i></span>
              <span class="filter-option-text"><b>${esc(r.label)}</b><small>${esc(r.hint || '')}</small></span>
            </button>`,
            )
            .join('')}
        </div>
        <p class="filter-help" id="filter-rank-help">${esc(rankDescription(draft.rank))}</p>
      </section>
      <section class="filter-group" aria-labelledby="filter-days-label">
        <h3 id="filter-days-label">统计时间窗口</h3>
        <div class="filter-options filter-days" role="radiogroup" aria-labelledby="filter-days-label">
          ${filters.days
            .map((d) => `<button class="filter-day ${draft.days === d.id ? 'is-selected' : ''}" type="button" role="radio" aria-checked="${draft.days === d.id}" data-filter-days="${d.id}"><b>${esc(d.label)}</b><small>${d.id === 1 ? '最新手感' : d.id === 3 ? '版本主流' : '更长周期'}</small></button>`)
            .join('')}
        </div>
        <p class="filter-help">时间窗口越短越贴近当下手感，越长样本越稳；榜单默认使用近 3 天。</p>
      </section>
      <div class="filter-sample" id="filter-sample"></div>
      <div class="filter-actions">
        <button class="btn btn-ghost" type="button" data-filter-cancel>取消</button>
        <button class="btn btn-primary" type="button" data-filter-apply>${icon('check', 17)} 应用并刷新</button>
      </div>
    </div>`;
  openSheet({
    title: '选择数据范围',
    subtitle: '段位 × 时间窗口',
    html,
    className: 'filter-sheet-wrap',
    onMount({ body, close }) {
      const help = body.querySelector('#filter-rank-help');
      const sampleEl = body.querySelector('#filter-sample');
      const sync = () => {
        body.querySelectorAll('[data-filter-rank]').forEach((btn) => {
          const on = btn.dataset.filterRank === draft.rank;
          btn.classList.toggle('is-selected', on);
          btn.setAttribute('aria-checked', String(on));
        });
        body.querySelectorAll('[data-filter-days]').forEach((btn) => {
          const on = Number(btn.dataset.filterDays) === Number(draft.days);
          btn.classList.toggle('is-selected', on);
          btn.setAttribute('aria-checked', String(on));
        });
        help.textContent = rankDescription(draft.rank);
        const draftKey = filterKey(draft.days, draft.rank);
        const snap = draftKey === currentKey ? matchingSnapshot : getCachedMeta(draftKey);
        if (snap) {
          const d = filters.days.find((x) => x.id === draft.days)?.label || `近 ${draft.days} 天`;
          const r = filters.ranks.find((x) => x.id === draft.rank)?.label || draft.rank;
          sampleEl.innerHTML = `<span class="sample-dot"></span><span>${esc(r)} · ${esc(d)} 约有 <b class="num">${fmtCompact(snap.sample)}</b> 场样本${draftKey === currentKey ? '（当前）' : '（已缓存，切换更快）'}</span>`;
        } else {
          sampleEl.innerHTML = `<span class="sample-dot"></span><span>该范围尚未缓存，应用后将从实时数据源抓取。</span>`;
        }
      };
      body.addEventListener('click', (event) => {
        const r = event.target.closest('[data-filter-rank]');
        const d = event.target.closest('[data-filter-days]');
        if (r) {
          draft.rank = r.dataset.filterRank;
          if (state.prefs.haptics) vibrate(5);
          sync();
        } else if (d) {
          draft.days = Number(d.dataset.filterDays);
          if (state.prefs.haptics) vibrate(5);
          sync();
        } else if (event.target.closest('[data-filter-cancel]')) {
          close();
        } else if (event.target.closest('[data-filter-apply]')) {
          close();
          switchFilter(draft.days, draft.rank);
        }
      });
      sync();
    },
  });
}

/* ----------------------------- 全局搜索 ----------------------------- */

function searchAll(query) {
  const raw = query.trim().toLowerCase();
  if (!raw) return null;
  const tokens = raw.split(/\s+/).filter(Boolean);
  const snapshot = state.snapshot;
  const matches = (hay) => tokens.every((t) => hay.toLowerCase().includes(t));
  const unitMap = new Map((snapshot?.units || []).map((u) => [u.id, u]));
  const heroes = state.catalog.champions
    .filter((c) => matches(`${c.name} ${c.traits.join(' ')} ${c.roleLabel} ${c.id}`))
    .sort((a, b) => (unitMap.get(b.id)?.rank || 99) - (unitMap.get(a.id)?.rank || 99))
    .slice(0, 4);
  const comps = (snapshot?.comps || [])
    .filter((c) => matches(`${c.title} ${c.featured.join(' ')} ${c.units.map((id) => state.championById.get(id)?.name || '').join(' ')} ${c.traits.map((t) => t.name).join(' ')}`))
    .slice(0, 3);
  const items = (snapshot?.items || []).filter((it) => matches(`${state.itemById.get(it.id)?.name || ''} ${CATEGORY_LABELS[it.category] || ''}`)).slice(0, 4);
  const traits = (snapshot?.traitSummary || []).filter((t) => matches(`${state.traitById.get(t.id)?.name || ''}`)).slice(0, 3);
  return { heroes, comps, items, traits, unitMap, total: heroes.length + comps.length + items.length + traits.length };
}

function searchResultHtml(result) {
  if (!result) return '';
  if (!result.total) {
    return `<div class="search-empty">${icon('search', 28)}<h3>没有找到“${esc(result.query || '')}”</h3><p>试试英雄名、羁绊名或装备名，例如“洛”“法师”“水银”。</p></div>`;
  }
  const { heroes, comps, items, traits, unitMap } = result;
  const groups = [];
  if (heroes.length) {
    groups.push(`<section class="search-group"><h4>英雄 <small>${heroes.length}</small></h4>${heroes
      .map((c) => {
        const u = unitMap.get(c.id);
        return `<a class="search-result-row" href="#/hero/${encodeURIComponent(c.id)}"><img src="${esc(c.asset)}" width="40" height="40" alt="" loading="lazy" decoding="async"><span><b>${esc(c.name)}</b><small>${c.cost} 费 · ${c.traits.slice(0, 2).map(esc).join(' · ')}</small></span><em>${u ? `登顶 ${fmtPct(u.winRate, 1)}` : ''}</em>${icon('chevronRight', 14)}</a>`;
      })
      .join('')}</section>`);
  }
  if (comps.length) {
    groups.push(`<section class="search-group"><h4>阵容 <small>${comps.length}</small></h4>${comps
      .map((c) => `<a class="search-result-row" href="#/comp/${encodeURIComponent(c.id)}"><img src="${esc(state.championById.get(c.units[0])?.asset || '')}" width="40" height="40" alt="" loading="lazy" decoding="async"><span><b>${esc(c.title)}</b><small>${esc(c.leveling)} · ${c.units.length} 人成型</small></span><em>前四 ${fmtPct(c.top4Rate, 1)}</em>${icon('chevronRight', 14)}</a>`)
      .join('')}</section>`);
  }
  if (items.length) {
    groups.push(`<section class="search-group"><h4>装备 <small>${items.length}</small></h4>${items
      .map((it) => `<button class="search-result-row" type="button" data-action="open-item" data-item-id="${esc(it.id)}"><span class="search-item-ico">${(() => { const m = state.itemById.get(it.id); return m ? `<img src="${esc(m.icon)}" width="40" height="40" alt="" loading="lazy" decoding="async">` : ''; })()}</span><span><b>${esc(state.itemById.get(it.id)?.name || '')}</b><small>${esc(CATEGORY_LABELS[it.category] || '装备')}</small></span><em>前四 ${fmtPct(it.top4Rate, 1)}</em>${icon('chevronRight', 14)}</button>`)
      .join('')}</section>`);
  }
  if (traits.length) {
    groups.push(`<section class="search-group"><h4>羁绊 <small>${traits.length}</small></h4>${traits
      .map((t) => { const m = state.traitById.get(t.id); return `<button class="search-result-row" type="button" data-action="open-trait" data-trait-id="${esc(t.id)}"><span class="search-item-ico"><img src="${esc(m?.icon || '')}" width="40" height="40" alt="" loading="lazy" decoding="async"></span><span><b>${esc(m?.name || '')}</b><small>${t.isUnique ? '独特羁绊' : `最佳 ${t.units || '—'} 人档位`}</small></span><em>前四 ${fmtPct(t.top4Rate, 1)}</em>${icon('chevronRight', 14)}</button>`; })
      .join('')}</section>`);
  }
  return groups.join('');
}

function openSearchOverlay() {
  const snapshot = state.snapshot;
  const topUnit = snapshot?.units?.[0] ? state.championById.get(snapshot.units[0].id) : null;
  const topComp = snapshot?.comps?.[0];
  const topItem = snapshot?.items?.find((i) => i.category === 'completed');
  const suggestions = [topUnit?.name, topComp?.featured?.[0] || topComp?.title?.split('·')[1]?.trim(), state.itemById.get(topItem?.id)?.name, '法师', '护卫'].filter(Boolean).slice(0, 5);
  let currentResult = null;
  const html = `
    <div class="search-overlay">
      <label class="search-box search-sheet-box" for="global-search">${icon('search', 19)}<input id="global-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索英雄、阵容、装备、羁绊…" aria-label="全局搜索"><button class="search-clear" type="button" data-global-clear aria-label="清空搜索" hidden>${icon('close', 15)}</button></label>
      <div class="search-suggest" id="global-suggest"><span>试试搜索</span>${suggestions.map((s) => `<button type="button" class="search-chip" data-search-suggest="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      <div class="search-results" id="global-results" aria-live="polite">
        <div class="search-start">
          <div class="search-start-art">${icon('search', 28)}</div>
          <h3>搜点什么？</h3>
          <p>输入英雄、羁绊或装备名称；当前快照中的 ${snapshot?.units?.length || 0} 位英雄、${snapshot?.comps?.length || 0} 套阵容都能查到。</p>
        </div>
      </div>
    </div>`;
  openSheet({
    title: '全局搜索',
    subtitle: `SET ${state.catalog.setNumber} · ${snapshot?.patch?.label || ''} · 当前数据范围`,
    html,
    className: 'search-sheet',
    onMount({ body, close }) {
      const input = body.querySelector('#global-search');
      const results = body.querySelector('#global-results');
      const clear = body.querySelector('[data-global-clear]');
      const update = () => {
        const q = input.value;
        if (clear) clear.hidden = !q;
        if (!q.trim()) {
          currentResult = null;
          results.innerHTML = `<div class="search-start"><div class="search-start-art">${icon('search', 28)}</div><h3>搜点什么？</h3><p>输入英雄、羁绊或装备名称；当前快照中的 ${snapshot?.units?.length || 0} 位英雄、${snapshot?.comps?.length || 0} 套阵容都能查到。</p></div>`;
          return;
        }
        currentResult = searchAll(q);
        currentResult.query = q;
        results.innerHTML = searchResultHtml(currentResult);
      };
      input?.addEventListener('input', update);
      input?.addEventListener('search', update);
      clear?.addEventListener('click', () => {
        input.value = '';
        input.focus({ preventScroll: true });
        update();
      });
      body.addEventListener('click', (event) => {
        const sug = event.target.closest('[data-search-suggest]');
        if (sug) {
          input.value = sug.dataset.searchSuggest;
          input.focus({ preventScroll: true });
          update();
          return;
        }
        if (event.target.closest('a[href]')) close();
      });
      requestAnimationFrame(() => input?.focus({ preventScroll: true }));
    },
  });
}

/* ----------------------------- SSE / 轮询 ----------------------------- */

function connectEvents() {
  if (window.__YISHI_LOCAL_MODE__) return; // Android 安装版使用本地数据层事件，不连接 /api/events
  if (!('EventSource' in window) || eventSource) return;
  try {
    eventSource = new EventSource('/api/events');
  } catch {
    eventSource = null;
    return;
  }
  eventSource.onopen = () => {
    state.sseConnected = true;
    if (state.pendingUpdate && state.prefs.autoRefresh) syncActiveFromServer('reconnect');
    document.querySelectorAll('.live-indicator.is-offline').forEach((el) => el.classList.remove('is-offline'));
  };
  eventSource.addEventListener('hello', () => {
    state.sseConnected = true;
  });
  eventSource.addEventListener('meta', (event) => {
    let data = null;
    try {
      data = JSON.parse(event.data || '{}');
    } catch {
      return;
    }
    if (data.key !== filterKey()) return;
    if (!state.prefs.autoRefresh) {
      markPendingUpdate();
      return;
    }
    if (document.visibilityState === 'hidden') {
      state.pendingUpdate = true;
      return;
    }
    syncActiveFromServer('sse', data);
  });
  eventSource.onerror = () => {
    state.sseConnected = false;
  };
}

function startPolling() {
  clearInterval(pollTimer);
  pollTimer = setInterval(() => {
    if (document.visibilityState === 'visible' && state.online) checkForUpdates();
  }, 60 * 1000);
}

function onVisibilityChange() {
  if (document.visibilityState !== 'visible') return;
  if (state.pendingUpdate && state.prefs.autoRefresh) {
    syncActiveFromServer('visibility');
  } else {
    checkForUpdates();
  }
}

function registerServiceWorker() {
  if (window.__YISHI_LOCAL_MODE__) return; // 安装包已把全部资源与离线种子内置，无需 Service Worker
  if (!('serviceWorker' in navigator)) return;
  if (!window.isSecureContext) return;
  navigator.serviceWorker
    .register('/sw.js', { scope: '/' })
    .then((reg) => {
      state.swReady = true;
      if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
      reg.addEventListener('updatefound', () => {
        const worker = reg.installing;
        if (!worker) return;
        worker.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            showToast('新版本已就绪，重新打开应用后生效', { iconName: 'refresh', duration: 3200 });
          }
        });
      });
      // 本机 localhost（通常是电脑桌面浏览器）带宽充足：页面空闲后顺带缓存全部英雄/装备图片，离线也能完整查看
      if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
        navigator.serviceWorker.ready.then((readyReg) => {
          setTimeout(() => readyReg.active?.postMessage({ type: 'PRECACHE_ART' }), 6000);
        }).catch(() => {});
      }
    })
    .catch(() => {
      state.swReady = false;
    });
}

/* ----------------------------- 全局监听 ----------------------------- */

let globalsBound = false;
function bindGlobals() {
  if (globalsBound) return;
  globalsBound = true;
  document.addEventListener('click', onDocumentClick);
  window.addEventListener('hashchange', () => {
    const next = parseHash();
    if (booting) {
      // 回访时本地缓存已上屏、但 bootstrap 仍在后台校对：此时用户点底部导航应立即响应，不能等网络。
      if (state.catalog && state.snapshot) {
        closeSheet();
        renderRoute({ route: next, preserveScroll: false, animation: true, scrollTop: true });
      } else {
        setRecordInRoute(next);
        currentRouteKey = next.key;
      }
      return;
    }
    closeSheet();
    const changed = next.key !== currentRouteKey;
    renderRoute({ route: next, preserveScroll: false, animation: true, scrollTop: changed });
  });
  window.addEventListener('yishi:rerender', (event) => {
    if (booting) return;
    renderRoute({ preserveScroll: event.detail?.preserveScroll !== false, animation: false });
  });
  window.addEventListener('yishi:check-updates', () => checkForUpdates());
  window.addEventListener('yishi-local-updated', (event) => {
    // Android 安装版没有服务端 SSE：本地数据层刷新成功后用自定义事件通知页面，行为与 SSE 一致
    if (booting) return;
    const key = event.detail?.key;
    if (!key || key !== filterKey()) return;
    if (!state.prefs.autoRefresh) {
      markPendingUpdate();
      return;
    }
    if (document.visibilityState === 'visible') syncActiveFromServer('local', { key });
    else state.pendingUpdate = true;
  });
  window.addEventListener('online', () => {
    state.online = true;
    if (!booting) renderRoute({ preserveScroll: true, animation: false });
    if (state.pendingUpdate && state.prefs.autoRefresh) syncActiveFromServer('online');
    else checkForUpdates();
  });
  window.addEventListener('offline', () => {
    state.online = false;
    if (!booting) renderRoute({ preserveScroll: true, animation: false });
  });
  document.addEventListener('visibilitychange', () => {
    if (!booting) onVisibilityChange();
  });
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    state.installPrompt = event;
    if (!booting && state.route.name === 'me') renderRoute({ preserveScroll: true, animation: false });
  });
  window.addEventListener('appinstalled', () => {
    state.installPrompt = null;
    state.standalone = true;
    showToast('弈势已安装到你的设备');
    if (!booting && state.route.name === 'me') renderRoute({ preserveScroll: true, animation: false });
  });
  window.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openSearchOverlay();
    }
  });
}

/* ----------------------------- 启动 ----------------------------- */

async function boot() {
  booting = true;
  buildTabbar();
  bindGlobals();
  state.standalone = Boolean(window.__YISHI_LOCAL_MODE__) || window.matchMedia?.('(display-mode: standalone)')?.matches || window.navigator.standalone === true;
  state.online = navigator.onLine !== false;
  loadCachedMeta();

  const cachedCatalog = loadCachedCatalog();
  if (cachedCatalog) {
    hydrateCatalog(cachedCatalog);
    state.catalogSource = 'cache';
  }
  state.route = parseHash();
  currentRouteKey = state.route.key;
  window.scrollTo(0, 0);

  // 回访加速：已有目录与当前筛选快照时立即上屏，随后再用 bootstrap 无感校对更新
  let paintedFromCache = false;
  const cachedMeta = state.catalog ? getCachedMeta(filterKey()) : null;
  if (state.catalog && cachedMeta) {
    state.filters = fallbackFilters();
    applyStatus({ filters: state.filters, defaults: { days: 3, rank: 'platinum' } });
    state.snapshot = cachedMeta;
    state.metaLoading = false;
    paintedFromCache = true;
    renderRoute({ route: state.route, preserveScroll: false, animation: true, initial: true });
  }

  let gotBootstrap = false;
  if (state.online) {
    try {
      // 首屏合并接口：一次往返拿到目录、状态与当前快照，显著减少高延迟网络上的等待
      const bootData = await fetchBootstrap(state.prefs.days, state.prefs.rank);
      if (bootData?.catalog && bootData?.meta) {
        hydrateCatalog(bootData.catalog);
        saveCachedCatalog(bootData.catalog);
        state.catalogSource = 'network';
        state.filters = bootData.status?.filters || fallbackFilters();
        state.status = bootData.status || null;
        applyStatus(bootData.status || { filters: state.filters, defaults: state.defaults });
        if (bootData.meta.filter?.key === filterKey()) {
          const prev = state.snapshot;
          const changed =
            !prev ||
            prev.filter?.key !== bootData.meta.filter.key ||
            prev.updatedAt !== bootData.meta.updatedAt ||
            prev.fetchedAt !== bootData.meta.fetchedAt ||
            prev.stale !== bootData.meta.stale;
          storeSnapshot(bootData.meta);
          state.snapshot = bootData.meta;
          state.metaLoading = false;
          state.metaError = null;
          gotBootstrap = true;
          if (paintedFromCache) {
            if (changed) renderRoute({ route: state.route, preserveScroll: true, animation: false });
          } else {
            renderRoute({ route: state.route, preserveScroll: false, animation: true, initial: true });
          }
        }
      }
    } catch (err) {
      // 可能是旧版服务端没有 /api/bootstrap，或网络中断；继续走兼容路径
      console.info('[boot] bootstrap fast path unavailable:', err?.message || err);
    }
  }

  if (!gotBootstrap && !paintedFromCache) {
    // 兼容与离线路径：分别加载目录、状态，再加载当前筛选快照
    let status = null;
    try {
      const [catalog, statusRes] = await Promise.all([fetchCatalog(), fetchStatus().catch(() => null)]);
      hydrateCatalog(catalog);
      saveCachedCatalog(catalog);
      state.catalogSource = 'network';
      status = statusRes;
      if (status) applyStatus(status);
    } catch (err) {
      if (!state.catalog) {
        booting = false;
        renderFatal('暂时连不上弈势服务', err?.message || '无法加载基础目录数据');
        return;
      }
      state.filters = fallbackFilters();
    }
    if (!state.catalog) {
      booting = false;
      renderFatal('暂时连不上弈势服务', '无法加载基础目录数据');
      return;
    }
    if (!state.filters) state.filters = fallbackFilters();
    applyStatus(status || { filters: state.filters, defaults: { days: 3, rank: 'platinum' } });
    state.route = parseHash();
    currentRouteKey = state.route.key;
    if (!getCachedMeta(filterKey())) renderBlocking();
    await ensureMetaOnBoot();
    if (!currentViewName || !state.snapshot) renderRoute({ route: state.route, preserveScroll: true, animation: false, initial: true });
  }

  booting = false;

  connectEvents();
  startPolling();
  registerServiceWorker();
  checkForUpdates();
  window.__YISHI_BOOTED__ = true;
  setTimeout(() => {
    MeView.maybePromptStartupUpdate?.().catch((err) => console.info('[startup-update]', err?.message || err));
  }, 350);
}

boot().catch((err) => {
  console.error('[boot]', err);
  booting = false;
  renderFatal('弈势启动时遇到问题', err?.message || '请刷新页面重试');
  window.__YISHI_BOOTED__ = true;
});
