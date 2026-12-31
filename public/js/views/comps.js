import { state } from '../state.js';
import { icon } from '../icons.js';
import { esc, fmtPct, fmtAvg, fmtCompact, fmtSignedNum, vibrate } from '../util.js';
import { brandBar, pageHeading, contextRow, snapshotNotice, compCard, traitPill, unitStack, emptyState, sourceFoot, tierBadge, sectionHead } from '../components.js';

const SORTS = [
  ['score', '综合评级'],
  ['top4', '前四率最高'],
  ['win', '登顶率最高'],
  ['pick', '登场率最高'],
  ['avg', '平均名次最好'],
];

export function selectComps(snapshot = state.snapshot, ui = state.ui, championById = state.championById, traitById = state.traitById) {
  const tokens = String(ui.compQuery || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  let list = (snapshot?.comps || []).filter((c) => {
    if (!tokens.length) return true;
    const names = (c.units || []).map((id) => championById.get(id)?.name || '').join(' ');
    const featured = (c.featured || []).join(' ');
    const traits = (c.traits || []).map((t) => `${t.name} ${traitById.get(t.id)?.name || ''}`).join(' ');
    const hay = `${c.title} ${featured} ${names} ${traits}`.toLowerCase();
    return tokens.every((token) => hay.includes(token));
  });
  list = [...list];
  const sort = ui.compSort || 'score';
  const tie = (a, b) => b.score - a.score || String(a.id).localeCompare(String(b.id));
  switch (sort) {
    case 'top4':
      list.sort((a, b) => b.top4Rate - a.top4Rate || tie(a, b));
      break;
    case 'win':
      list.sort((a, b) => b.winRate - a.winRate || tie(a, b));
      break;
    case 'pick':
      list.sort((a, b) => b.pickRate - a.pickRate || tie(a, b));
      break;
    case 'avg':
      list.sort((a, b) => a.avgPlace - b.avgPlace || tie(a, b));
      break;
    case 'score':
    default:
      list.sort(tie);
      break;
  }
  return list;
}

function featuredComp(comp) {
  const carryId = comp.builds?.[0]?.unitId || comp.units[0];
  const carry = state.championById.get(carryId) || state.championById.get(comp.units[0]);
  const traitHtml = (comp.traits || []).slice(0, 3).map((t) => traitPill(t)).join('');
  return `
  <a class="featured-comp" href="#/comp/${encodeURIComponent(comp.id)}" style="--comp-art:url('${esc(carry?.splash || '')}')" aria-label="本期首选阵容 ${esc(comp.title)}，前四率 ${fmtPct(comp.top4Rate, 1)}，查看详情">
    <span class="featured-art" aria-hidden="true"></span>
    <span class="featured-shade" aria-hidden="true"></span>
    <span class="featured-top">
      <span class="featured-label">${icon('sparkles', 14)} 本期首选</span>
      <span class="featured-rank">${tierBadge(comp.tier, 'sm')} <span class="num">#${String(comp.rank).padStart(2, '0')}</span></span>
    </span>
    <span class="featured-body">
      <span class="featured-title">${esc(comp.title)}</span>
      <span class="featured-sub">${esc(comp.featured?.length ? `核心 ${comp.featured.join(' · ')}` : `${comp.units.length} 人成型`)} · ${esc(comp.leveling)}</span>
      <span class="featured-comps">
        <span><small>前四率</small><b class="num">${fmtPct(comp.top4Rate, 1)}</b></span>
        <span><small>登顶率</small><b class="num">${fmtPct(comp.winRate, 1)}</b></span>
        <span><small>登场率</small><b class="num">${fmtPct(comp.pickRate, 2)}</b></span>
        <span><small>平均名次</small><b class="num">${fmtAvg(comp.avgPlace, 2)}</b></span>
      </span>
    </span>
    <span class="featured-bottom">
      <span class="featured-units">${unitStack(comp.units, { max: 6, size: 'sm' })}</span>
      <span class="featured-go">查看运营细节 ${icon('arrowRight', 14)}</span>
    </span>
  </a>`;
}

function insightHtml(list, q) {
  if (!list.length) return `${icon('info', 15)}<span>暂时没有这类阵容，换个英雄或羁绊试试。</span>`;
  const best = [...list].sort((a, b) => b.top4Rate - a.top4Rate || b.score - a.score)[0];
  const bestAvg = [...list].sort((a, b) => a.avgPlace - b.avgPlace || b.score - a.score)[0];
  if (q) return `${icon('search', 15)}<span>找到 <b>${list.length}</b> 套相关阵容<span class="insight-sub">前四率最高：${esc(best.title)} ${fmtPct(best.top4Rate, 1)}</span></span>`;
  return `${icon('bolt', 15)}<span>${list.length} 套成型阵容 · 平均名次最好 <b>${esc(bestAvg.title)}</b> <em class="num">${fmtAvg(bestAvg.avgPlace, 2)}</em><span class="insight-sub">前四率最高：${esc(best.title)} ${fmtPct(best.top4Rate, 1)}</span></span>`;
}

function listHtml(list, limit) {
  if (!list.length) {
    return emptyState({
      iconName: 'search',
      title: '没有找到匹配的阵容',
      text: '可以搜索主 C 英雄名或羁绊名，比如“德莱文”“花式射手”。',
      actionHtml: `<button class="btn btn-soft" type="button" data-comp-reset>清空搜索</button>`,
    });
  }
  const shown = list.slice(0, limit);
  const rest = list.length - shown.length;
  return `
    <div class="comp-list">${shown.map((c, i) => compCard(c, { rank: i + 1 })).join('')}</div>
    <div class="list-foot">
      <span class="list-count">已展示 ${shown.length} / ${list.length} 套</span>
      ${rest > 0 ? `<button class="btn btn-soft load-more-btn" type="button" data-comp-more>显示更多阵容 ${icon('chevronDown', 16)}</button>` : `<span class="list-complete">${icon('check', 14)} 已到底部</span>`}
    </div>`;
}

export function renderComps() {
  const snapshot = state.snapshot;
  const ui = state.ui;
  const featured = [...snapshot.comps].sort((a, b) => b.score - a.score)[0];
  return `
  ${brandBar()}
  <div class="view view-enter comps-view">
    ${pageHeading({
      eyebrow: `COMPS · SET ${state.catalog.setNumber} · ${snapshot.patch.label}`,
      title: '阵容雷达',
      lead: '从成型羁绊到核心出装，照着抄也能稳稳上分。',
    })}
    ${contextRow()}
    ${snapshotNotice(snapshot)}
    <div id="comps-featured-wrap">
      ${featured ? featuredComp(featured) : ''}
      <div class="featured-note">${icon('users', 13)} 从 ${fmtCompact(snapshot.sample)} 场对局中识别出的高胜率成型阵容</div>
    </div>
    <div class="search-row search-row-single">
      <label class="search-box" for="comp-search">
        ${icon('search', 18)}
        <input id="comp-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索英雄或羁绊" value="${esc(ui.compQuery)}" aria-label="搜索阵容、英雄或羁绊">
        <button class="search-clear" type="button" data-comp-clear aria-label="清空搜索" ${ui.compQuery ? '' : 'hidden'}>${icon('close', 15)}</button>
      </label>
      <label class="select-wrap" for="comp-sort">
        <span class="sr-only">排序方式</span>
        <select id="comp-sort" class="sort-select" aria-label="阵容排序方式">
          ${SORTS.map(([value, label]) => `<option value="${value}" ${ui.compSort === value ? 'selected' : ''}>${label}</option>`).join('')}
        </select>
        ${icon('chevronDown', 14)}
      </label>
    </div>
    <div class="insight-strip" id="comp-insight"></div>
    <div class="list-heading-row"><h2 id="comps-list-heading">完整排行</h2><span class="list-summary-note" id="comp-count"></span></div>
    <div id="comp-list" aria-live="polite"></div>
    ${sourceFoot(snapshot)}
  </div>`;
}

export function mountComps(root) {
  const snapshot = state.snapshot;
  const ui = state.ui;
  const input = root.querySelector('#comp-search');
  const clearBtn = root.querySelector('[data-comp-clear]');
  const sortSelect = root.querySelector('#comp-sort');
  const listEl = root.querySelector('#comp-list');
  const countEl = root.querySelector('#comp-count');
  const insightEl = root.querySelector('#comp-insight');
  const featuredWrap = root.querySelector('#comps-featured-wrap');
  const headingEl = root.querySelector('#comps-list-heading');

  const refresh = ({ fromInput = false } = {}) => {
    const q = String(state.ui.compQuery || '').trim();
    const list = selectComps(snapshot, state.ui, state.championById, state.traitById);
    listEl.innerHTML = listHtml(list, state.ui.compLimit);
    countEl.textContent = `${list.length} 套阵容`;
    insightEl.innerHTML = insightHtml(list, q);
    if (clearBtn) clearBtn.hidden = !state.ui.compQuery;
    if (featuredWrap) featuredWrap.hidden = Boolean(q);
    if (headingEl) headingEl.textContent = q ? '搜索结果' : '完整排行';
    if (fromInput && input) input.setAttribute('aria-describedby', 'comp-insight');
  };

  input?.addEventListener('input', () => {
    state.ui.compQuery = input.value;
    state.ui.compLimit = 10;
    refresh({ fromInput: true });
  });
  input?.addEventListener('search', () => {
    state.ui.compQuery = input.value;
    state.ui.compLimit = 10;
    refresh();
  });
  clearBtn?.addEventListener('click', () => {
    state.ui.compQuery = '';
    state.ui.compLimit = 10;
    if (input) {
      input.value = '';
      input.focus({ preventScroll: true });
    }
    refresh();
  });
  sortSelect?.addEventListener('change', () => {
    state.ui.compSort = sortSelect.value;
    state.ui.compLimit = 10;
    if (state.prefs.haptics) vibrate(6);
    refresh();
  });
  listEl?.addEventListener('click', (event) => {
    if (event.target.closest('[data-comp-more]')) {
      state.ui.compLimit += 10;
      refresh();
    } else if (event.target.closest('[data-comp-reset]')) {
      state.ui.compQuery = '';
      state.ui.compLimit = 10;
      if (input) input.value = '';
      refresh();
    }
  });
  refresh();
}
