import { state } from '../state.js';
import { icon } from '../icons.js';
import { esc, fmtPct, fmtAvg, fmtSignedNum, CATEGORY_LABELS, vibrate } from '../util.js';
import { brandBar, pageHeading, contextRow, snapshotNotice, tierBadge, itemIcon, emptyState, sourceFoot, livePill } from '../components.js';
import { openSheet, showToast } from '../ui.js';

const ITEM_SORTS = [
  ['score', '综合评级'],
  ['top4', '前四率最高'],
  ['win', '登顶率最高'],
  ['pick', '登场率最高'],
  ['avg', '平均名次最好'],
];
const TRAIT_SORTS = [
  ['score', '综合评级'],
  ['top4', '前四率最高'],
  ['win', '登顶率最高'],
  ['pick', '登场率最高'],
  ['avg', '平均名次最好'],
];
const TRAIT_KINDS = [
  ['all', '全部'],
  ['regular', '常规羁绊'],
  ['unique', '独特羁绊'],
];
const ITEM_CATEGORIES = [
  ['completed', '成装'],
  ['special', '特殊'],
  ['emblem', '纹章'],
  ['component', '散件'],
];

function sortByKey(list, sort, scoreKey = 'score') {
  const copy = [...list];
  const tie = (a, b) => b.score - a.score || String(a.id).localeCompare(String(b.id));
  switch (sort) {
    case 'top4':
      copy.sort((a, b) => b.top4Rate - a.top4Rate || tie(a, b));
      break;
    case 'win':
      copy.sort((a, b) => b.winRate - a.winRate || tie(a, b));
      break;
    case 'pick':
      copy.sort((a, b) => b.pickRate - a.pickRate || tie(a, b));
      break;
    case 'avg':
      copy.sort((a, b) => a.avgPlace - b.avgPlace || tie(a, b));
      break;
    default:
      copy.sort((a, b) => b[scoreKey] - a[scoreKey] || tie(a, b));
  }
  return copy;
}

export function selectItems(snapshot = state.snapshot, ui = state.ui, itemById = state.itemById) {
  const tokens = String(ui.itemQuery || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  const list = (snapshot?.items || []).filter((it) => {
    const meta = itemById.get(it.id);
    if (ui.itemCategory && ui.itemCategory !== 'all' && it.category !== ui.itemCategory) return false;
    if (!tokens.length) return true;
    const hay = `${meta?.name || ''} ${CATEGORY_LABELS[it.category] || ''} ${it.id}`.toLowerCase();
    return tokens.every((t) => hay.includes(t));
  });
  return sortByKey(list, ui.itemSort);
}

export function selectTraits(snapshot = state.snapshot, ui = state.ui, traitById = state.traitById) {
  const tokens = String(ui.traitQuery || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  const kind = ui.traitKind || 'regular';
  const list = (snapshot?.traitSummary || []).filter((t) => {
    const meta = traitById.get(t.id);
    if (kind === 'regular' && t.isUnique) return false;
    if (kind === 'unique' && !t.isUnique) return false;
    if (!tokens.length) return true;
    const hay = `${meta?.name || ''} ${t.id} ${t.isUnique ? '独特' : '常规'}`.toLowerCase();
    return tokens.every((token) => hay.includes(token));
  });
  return sortByKey(list, ui.traitSort || 'score');
}

function itemRowHtml(item, rank) {
  const meta = state.itemById.get(item.id);
  if (!meta) return '';
  return `
  <article class="item-row data-row tier-row-${String(item.tier).toLowerCase()}">
    <button class="data-row-link" type="button" data-action="open-item" data-item-id="${esc(item.id)}" aria-label="${esc(meta.name)}，${CATEGORY_LABELS[item.category] || ''}，前四率 ${fmtPct(item.top4Rate, 1)}，查看详情">
      <span class="row-rank num">${String(rank).padStart(2, '0')}</span>
      <span class="item-art">${itemIcon(item.id, { size: 46 })}</span>
      <span class="data-row-body">
        <span class="data-row-title"><b>${esc(meta.name)}</b>${tierBadge(item.tier, 'sm')}<span class="cat-tag">${esc(CATEGORY_LABELS[item.category] || '')}</span></span>
        <span class="data-row-sub">登场 ${fmtPct(item.pickRate, 1)}<span class="dot-sep">·</span>均名 ${fmtAvg(item.avgPlace, 2)}</span>
      </span>
      <span class="data-row-metrics">
        <span><small>前四</small><b class="num">${fmtPct(item.top4Rate, 1)}</b></span>
        <span><small>登顶</small><b class="num">${fmtPct(item.winRate, 1)}</b></span>
      </span>
      <span class="row-chev">${icon('chevronRight', 16)}</span>
    </button>
  </article>`;
}

function traitRowHtml(trait, rank) {
  const meta = state.traitById.get(trait.id);
  if (!meta) return '';
  return `
  <article class="trait-row data-row tier-row-${String(trait.tier).toLowerCase()}">
    <button class="data-row-link" type="button" data-action="open-trait" data-trait-id="${esc(trait.id)}" aria-label="${esc(meta.name)}，最佳 ${trait.units || '—'} 人档位，前四率 ${fmtPct(trait.top4Rate, 1)}，查看详情">
      <span class="row-rank num">${String(rank).padStart(2, '0')}</span>
      <span class="trait-art"><img src="${esc(meta.icon)}" width="42" height="42" alt="" loading="lazy" decoding="async"></span>
      <span class="data-row-body">
        <span class="data-row-title"><b>${esc(meta.name)}</b>${tierBadge(trait.tier, 'sm')}<span class="cat-tag">${trait.isUnique ? '独特' : `${trait.units || '—'} 人`}</span></span>
        <span class="data-row-sub">登场 ${fmtPct(trait.pickRate, 1)}<span class="dot-sep">·</span>均名 ${fmtAvg(trait.avgPlace, 2)}</span>
      </span>
      <span class="data-row-metrics">
        <span><small>前四</small><b class="num">${fmtPct(trait.top4Rate, 1)}</b></span>
        <span><small>登顶</small><b class="num">${fmtPct(trait.winRate, 1)}</b></span>
      </span>
      <span class="row-chev">${icon('chevronRight', 16)}</span>
    </button>
  </article>`;
}

function itemInsight(list, category) {
  if (!list.length) return `${icon('info', 15)}<span>这个分类下暂时没有符合条件的装备。</span>`;
  const top = [...list].sort((a, b) => b.top4Rate - a.top4Rate || b.score - a.score)[0];
  const meta = state.itemById.get(top.id);
  const label = category === 'all' ? '全部装备' : `${CATEGORY_LABELS[category] || ''}榜`;
  return `${icon('bolt', 15)}<span>${label}前四率最高：<b>${esc(meta?.name || '')}</b> <em class="num">${fmtPct(top.top4Rate, 1)}</em><span class="insight-sub">共 ${list.length} 件 · 登场率 ${fmtPct(top.pickRate, 1)} · 均名 ${fmtAvg(top.avgPlace, 2)}</span></span>`;
}

function traitInsight(list, kind) {
  if (!list.length) return `${icon('info', 15)}<span>没有找到符合条件的羁绊。</span>`;
  const top = [...list].sort((a, b) => b.top4Rate - a.top4Rate || b.score - a.score)[0];
  const meta = state.traitById.get(top.id);
  const label = kind === 'unique' ? '独特羁绊' : kind === 'regular' ? '常规羁绊' : '羁绊';
  return `${icon('bolt', 15)}<span>${label}前四率最高：<b>${esc(meta?.name || '')}</b> <em class="num">${fmtPct(top.top4Rate, 1)}</em><span class="insight-sub">${top.units ? `最佳 ${top.units} 人档位` : '最佳档位'} · 共 ${list.length} 个 · 已过滤低样本档位</span></span>`;
}

function itemsListHtml(list, limit) {
  if (!list.length) {
    return emptyState({
      iconName: 'search',
      title: '没有找到匹配的装备',
      text: '试试“无尽”“水银”等装备名，或者切回全部分类。',
      actionHtml: `<button class="btn btn-soft" type="button" data-item-reset>重置装备筛选</button>`,
    });
  }
  const shown = list.slice(0, limit);
  return `
    <div class="data-list">${shown.map((it, i) => itemRowHtml(it, i + 1)).join('')}</div>
    <div class="list-foot">
      <span class="list-count">已展示 ${shown.length} / ${list.length} 件</span>
      ${list.length > shown.length ? `<button class="btn btn-soft load-more-btn" type="button" data-item-more>显示更多装备 ${icon('chevronDown', 16)}</button>` : `<span class="list-complete">${icon('check', 14)} 已到底部</span>`}
    </div>`;
}

function traitsListHtml(list, limit) {
  if (!list.length) {
    return emptyState({
      iconName: 'search',
      title: '没有找到匹配的羁绊',
      text: '试试“法师”“护卫”等羁绊名，或者切换羁绊类型。',
      actionHtml: `<button class="btn btn-soft" type="button" data-trait-reset>重置羁绊筛选</button>`,
    });
  }
  const shown = list.slice(0, limit);
  return `
    <div class="data-list">${shown.map((t, i) => traitRowHtml(t, i + 1)).join('')}</div>
    <div class="list-foot">
      <span class="list-count">已展示 ${shown.length} / ${list.length} 个</span>
      ${list.length > shown.length ? `<button class="btn btn-soft load-more-btn" type="button" data-trait-more>显示更多羁绊 ${icon('chevronDown', 16)}</button>` : `<span class="list-complete">${icon('check', 14)} 已到底部</span>`}
    </div>`;
}

export function renderItems() {
  const snapshot = state.snapshot;
  const ui = state.ui;
  const activeTab = ui.itemTab === 'traits' ? 'traits' : 'items';
  const catCounts = { all: snapshot.items.length };
  for (const it of snapshot.items) catCounts[it.category] = (catCounts[it.category] || 0) + 1;
  return `
  ${brandBar()}
  <div class="view view-enter items-view">
    ${pageHeading({
      eyebrow: `LIBRARY · SET ${state.catalog.setNumber} · ${snapshot.patch.label}`,
      title: '装备与羁绊',
      lead: '装备决定上限，羁绊决定体系。找到真正的版本答案。',
    })}
    ${contextRow()}
    ${snapshotNotice(snapshot)}
    <div class="segmented-tabs" role="tablist" aria-label="资料类型">
      <button id="items-tab" class="seg-tab ${activeTab === 'items' ? 'is-active' : ''}" type="button" role="tab" aria-selected="${activeTab === 'items'}" aria-controls="items-panel" tabindex="${activeTab === 'items' ? 0 : -1}" data-data-tab="items">${icon('items', 17)} 装备强度 <small>${snapshot.items.length}</small></button>
      <button id="traits-tab" class="seg-tab ${activeTab === 'traits' ? 'is-active' : ''}" type="button" role="tab" aria-selected="${activeTab === 'traits'}" aria-controls="traits-panel" tabindex="${activeTab === 'traits' ? 0 : -1}" data-data-tab="traits">${icon('layers', 17)} 羁绊强度 <small>${snapshot.traitSummary.length}</small></button>
    </div>

    <section id="items-panel" role="tabpanel" aria-labelledby="items-tab" ${activeTab === 'items' ? '' : 'hidden'}>
      <div class="search-row">
        <label class="search-box" for="item-search">
          ${icon('search', 18)}
          <input id="item-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索装备，如：无尽、水银" value="${esc(ui.itemQuery)}" aria-label="搜索装备">
          <button class="search-clear" type="button" data-item-clear aria-label="清空装备搜索" ${ui.itemQuery ? '' : 'hidden'}>${icon('close', 15)}</button>
        </label>
        <label class="select-wrap" for="item-sort">
          <span class="sr-only">装备排序方式</span>
          <select id="item-sort" class="sort-select" aria-label="装备排序方式">
            ${ITEM_SORTS.map(([v, l]) => `<option value="${v}" ${ui.itemSort === v ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
          ${icon('chevronDown', 14)}
        </label>
      </div>
      <div class="cost-row category-row" role="group" aria-label="按装备类型筛选">
        <button class="cost-chip ${ui.itemCategory === 'all' ? 'is-active' : ''}" type="button" data-item-category="all" aria-pressed="${ui.itemCategory === 'all'}">全部 <small>${catCounts.all}</small></button>
        ${ITEM_CATEGORIES.map(([id, label]) => `<button class="cost-chip ${ui.itemCategory === id ? 'is-active' : ''}" type="button" data-item-category="${id}" aria-pressed="${ui.itemCategory === id}">${esc(label)} <small>${catCounts[id] || 0}</small></button>`).join('')}
      </div>
      <div class="insight-strip" id="item-insight"></div>
      <div class="list-summary"><span id="item-count"></span><span class="list-summary-note">点击装备查看热门携带英雄</span></div>
      <div id="item-list" aria-live="polite"></div>
    </section>

    <section id="traits-panel" role="tabpanel" aria-labelledby="traits-tab" ${activeTab === 'traits' ? '' : 'hidden'}>
      <div class="search-row">
        <label class="search-box" for="trait-search">
          ${icon('search', 18)}
          <input id="trait-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索羁绊，如：护卫、法师" value="${esc(ui.traitQuery)}" aria-label="搜索羁绊">
          <button class="search-clear" type="button" data-trait-clear aria-label="清空羁绊搜索" ${ui.traitQuery ? '' : 'hidden'}>${icon('close', 15)}</button>
        </label>
        <label class="select-wrap" for="trait-sort">
          <span class="sr-only">羁绊排序方式</span>
          <select id="trait-sort" class="sort-select" aria-label="羁绊排序方式">
            ${TRAIT_SORTS.map(([v, l]) => `<option value="${v}" ${(ui.traitSort || 'score') === v ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
          ${icon('chevronDown', 14)}
        </label>
      </div>
      <div class="cost-row category-row" role="group" aria-label="按羁绊类型筛选">
        ${TRAIT_KINDS.map(([id, label]) => `<button class="cost-chip ${(ui.traitKind || 'regular') === id ? 'is-active' : ''}" type="button" data-trait-kind="${id}" aria-pressed="${(ui.traitKind || 'regular') === id}">${esc(label)}</button>`).join('')}
      </div>
      <div class="insight-strip" id="trait-insight"></div>
      <div class="list-summary"><span id="trait-count"></span><span class="list-summary-note">展示各羁绊的最佳档位</span></div>
      <div id="trait-list" aria-live="polite"></div>
    </section>

    ${sourceFoot(snapshot)}
  </div>`;
}

export function mountItems(root) {
  const snapshot = state.snapshot;
  const ui = state.ui;
  const tabs = [...root.querySelectorAll('[data-data-tab]')];
  const panels = { items: root.querySelector('#items-panel'), traits: root.querySelector('#traits-panel') };

  const activateTab = (tab, { focus = false } = {}) => {
    const next = tab === 'traits' ? 'traits' : 'items';
    state.ui.itemTab = next;
    for (const btn of tabs) {
      const active = btn.dataset.dataTab === next;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
      btn.tabIndex = active ? 0 : -1;
      if (active && focus) btn.focus({ preventScroll: true });
    }
    for (const key of Object.keys(panels)) {
      if (panels[key]) panels[key].hidden = key !== next;
    }
  };
  const tablist = root.querySelector('.segmented-tabs');
  tablist?.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-data-tab]');
    if (!btn) return;
    activateTab(btn.dataset.dataTab);
    if (state.prefs.haptics) vibrate(6);
  });
  tablist?.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const current = tabs.findIndex((x) => x.dataset.dataTab === state.ui.itemTab);
    const next = tabs[(current + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    activateTab(next.dataset.dataTab, { focus: true });
  });
  activateTab(ui.itemTab);

  // ---------- 装备面板 ----------
  const itemSearch = root.querySelector('#item-search');
  const itemSort = root.querySelector('#item-sort');
  const itemClear = root.querySelector('[data-item-clear]');
  const itemCategoryRow = root.querySelector('[aria-label="按装备类型筛选"]');
  const itemList = root.querySelector('#item-list');
  const itemCount = root.querySelector('#item-count');
  const itemInsightEl = root.querySelector('#item-insight');
  const refreshItems = () => {
    const list = selectItems(snapshot, state.ui, state.itemById);
    itemList.innerHTML = itemsListHtml(list, state.ui.itemLimit);
    itemCount.textContent = `${list.length} 件装备`;
    itemInsightEl.innerHTML = itemInsight(list, state.ui.itemCategory);
    if (itemClear) itemClear.hidden = !state.ui.itemQuery;
    if (itemSearch) itemSearch.value = state.ui.itemQuery;
    if (itemSort) itemSort.value = state.ui.itemSort;
    itemCategoryRow?.querySelectorAll('[data-item-category]').forEach((el) => {
      const active = el.dataset.itemCategory === state.ui.itemCategory;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-pressed', String(active));
    });
  };
  itemSearch?.addEventListener('input', () => {
    state.ui.itemQuery = itemSearch.value;
    state.ui.itemLimit = 12;
    refreshItems();
  });
  itemClear?.addEventListener('click', () => {
    state.ui.itemQuery = '';
    state.ui.itemLimit = 12;
    refreshItems();
    itemSearch?.focus({ preventScroll: true });
  });
  itemSort?.addEventListener('change', () => {
    state.ui.itemSort = itemSort.value;
    state.ui.itemLimit = 12;
    if (state.prefs.haptics) vibrate(6);
    refreshItems();
  });
  itemCategoryRow?.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-item-category]');
    if (!btn) return;
    state.ui.itemCategory = btn.dataset.itemCategory;
    state.ui.itemLimit = 12;
    if (state.prefs.haptics) vibrate(6);
    refreshItems();
  });
  itemList?.addEventListener('click', (event) => {
    if (event.target.closest('[data-item-more]')) {
      state.ui.itemLimit += 12;
      refreshItems();
    } else if (event.target.closest('[data-item-reset]')) {
      state.ui.itemCategory = 'all';
      state.ui.itemQuery = '';
      state.ui.itemLimit = 12;
      refreshItems();
    }
  });

  // ---------- 羁绊面板 ----------
  const traitSearch = root.querySelector('#trait-search');
  const traitSort = root.querySelector('#trait-sort');
  const traitClear = root.querySelector('[data-trait-clear]');
  const traitKindRow = root.querySelector('[aria-label="按羁绊类型筛选"]');
  const traitList = root.querySelector('#trait-list');
  const traitCount = root.querySelector('#trait-count');
  const traitInsightEl = root.querySelector('#trait-insight');
  const refreshTraits = () => {
    const list = selectTraits(snapshot, state.ui, state.traitById);
    traitList.innerHTML = traitsListHtml(list, state.ui.traitLimit);
    traitCount.textContent = `${list.length} 个羁绊`;
    traitInsightEl.innerHTML = traitInsight(list, state.ui.traitKind || 'regular');
    if (traitClear) traitClear.hidden = !state.ui.traitQuery;
    if (traitSearch) traitSearch.value = state.ui.traitQuery;
    if (traitSort) traitSort.value = state.ui.traitSort || 'score';
    traitKindRow?.querySelectorAll('[data-trait-kind]').forEach((el) => {
      const active = el.dataset.traitKind === (state.ui.traitKind || 'regular');
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-pressed', String(active));
    });
  };
  traitSearch?.addEventListener('input', () => {
    state.ui.traitQuery = traitSearch.value;
    state.ui.traitLimit = 12;
    refreshTraits();
  });
  traitClear?.addEventListener('click', () => {
    state.ui.traitQuery = '';
    state.ui.traitLimit = 12;
    refreshTraits();
    traitSearch?.focus({ preventScroll: true });
  });
  traitSort?.addEventListener('change', () => {
    state.ui.traitSort = traitSort.value;
    state.ui.traitLimit = 12;
    if (state.prefs.haptics) vibrate(6);
    refreshTraits();
  });
  traitKindRow?.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-trait-kind]');
    if (!btn) return;
    state.ui.traitKind = btn.dataset.traitKind;
    state.ui.traitLimit = 12;
    if (state.prefs.haptics) vibrate(6);
    refreshTraits();
  });
  traitList?.addEventListener('click', (event) => {
    if (event.target.closest('[data-trait-more]')) {
      state.ui.traitLimit += 12;
      refreshTraits();
    } else if (event.target.closest('[data-trait-reset]')) {
      state.ui.traitKind = 'regular';
      state.ui.traitQuery = '';
      state.ui.traitLimit = 12;
      refreshTraits();
    }
  });

  refreshItems();
  refreshTraits();
}

/* ---------------- 装备详情抽屉 ---------------- */

export function openItemSheet(itemId) {
  const meta = state.itemById.get(itemId);
  const snapshot = state.snapshot;
  const stat = snapshot?.items?.find((it) => it.id === itemId) || null;
  if (!meta) {
    showToast('未找到这件装备的信息', { tone: 'warn' });
    return;
  }
  const unitMap = new Map((snapshot?.units || []).map((u) => [u.id, u]));
  const holders = (snapshot?.itemHolders?.[itemId] || []).map((id) => state.championById.get(id)).filter(Boolean).slice(0, 6);
  const recipeNames = (meta.composition || []).filter(Boolean);
  const recipeItems = recipeNames.map((name) => state.catalog.items.find((x) => x.name === name)).filter(Boolean);
  const tierText = stat?.tier ? `综合评级 ${stat.tier} 级` : '当前范围样本较少';
  const html = `
    <div class="item-sheet-top">
      <div class="item-sheet-icon">${itemIcon(itemId, { size: 76 })}</div>
      <div class="item-sheet-info">
        <div class="sheet-tag-row"><span class="cat-tag">${esc(CATEGORY_LABELS[stat?.category || meta.category] || '装备')}</span>${stat ? tierBadge(stat.tier) : ''}</div>
        <p>${esc(tierText)}</p>
        ${stat ? `<span class="item-sheet-rank">${fmtPct(stat.pickRate, 1)} 登场率 <i></i> 均名 ${fmtAvg(stat.avgPlace, 2)}</span>` : ''}
      </div>
    </div>
    ${
      stat
        ? `<div class="sheet-kpis">
      <div><span>登顶率</span><b class="num">${fmtPct(stat.winRate, 1)}</b><small>第 1 名占比</small></div>
      <div><span>前四率</span><b class="num">${fmtPct(stat.top4Rate, 1)}</b><small>吃分率</small></div>
      <div><span>登场率</span><b class="num">${fmtPct(stat.pickRate, 1)}</b><small>携带频率</small></div>
      <div><span>平均名次</span><b class="num">${fmtAvg(stat.avgPlace, 2)}</b><small>越低越好</small></div>
    </div>`
        : `<p class="panel-empty">当前筛选范围内这件装备的登场率过低，未纳入排行榜。</p>`
    }
    ${
      recipeNames.length
        ? `<section class="sheet-section"><h4>合成路径</h4><div class="recipe-row">${recipeNames
            .map((name, i) => {
              const ri = recipeItems.find((x) => x.name === name);
              return `${i ? '<span class="recipe-plus">+</span>' : ''}<span class="recipe-part">${ri ? itemIcon(ri.id, { size: 26 }) : ''}<span>${esc(name)}</span></span>`;
            })
            .join('')}</div></section>`
        : ''
    }
    ${meta.desc ? `<section class="sheet-section"><h4>装备效果</h4><p class="sheet-desc">${esc(meta.desc)}</p></section>` : ''}
    <section class="sheet-section">
      <h4>热门携带英雄</h4>
      ${
        holders.length
          ? `<div class="holder-list">${holders
              .map((h) => {
                const u = unitMap.get(h.id);
                return `<a class="holder-row" href="#/hero/${encodeURIComponent(h.id)}">
                  <span class="holder-avatar cost-ring-${h.cost}"><img src="${esc(h.asset)}" width="40" height="40" alt="" loading="lazy" decoding="async"></span>
                  <span class="holder-info"><b>${esc(h.name)}</b><small>${h.traits.slice(0, 2).map(esc).join(' · ')}</small></span>
                  <span class="holder-stats">${u ? `<b class="num">${fmtPct(u.top4Rate, 1)}</b><small>前四率</small>` : `<small>${h.cost} 费</small>`}</span>
                  ${icon('chevronRight', 15, 'muted-ico')}
                </a>`;
              })
              .join('')}</div>`
          : `<p class="panel-empty">暂无热门携带英雄数据。</p>`
      }
    </section>
    <p class="sheet-note">${icon('info', 13)} 数据基于 MetaTFT 公开聚合结果；装备强度与英雄、阵容搭配相关，请结合实战阵容选择。</p>`;
  openSheet({
    title: meta.name,
    subtitle: `${CATEGORY_LABELS[stat?.category || meta.category] || '装备'} · ${snapshot?.filter?.rankLabel || ''} ${snapshot?.filter?.daysLabel || ''}`,
    html,
    className: 'item-sheet',
    onMount({ body, close }) {
      body.addEventListener('click', (event) => {
        if (event.target.closest('a[href]')) close();
      });
    },
  });
}

/* ---------------- 羁绊详情抽屉 ---------------- */

export function openTraitSheet(traitId) {
  const meta = state.traitById.get(traitId);
  const snapshot = state.snapshot;
  if (!meta) {
    showToast('未找到这个羁绊的信息', { tone: 'warn' });
    return;
  }
  const tiers = (snapshot?.traits || []).filter((t) => t.id === traitId).sort((a, b) => a.tierIndex - b.tierIndex);
  const best = (snapshot?.traitSummary || []).find((t) => t.id === traitId);
  const championIds = state.championsByTrait.get(traitId) || [];
  const tierRows = tiers.length
    ? `<div class="tier-table" role="table" aria-label="各激活档位的表现">
        <div class="tier-row tier-row-head" role="row"><span>档位</span><span>前四率</span><span>登顶率</span><span>均名</span><span>登场率</span></div>
        ${tiers
          .map(
            (t) => `<div class="tier-row ${best?.tierKey === t.tierKey ? 'is-best' : ''} ${t.reliable === false ? 'is-low-sample' : ''}" role="row">
            <span><b>${t.isUnique ? '独特' : `${t.units || '—'} 人`}</b>${best?.tierKey === t.tierKey ? '<small>最佳</small>' : t.reliable === false ? '<small>样本少</small>' : ''}</span>
            <span class="num">${fmtPct(t.top4Rate, 1)}</span>
            <span class="num">${fmtPct(t.winRate, 1)}</span>
            <span class="num">${fmtAvg(t.avgPlace, 2)}</span>
            <span class="num">${fmtPct(t.pickRate, 1)}</span>
          </div>`,
          )
          .join('')}
      </div>
      <p class="sheet-note sheet-note-inline">${icon('info', 13)} 仅将登场率不低于 0.1% 的档位纳入“最佳档位”评选，避免极小样本造成误判；样本少的档位仍列在上表中供参考。</p>`
    : `<p class="panel-empty">当前数据源暂未提供这个羁绊的档位统计。</p>`;
  const html = `
    <div class="trait-sheet-top">
      <div class="trait-sheet-icon"><img src="${esc(meta.icon)}" width="54" height="54" alt="" loading="lazy" decoding="async"></div>
      <div class="trait-sheet-info">
        <div class="sheet-tag-row">${best ? tierBadge(best.tier) : ''}<span class="cat-tag">${best?.isUnique ? '独特羁绊' : best ? `最佳 ${best.units || '—'} 人档位` : '羁绊'}</span></div>
        <p>${best ? `前四率 ${fmtPct(best.top4Rate, 1)} · 登顶率 ${fmtPct(best.winRate, 1)}` : '查看羁绊效果与可选英雄'}</p>
      </div>
    </div>
    ${meta.desc ? `<section class="sheet-section"><h4>羁绊效果</h4><p class="sheet-desc">${esc(meta.desc)}</p><p class="sheet-note sheet-note-inline">${icon('info', 13)} 文案为数据源中文简介中的效果描述，具体数值与档位加成以游戏内为准。</p></section>` : ''}
    <section class="sheet-section"><h4>各档位表现</h4>${tierRows}</section>
    <section class="sheet-section">
      <h4>可入选英雄 <small>${championIds.length} 位</small></h4>
      ${
        championIds.length
          ? `<div class="holder-grid">${championIds
              .map((id) => {
                const c = state.championById.get(id);
                return `<a class="holder-chip" href="#/hero/${encodeURIComponent(id)}"><img src="${esc(c.asset)}" width="36" height="36" alt="" loading="lazy" decoding="async"><span>${esc(c.name)}</span><small class="num">${c.cost} 费</small></a>`;
              })
              .join('')}</div>`
          : `<p class="panel-empty">当前赛季没有找到属于这个羁绊的英雄。</p>`
      }
    </section>
    <p class="sheet-note">${icon('info', 13)} “最佳档位”是各激活档位中综合强度最高的一档，并不代表每局都应强追高人口羁绊。</p>`;
  openSheet({
    title: meta.name,
    subtitle: best ? (best.isUnique ? `独特羁绊 · 综合评级 ${best.tier} 级` : `最佳 ${best.units || '—'} 人档位 · 综合评级 ${best.tier} 级`) : '羁绊详情',
    html,
    className: 'trait-sheet',
    onMount({ body, close }) {
      body.addEventListener('click', (event) => {
        if (event.target.closest('a[href]')) close();
      });
    },
  });
}
