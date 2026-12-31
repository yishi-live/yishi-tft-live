import { state, savePrefs } from '../state.js';
import { icon } from '../icons.js';
import { esc, fmtPct, fmtAvg, fmtSignedPct, vibrate } from '../util.js';
import { brandBar, pageHeading, contextRow, snapshotNotice, heroRow, costFilterChips, emptyState, sourceFoot, tierBadge, trendChip } from '../components.js';

const SORTS = [
  ['score', '综合评级'],
  ['win', '登顶率最高'],
  ['top4', '前四率最高'],
  ['pick', '登场率最高'],
  ['avg', '平均名次最好'],
  ['rising', '短期升温最快'],
];

/** 纯函数：按当前 UI 状态筛选、排序。便于单元测试与推理。 */
export function selectHeroes(snapshot = state.snapshot, ui = state.ui, championById = state.championById) {
  const q = String(ui.heroQuery || '').trim().toLowerCase();
  const tokens = q.split(/\s+/).filter(Boolean);
  const cost = Number(ui.heroCost) || 0;
  let list = (snapshot?.units || []).filter((u) => {
    const meta = championById.get(u.id);
    if (!meta) return false;
    if (cost && meta.cost !== cost) return false;
    if (!tokens.length) return true;
    const hay = `${meta.name} ${meta.traits.join(' ')} ${meta.roleLabel} ${meta.id} ${meta.cost}费`.toLowerCase();
    return tokens.every((token) => hay.includes(token));
  });
  list = [...list];
  const sort = ui.heroSort || 'score';
  const byId = (a, b) => String(a.id).localeCompare(String(b.id));
  switch (sort) {
    case 'win':
      list.sort((a, b) => b.winRate - a.winRate || b.score - a.score || byId(a, b));
      break;
    case 'top4':
      list.sort((a, b) => b.top4Rate - a.top4Rate || b.score - a.score || byId(a, b));
      break;
    case 'pick':
      list.sort((a, b) => b.pickRate - a.pickRate || b.score - a.score || byId(a, b));
      break;
    case 'avg':
      list.sort((a, b) => a.avgPlace - b.avgPlace || b.score - a.score || byId(a, b));
      break;
    case 'rising':
      list.sort((a, b) => (b.momentum?.winRateDelta || 0) - (a.momentum?.winRateDelta || 0) || b.score - a.score || byId(a, b));
      break;
    case 'score':
    default:
      list.sort((a, b) => b.score - a.score || byId(a, b));
      break;
  }
  return list;
}

function insightHtml(list, ui) {
  if (!list.length) return `${icon('info', 15)}<span>换个关键词，或者放宽筛选试试。</span>`;
  const top = [...list].sort((a, b) => b.winRate - a.winRate || b.score - a.score)[0];
  const meta = state.championById.get(top.id);
  const sCount = list.filter((u) => u.tier === 'S').length;
  const costText = Number(ui.heroCost) ? `${ui.heroCost} 费中` : '当前范围';
  return `${icon('bolt', 15)}<span>${esc(costText)}登顶率最高：<b>${esc(meta?.name || '')}</b> <em class="num">${fmtPct(top.winRate, 1)}</em><span class="insight-sub">前四 ${fmtPct(top.top4Rate, 1)} · 共 ${list.length} 位${sCount ? ` · ${sCount} 位 S 级` : ''}</span></span>`;
}

function listHtml(list, limit) {
  if (!list.length) {
    return emptyState({
      iconName: 'search',
      title: '没有找到符合条件的英雄',
      text: '试试更短的关键词，或清空费用与搜索条件。',
      actionHtml: `<button class="btn btn-soft" type="button" data-hero-reset>重置筛选</button>`,
    });
  }
  const shown = list.slice(0, limit);
  const rest = list.length - shown.length;
  return `
    <div class="hero-list">${shown.map((u, i) => heroRow(u, { rank: i + 1 })).join('')}</div>
    <div class="list-foot">
      <span class="list-count">已展示 ${shown.length} / ${list.length} 位</span>
      ${rest > 0 ? `<button class="btn btn-soft load-more-btn" type="button" data-hero-more>显示更多英雄 ${icon('chevronDown', 16)}</button>` : `<span class="list-complete">${icon('check', 14)} 已到底部</span>`}
    </div>`;
}

export function renderHeroes() {
  const snapshot = state.snapshot;
  const ui = state.ui;
  return `
  ${brandBar()}
  <div class="view view-enter heroes-view">
    ${pageHeading({
      eyebrow: `CHAMPIONS · SET ${state.catalog.setNumber} · ${snapshot.patch.label}`,
      title: '英雄强度榜',
      lead: '谁在赢，数据说话。登顶率、前四率与登场率实时更新。',
    })}
    ${contextRow()}
    ${snapshotNotice(snapshot)}
    <div class="search-row">
      <label class="search-box" for="hero-search">
        ${icon('search', 18)}
        <input id="hero-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索英雄或羁绊" value="${esc(ui.heroQuery)}" aria-label="搜索英雄或羁绊">
        <button class="search-clear" type="button" data-search-clear aria-label="清空搜索" ${ui.heroQuery ? '' : 'hidden'}>${icon('close', 15)}</button>
      </label>
      <label class="select-wrap" for="hero-sort">
        <span class="sr-only">排序方式</span>
        <select id="hero-sort" class="sort-select" aria-label="排序方式">
          ${SORTS.map(([value, label]) => `<option value="${value}" ${ui.heroSort === value ? 'selected' : ''}>${label}</option>`).join('')}
        </select>
        ${icon('chevronDown', 14)}
      </label>
    </div>
    <div class="cost-row" role="group" aria-label="按费用筛选">${costFilterChips(ui.heroCost)}</div>
    <div class="insight-strip" id="hero-insight"></div>
    <div class="list-summary"><span id="hero-list-count"></span><span class="list-summary-note">评级为相对分位 · 非绝对胜率</span></div>
    <div id="hero-list" aria-live="polite"></div>
    ${sourceFoot(snapshot)}
  </div>`;
}

export function mountHeroes(root) {
  const snapshot = state.snapshot;
  const ui = state.ui;
  const input = root.querySelector('#hero-search');
  const clearBtn = root.querySelector('[data-search-clear]');
  const sortSelect = root.querySelector('#hero-sort');
  const listEl = root.querySelector('#hero-list');
  const countEl = root.querySelector('#hero-list-count');
  const insightEl = root.querySelector('#hero-insight');
  const costRow = root.querySelector('.cost-row');

  const refresh = () => {
    const list = selectHeroes(snapshot, state.ui, state.championById);
    listEl.innerHTML = listHtml(list, state.ui.heroLimit);
    countEl.textContent = `${list.length} 位英雄`;
    insightEl.innerHTML = insightHtml(list, state.ui);
    clearBtn.hidden = !state.ui.heroQuery;
  };

  input?.addEventListener('input', () => {
    state.ui.heroQuery = input.value;
    state.ui.heroLimit = 15;
    refresh();
  });
  input?.addEventListener('search', () => {
    state.ui.heroQuery = input.value;
    state.ui.heroLimit = 15;
    refresh();
  });
  clearBtn?.addEventListener('click', () => {
    state.ui.heroQuery = '';
    state.ui.heroLimit = 15;
    if (input) {
      input.value = '';
      input.focus({ preventScroll: true });
    }
    refresh();
  });
  sortSelect?.addEventListener('change', () => {
    state.ui.heroSort = sortSelect.value;
    state.ui.heroLimit = 15;
    savePrefs({ heroSort: sortSelect.value });
    if (state.prefs.haptics) vibrate(6);
    refresh();
  });
  costRow?.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-cost]');
    if (!btn) return;
    state.ui.heroCost = Number(btn.dataset.cost) || 0;
    state.ui.heroLimit = 15;
    costRow.querySelectorAll('[data-cost]').forEach((el) => {
      const active = Number(el.dataset.cost) === state.ui.heroCost;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-pressed', String(active));
    });
    if (state.prefs.haptics) vibrate(6);
    refresh();
  });
  listEl?.addEventListener('click', (event) => {
    if (event.target.closest('[data-hero-more]')) {
      state.ui.heroLimit += 15;
      refresh();
    } else if (event.target.closest('[data-hero-reset]')) {
      state.ui.heroQuery = '';
      state.ui.heroCost = 0;
      state.ui.heroLimit = 15;
      if (input) input.value = '';
      costRow?.querySelectorAll('[data-cost]').forEach((el) => {
        const active = Number(el.dataset.cost) === 0;
        el.classList.toggle('is-active', active);
        el.setAttribute('aria-pressed', String(active));
      });
      refresh();
    }
  });

  refresh();
}
