/** 跨页面复用的界面组件（纯字符串模板，事件由各视图和全局委托处理）。 */
import { state, isFavorite, currentFilterLabel } from './state.js';
import { icon, iconFilled, brandMark } from './icons.js';
import { esc, fmtPct, fmtAvg, fmtCompact, fmtClock, fmtSignedPct, fmtSignedNum, clamp, timeAgo, COST_LABELS } from './util.js';

export function livePill(snapshot = state.snapshot) {
  const updated = snapshot?.updatedAt ? fmtClock(snapshot.updatedAt) : '—';
  const offline = !state.online;
  const stale = Boolean(snapshot?.stale);
  const label = offline ? '离线快照' : stale ? (snapshot?.refreshing ? '同步中' : '缓存数据') : '实时';
  const title = offline ? '当前处于离线状态，展示最近一次缓存' : stale ? '实时源暂时不可用，展示最近一次快照' : `数据更新于 ${updated}`;
  return `<span class="live-indicator ${offline ? 'is-offline' : stale ? 'is-stale' : 'is-live'}" data-live-state title="${esc(title)}"><i class="live-dot" aria-hidden="true"></i><span data-live-text>${label}</span></span>`;
}

export function brandBar({ refresh = true, search = true } = {}) {
  return `
  <header class="topbar">
    <a class="brand" href="#/home" aria-label="弈势 · 首页">
      ${brandMark(36)}
      <span class="brand-type"><b>弈势</b><small>TFT LIVE</small></span>
    </a>
    <div class="top-actions">
      ${search ? `<button class="icon-btn" type="button" data-action="open-search" aria-label="搜索英雄、阵容与装备">${icon('search', 20)}</button>` : ''}
      ${refresh ? `<button class="icon-btn refresh-btn" type="button" data-action="refresh" aria-label="立即刷新实时数据">${icon('refresh', 20)}</button>` : ''}
    </div>
  </header>`;
}

export function pageHeading({ eyebrow, title, lead, actions = '' }) {
  return `
  <div class="page-heading">
    <div class="page-heading-copy">
      <div class="eyebrow">${esc(eyebrow)}</div>
      <h1>${esc(title)}</h1>
      ${lead ? `<p>${esc(lead)}</p>` : ''}
    </div>
    ${actions ? `<div class="page-heading-actions">${actions}</div>` : ''}
  </div>`;
}

export function contextRow() {
  const label = currentFilterLabel();
  const snapshot = state.snapshot;
  const updated = snapshot?.updatedAt ? fmtClock(snapshot.updatedAt) : '—';
  return `
  <div class="context-row">
    <button class="filter-trigger" type="button" data-action="open-filter" aria-label="切换段位与时间范围，当前 ${esc(label.text)}">
      ${icon('sliders', 16)}
      <span>${esc(label.rank)} · ${esc(label.days)}</span>
      ${icon('chevronDown', 14, 'muted-ico')}
    </button>
    <button class="update-pill" type="button" data-action="open-info" aria-label="查看数据更新时间和口径">
      ${livePill(snapshot)}
      <span class="update-time">${esc(updated)} 更新</span>
      ${icon('info', 14)}
    </button>
  </div>`;
}

export function snapshotNotice(snapshot = state.snapshot) {
  if (!snapshot) return '';
  if (!state.online) {
    return `<div class="notice notice-warn">${icon('wifiOff', 16)}<div><b>当前处于离线状态</b><span>展示的是最近一次缓存的快照（${esc(fmtClock(snapshot.updatedAt))} 更新）。恢复网络后会自动尝试同步。</span></div></div>`;
  }
  if (snapshot.stale) {
    return `<div class="notice notice-loading">${icon('clock', 16)}<div><b>${snapshot.refreshing ? '正在同步最新数据' : '实时数据暂时不可用'}</b><span>${snapshot.refreshing ? '先为你展示最近一次快照，稍后会自动更新。' : `当前展示 ${esc(fmtClock(snapshot.updatedAt))} 的快照，可稍后下拉刷新。`}</span></div></div>`;
  }
  return '';
}

export function tierBadge(tier, size = 'md') {
  const t = String(tier || 'C').toUpperCase();
  return `<span class="tier-badge tier-${t.toLowerCase()} ${size === 'sm' ? 'tier-sm' : size === 'lg' ? 'tier-lg' : ''}" aria-label="综合评级 ${t} 级">${t}</span>`;
}

export function trendChip(delta, { avgPlaceDelta = null, compact = false } = {}) {
  if (avgPlaceDelta != null && Math.abs(avgPlaceDelta) >= 0.01) {
    const better = avgPlaceDelta < 0;
    return `<span class="trend-chip ${better ? 'up' : 'down'}" title="近 1 日平均名次较近 3 日 ${fmtSignedNum(avgPlaceDelta, 2)}（越低越好）">${icon(better ? 'trendUp' : 'trendDown', 12)} ${compact ? '' : '均名 '}${fmtSignedNum(avgPlaceDelta, 2)}</span>`;
  }
  if (!Number.isFinite(Number(delta)) || Math.abs(delta) < 0.001) return '';
  const up = delta > 0;
  return `<span class="trend-chip ${up ? 'up' : 'down'}" title="近 1 日登顶率较近 3 日 ${fmtSignedPct(delta, 1)}">${icon(up ? 'trendUp' : 'trendDown', 12)} ${fmtSignedPct(delta, 1)}</span>`;
}

export function costBadge(cost) {
  return `<span class="cost-badge cost-${Number(cost) || 1}" aria-label="${Number(cost) || 1} 费">${Number(cost) || 1}</span>`;
}

export function traitPill(trait, { showCount = true, size = 'sm' } = {}) {
  const meta = state.traitById.get(trait.id);
  const count = showCount && trait.units ? `<b>${Number(trait.units)}</b>` : '';
  return `<span class="trait-pill trait-${size}">${meta ? `<img src="${esc(meta.icon)}" width="18" height="18" alt="" loading="lazy" decoding="async">` : ''}<span>${esc(trait.name || meta?.name || trait.id)}</span>${count}</span>`;
}

export function unitStack(unitIds, { max = 6, size = 'sm', label = true } = {}) {
  const ids = (unitIds || []).filter((id) => state.championById.has(id));
  const shown = ids.slice(0, max);
  const extra = ids.length - shown.length;
  return `<span class="unit-stack unit-stack-${size}">${shown
    .map((id) => {
      const meta = state.championById.get(id);
      return `<span class="stack-avatar cost-ring-${meta.cost}" title="${esc(meta.name)}"><img src="${esc(meta.asset)}" width="36" height="36" alt="${label ? esc(meta.name) : ''}" loading="lazy" decoding="async"></span>`;
    })
    .join('')}${extra > 0 ? `<span class="stack-more">+${extra}</span>` : ''}</span>`;
}

export function favoriteButton(type, id, { className = '', size = 18, stop = true } = {}) {
  const active = isFavorite(type, id);
  const label = active ? '取消收藏' : '收藏';
  return `<button class="icon-btn fav-btn ${className} ${active ? 'is-active' : ''}" type="button" data-action="toggle-fav" data-fav-type="${esc(type)}" data-fav-id="${esc(id)}" aria-label="${label}" aria-pressed="${active}">${active ? iconFilled('star', size) : icon('star', size)}</button>`;
}

export function heroRow(unit, { rank = unit.rank } = {}) {
  const meta = state.championById.get(unit.id);
  if (!meta) return '';
  const traits = meta.traits.slice(0, 2).map((name) => esc(name)).join('<span class="dot-sep">·</span>');
  return `
  <article class="hero-row tier-row-${String(unit.tier || 'c').toLowerCase()}" data-unit-id="${esc(unit.id)}">
    <a class="hero-row-link" href="#/hero/${encodeURIComponent(unit.id)}" aria-label="${esc(meta.name)}，${esc(meta.roleLabel)}，${(unit.winRate * 100).toFixed(1)}% 登顶率，查看详情">
      <span class="row-rank num">${String(rank).padStart(2, '0')}</span>
      <span class="row-avatar cost-ring-${meta.cost}">
        <img src="${esc(meta.asset)}" width="58" height="58" alt="${esc(meta.name)}" loading="lazy" decoding="async">
        ${costBadge(meta.cost)}
      </span>
      <span class="hero-row-body">
        <span class="hero-row-title">
          <span class="hero-name">${esc(meta.name)}</span>
          ${tierBadge(unit.tier, 'sm')}
          ${trendChip(unit.momentum?.winRateDelta)}
          <span class="row-spark">${icon('chevronRight', 16, 'muted-ico')}</span>
        </span>
        <span class="hero-traits">${traits}</span>
        <span class="hero-metrics">
          <span class="metric metric-primary"><span class="metric-label">登顶</span><b class="num">${fmtPct(unit.winRate, 1)}</b></span>
          <span class="metric"><span class="metric-label">前四</span><b class="num">${fmtPct(unit.top4Rate, 1)}</b></span>
          <span class="metric"><span class="metric-label">登场</span><b class="num">${fmtPct(unit.pickRate, 1)}</b></span>
          <span class="metric"><span class="metric-label">均名</span><b class="num">${fmtAvg(unit.avgPlace, 2)}</b></span>
        </span>
      </span>
    </a>
    ${favoriteButton('units', unit.id, { className: 'row-fav' })}
  </article>`;
}

export function heroStarCard(unit, { rank = unit.rank } = {}) {
  const meta = state.championById.get(unit.id);
  if (!meta) return '';
  return `
  <a class="star-card tier-card-${String(unit.tier || 'c').toLowerCase()}" href="#/hero/${encodeURIComponent(unit.id)}" style="--card-art:url('${esc(meta.splash)}')">
    <span class="star-card-shade"></span>
    <span class="star-top"><span class="star-rank num">${String(rank).padStart(2, '0')}</span>${tierBadge(unit.tier, 'sm')}</span>
    <span class="star-bottom">
      <span class="star-name">${esc(meta.name)}</span>
      <span class="star-traits">${meta.traits.slice(0, 2).map(esc).join(' · ')}</span>
      <span class="star-stats"><b class="num">${fmtPct(unit.winRate, 1)}</b><span>登顶率</span><i></i><span>前四 <b class="num">${fmtPct(unit.top4Rate, 1)}</b></span></span>
    </span>
  </a>`;
}

export function compCard(comp, { rank = comp.rank, compact = false } = {}) {
  const traits = (comp.traits || []).slice(0, 3).map((t) => traitPill(t)).join('');
  return `
  <article class="comp-card ${compact ? 'comp-compact' : ''}" data-comp-id="${esc(comp.id)}">
    <a class="comp-card-link" href="#/comp/${encodeURIComponent(comp.id)}" aria-label="${esc(comp.title)}，${(comp.top4Rate * 100).toFixed(1)}% 前四率，查看阵容详情">
      <div class="comp-card-head">
        <span class="row-rank num">${String(rank).padStart(2, '0')}</span>
        <span class="comp-card-title-wrap">
          <span class="comp-card-title"><span>${esc(comp.title)}</span>${tierBadge(comp.tier, 'sm')}</span>
          <span class="comp-card-sub">${esc(comp.featured?.length ? `核心 ${comp.featured.join(' · ')}` : `${comp.units.length} 人阵容`)}</span>
        </span>
      </div>
      <div class="comp-card-units">${unitStack(comp.units, { max: 6, size: 'sm' })}</div>
      <div class="comp-card-metrics">
        <div><span>前四率</span><b class="num">${fmtPct(comp.top4Rate, 1)}</b></div>
        <div><span>登顶率</span><b class="num">${fmtPct(comp.winRate, 1)}</b></div>
        <div><span>登场率</span><b class="num">${fmtPct(comp.pickRate, 2)}</b></div>
        <div><span>平均名次</span><b class="num">${fmtAvg(comp.avgPlace, 2)}</b></div>
      </div>
      <div class="comp-card-foot">
        <span class="comp-traits">${traits}</span>
        <span class="level-tag">${icon('target', 12)} ${esc(comp.leveling)}</span>
      </div>
    </a>
    ${favoriteButton('comps', comp.id, { className: 'comp-fav' })}
  </article>`;
}

export function itemIcon(itemId, { size = 28, className = '' } = {}) {
  const meta = state.itemById.get(itemId);
  if (!meta) return '';
  return `<img class="item-icon ${esc(className)}" src="${esc(meta.icon)}" width="${size}" height="${size}" alt="${esc(meta.name)}" loading="lazy" decoding="async">`;
}

export function itemName(itemId) {
  return state.itemById.get(itemId)?.name || itemId;
}

export function sectionHead(title, { link = '', linkText = '查看全部', sub = '' } = {}) {
  return `
  <div class="section-head">
    <div><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>
    ${link ? `<a class="section-link" href="${link}">${esc(linkText)}${icon('arrowRight', 14)}</a>` : ''}
  </div>`;
}

export function emptyState({ iconName = 'search', title, text = '', actionHtml = '' }) {
  return `<div class="empty-state">${icon(iconName, 30)}<h3>${esc(title)}</h3>${text ? `<p>${esc(text)}</p>` : ''}${actionHtml}</div>`;
}

export function skeletonRows(count = 5, kind = 'hero') {
  return `<div class="skeleton-list" aria-hidden="true">${Array.from({ length: count })
    .map(
      () => `
    <div class="skeleton-row skeleton-${kind}">
      <span class="sk sk-rank"></span><span class="sk sk-avatar"></span>
      <span class="sk-lines"><span class="sk sk-line w60"></span><span class="sk sk-line w40"></span><span class="sk sk-line w80"></span></span>
    </div>`,
    )
    .join('')}</div>`;
}

export function sourceFoot(snapshot = state.snapshot) {
  return `
  <footer class="source-foot">
    <span class="source-mark">${icon('layers', 14)}</span>
    <p>数据来自 MetaTFT 公开聚合结果${snapshot?.patch?.label ? ` · 版本 ${esc(snapshot.patch.label)}` : ''} · 每 5 分钟更新<br>非 Riot 官方产品，统计仅供参考。云顶之弈是 Riot Games 的商标。</p>
  </footer>`;
}

/** 阵容 7 日平均名次折线图（越低越好；画布上方代表名次更好）。 */
export function compTrendChart(trends) {
  const points = (trends || []).filter((p) => Number.isFinite(p.t) && Number.isFinite(p.avgPlace));
  if (points.length < 2) return '';
  const W = 340;
  const H = 112;
  const padX = 12;
  const padY = 14;
  const values = points.map((p) => p.avgPlace);
  let min = Math.min(...values);
  let max = Math.max(...values);
  const span = Math.max(0.12, max - min);
  min -= span * 0.18;
  max += span * 0.18;
  const stepX = (W - padX * 2) / (points.length - 1);
  const xy = points.map((p, i) => [padX + i * stepX, padY + ((p.avgPlace - min) / (max - min)) * (H - padY * 2)]);
  const line = xy.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L${xy[xy.length - 1][0].toFixed(1)} ${H - 6} L${xy[0][0].toFixed(1)} ${H - 6} Z`;
  const gid = `trend-${String(Math.round(points[0].t / 1000))}-${points.length}`;
  const first = points[0].avgPlace;
  const last = points[points.length - 1].avgPlace;
  const better = last <= first;
  return `
  <div class="trend-chart-wrap">
    <svg class="trend-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="近 ${points.length} 个统计日平均名次走势，从 ${first.toFixed(2)} 到 ${last.toFixed(2)}，${better ? '走强' : '走弱'}">
      <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D5FF52" stop-opacity=".24"/><stop offset="1" stop-color="#D5FF52" stop-opacity="0"/></linearGradient></defs>
      <line x1="${padX}" y1="${H - 6}" x2="${W - padX}" y2="${H - 6}" stroke="rgba(255,255,255,.08)" stroke-dasharray="2 4"/>
      <path d="${area}" fill="url(#${gid})"/>
      <path d="${line}" fill="none" stroke="${better ? '#D5FF52' : '#FF8C9E'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      ${xy.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i === xy.length - 1 ? 3.6 : 2.4}" fill="${i === xy.length - 1 ? '#D5FF52' : '#0D1420'}" stroke="${better ? '#D5FF52' : '#FF8C9E'}" stroke-width="1.6"/>`).join('')}
    </svg>
    <div class="trend-axis"><span>${esc(shortDate(points[0].t))} · ${first.toFixed(2)}</span><span>${esc(shortDate(points[points.length - 1].t))} · ${last.toFixed(2)}</span></div>
  </div>`;
}

function shortDate(t) {
  try {
    const d = new Date(t);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  } catch {
    return '';
  }
}

export function signalBar(value, max, color = 'lime', label = '') {
  const w = clamp((Number(value) / (max || 1)) * 100, 0, 100);
  return `<span class="signal-bar"><i class="fill-${color}" style="width:${w.toFixed(1)}%" role="img" aria-label="${esc(label)}"></i></span>`;
}

export function metaChips(snapshot = state.snapshot) {
  if (!snapshot) return '';
  return `<span class="meta-chip">${icon('clock', 12)} ${esc(fmtCompact(snapshot.sample))} 场样本</span><span class="meta-chip">${icon('layers', 12)} ${esc(snapshot.patch?.label || '当前版本')}</span>`;
}

export function costFilterChips(active = 0) {
  const items = [0, 1, 2, 3, 4, 5];
  return items
    .map((cost) => `<button type="button" class="cost-chip ${Number(active) === cost ? 'is-active' : ''} ${cost ? `cost-chip-${cost}` : ''}" data-cost="${cost}" aria-pressed="${Number(active) === cost}">${cost === 0 ? '全部' : `${COST_LABELS[cost]}`}</button>`)
    .join('');
}
