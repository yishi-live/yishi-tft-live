import { state, toggleCompare, removeCompare } from '../state.js';
import { icon } from '../icons.js';
import { esc, fmtPct, fmtAvg, fmtSignedPct, fmtSignedNum, clamp, vibrate } from '../util.js';
import { tierBadge, itemIcon, contextRow, snapshotNotice } from '../components.js';
import { openSheet, closeSheet, showToast } from '../ui.js';

function bestOf(units, getter, mode = 'max') {
  const values = units.map((u) => getter(u)).filter((v) => Number.isFinite(v));
  if (!values.length) return null;
  return mode === 'max' ? Math.max(...values) : Math.min(...values);
}

function topCompFor(unitId, snapshot) {
  return [...(snapshot.comps || [])].filter((c) => c.units.includes(unitId)).sort((a, b) => b.score - a.score)[0] || null;
}

function slotHtml(unit, index, removable = true) {
  if (!unit) {
    return `<button class="compare-slot compare-slot-empty" type="button" data-action="open-compare-picker" aria-label="添加第 ${index + 1} 位对比英雄">${icon('plus', 22)}<span>添加英雄</span></button>`;
  }
  const meta = state.championById.get(unit.id);
  return `<div class="compare-slot compare-slot-filled cost-ring-${meta.cost}">
    <a href="#/hero/${encodeURIComponent(unit.id)}" aria-label="查看 ${esc(meta.name)} 详情">
      <img src="${esc(meta.asset)}" width="62" height="62" alt="${esc(meta.name)}" loading="lazy" decoding="async">
      <b>${esc(meta.name)}</b>
      <small>${esc(meta.traits[0] || '')} · ${meta.cost} 费</small>
    </a>
    ${removable ? `<button class="slot-x" type="button" data-compare-remove="${esc(unit.id)}" aria-label="移除 ${esc(meta.name)}">${icon('close', 13)}</button>` : ''}
  </div>`;
}

function slotBoard(units) {
  return `<div class="compare-slots" aria-label="已选对比英雄">
    ${[0, 1, 2].map((i) => slotHtml(units[i], i)).join('')}
  </div>`;
}

function emptyPrompt(units) {
  const favs = state.favorites.units.filter((id) => state.championById.has(id) && !state.compare.includes(id)).slice(0, 3);
  const need = Math.max(0, 2 - units.length);
  const favHtml = favs
    .map((id) => {
      const m = state.championById.get(id);
      return `<button class="quick-fav-chip" type="button" data-compare-quick="${esc(id)}"><img src="${esc(m.asset)}" width="26" height="26" alt="" loading="lazy" decoding="async">${esc(m.name)}${icon('plus', 12)}</button>`;
    })
    .join('');
  return `
  <div class="compare-prompt">
    <div class="compare-prompt-art">${icon('compare', 34)}</div>
    <h2>${units.length ? '还差一位，就能开比' : '选两位英雄，数据见高下'}</h2>
    <p>${units.length ? `再选择 ${need} 位英雄，就能并排看到登顶率、前四率、平均名次和推荐出装。` : '最多同时对比 3 位英雄，所有指标都跟随当前段位与时间范围。'}</p>
    <div class="compare-prompt-actions">
      <button class="btn btn-primary" type="button" data-action="open-compare-picker">${icon('plus', 17)} 选择英雄</button>
      <a class="btn btn-soft" href="#/heroes">先逛逛英雄榜</a>
    </div>
    ${favs.length ? `<div class="compare-quick-favs"><span>从收藏快速添加</span><div>${favHtml}</div></div>` : ''}
  </div>`;
}

function compareRow(label, cells, rowKey = '') {
  return `<div class="compare-row" ${rowKey ? `data-row="${rowKey}"` : ''}><div class="compare-label">${esc(label)}</div>${cells.join('')}</div>`;
}

function rateCells(units, key, digits, bestValue, color) {
  return units.map((u) => {
    const value = u[key];
    const isBest = bestValue != null && Number(value) === Number(bestValue);
    const max = Math.max(...units.map((x) => Number(x[key]) || 0), 0.0001);
    return `<div class="compare-cell ${isBest ? 'is-best' : ''}">
      <b class="num">${fmtPct(value, digits)}</b>
      <span class="compare-bar compare-bar-${color}"><i style="width:${clamp((value / (max * 1.08)) * 100, 4, 100).toFixed(1)}%"></i></span>
    </div>`;
  });
}

function insights(units) {
  if (units.length < 2) return '';
  const metrics = [
    ['登顶率', (u) => u.winRate, 'max', (v) => fmtPct(v, 1)],
    ['前四率', (u) => u.top4Rate, 'max', (v) => fmtPct(v, 1)],
    ['平均名次', (u) => u.avgPlace, 'min', (v) => fmtAvg(v, 2)],
  ];
  const parts = [];
  for (const [label, getter, mode, fmt] of metrics) {
    const best = bestOf(units, getter, mode);
    const leaders = units
      .filter((u) => Number(getter(u)) === Number(best))
      .map((u) => state.championById.get(u.id)?.name)
      .filter(Boolean);
    if (leaders.length) parts.push(`${label} <b>${esc(leaders.join(' / '))}</b> <em class="num">${fmt(best)}</em>`);
  }
  return parts.join('<span class="insight-divider"></span>');
}

function compareTable(units, snapshot) {
  const metas = units.map((u) => state.championById.get(u.id));
  const maxWin = bestOf(units, (u) => u.winRate, 'max');
  const maxTop4 = bestOf(units, (u) => u.top4Rate, 'max');
  const maxPick = bestOf(units, (u) => u.pickRate, 'max');
  const minAvg = bestOf(units, (u) => u.avgPlace, 'min');
  const maxScore = bestOf(units, (u) => u.score, 'max');

  const heads = units.map((u, i) => {
    const meta = metas[i];
    return `<div class="compare-cell compare-hero-head">
      <span class="compare-head-avatar cost-ring-${meta.cost}"><img src="${esc(meta.asset)}" width="58" height="58" alt="${esc(meta.name)}" loading="lazy" decoding="async"></span>
      <b>${esc(meta.name)}</b>
      <small>${meta.cost} 费 · ${esc(meta.roleLabel)}</small>
    </div>`;
  });
  const scoreCells = units.map((u) => `<div class="compare-cell ${Number(u.score) === Number(maxScore) ? 'is-best' : ''}"><span class="compare-tier">${tierBadge(u.tier)}<small class="num">#${u.rank}</small></span></div>`);
  const avgCells = units.map((u) => {
    const isBest = Number(u.avgPlace) === Number(minAvg);
    return `<div class="compare-cell ${isBest ? 'is-best' : ''}"><b class="num">${fmtAvg(u.avgPlace, 2)}</b><span class="compare-bar compare-bar-amber"><i style="width:${clamp(((8 - u.avgPlace) / 7) * 100, 4, 100).toFixed(1)}%"></i></span></div>`;
  });
  const momentumCells = units.map((u) => {
    const d = u.momentum?.winRateDelta || 0;
    const a = u.momentum?.avgPlaceDelta || 0;
    const dFlat = Math.abs(d) < 0.00005;
    const aFlat = Math.abs(a) < 0.005;
    return `<div class="compare-cell"><b class="num ${dFlat ? '' : d >= 0 ? 'positive' : 'negative'}">${dFlat ? '0.00%' : fmtSignedPct(d, 2)}</b><small>登顶动量</small><span class="compare-sub ${aFlat ? '' : a <= 0 ? 'positive' : 'negative'}">均名 ${aFlat ? '0.00' : fmtSignedNum(a, 2)}</span></div>`;
  });
  const rollingCells = units.map((u) => `<div class="compare-cell compare-rolling">${[1, 3, 7].map((d) => `<span><small>${d} 日</small><b class="num">${u.windows?.[d] ? fmtPct(u.windows[d].winRate, 1) : '—'}</b></span>`).join('')}</div>`);
  const traitCells = metas.map((m) => `<div class="compare-cell compare-traits">${m.traits.map((name) => `<span>${esc(name)}</span>`).join('')}</div>`);
  const itemCells = units.map((u) => {
    const ids = (snapshot.hotItems?.[u.id] || []).slice(0, 3);
    if (!ids.length) return `<div class="compare-cell"><small>暂无数据</small></div>`;
    return `<div class="compare-cell compare-items">${ids.map((id) => `<button type="button" class="compare-item-btn" data-action="open-item" data-item-id="${esc(id)}" aria-label="查看 ${esc(state.itemById.get(id)?.name || '')}">${itemIcon(id, { size: 34 })}</button>`).join('')}</div>`;
  });
  const compCells = units.map((u) => {
    const c = topCompFor(u.id, snapshot);
    return c
      ? `<div class="compare-cell compare-comp"><a href="#/comp/${encodeURIComponent(c.id)}"><span>${tierBadge(c.tier, 'sm')}${esc(c.title)}</span><small>前四 ${fmtPct(c.top4Rate, 1)}</small></a></div>`
      : `<div class="compare-cell"><small>暂无</small></div>`;
  });

  return `
  <div class="insight-strip compare-insight">${icon('sparkles', 15)}<span>${insights(units)}</span></div>
  <div class="compare-table-wrap">
    <div class="compare-table" style="--compare-cols:${units.length}">
      ${compareRow('', heads, 'head')}
      ${compareRow('综合评级', scoreCells, 'tier')}
      ${compareRow('登顶率', rateCells(units, 'winRate', 1, maxWin, 'lime'), 'win')}
      ${compareRow('前四率', rateCells(units, 'top4Rate', 1, maxTop4, 'cyan'), 'top4')}
      ${compareRow('登场率', rateCells(units, 'pickRate', 1, maxPick, 'violet'), 'pick')}
      ${compareRow('平均名次', avgCells, 'avg')}
      ${compareRow('近期动量', momentumCells, 'momentum')}
      ${compareRow('滚动登顶', rollingCells, 'rolling')}
      ${compareRow('羁绊', traitCells, 'traits')}
      ${compareRow('推荐装备', itemCells, 'items')}
      ${compareRow('适配阵容', compCells, 'comps')}
    </div>
  </div>
  <p class="compare-note">${icon('info', 13)} 绿色高亮代表在已选英雄中该项数据最佳；“滚动登顶”为近 1 / 3 / 7 天窗口的登顶率，“推荐装备”为当前段位范围的热门携带。</p>`;
}

export function renderCompare() {
  const snapshot = state.snapshot;
  const units = state.compare.map((id) => snapshot.units.find((u) => u.id === id)).filter(Boolean);
  return `
  <div class="view view-enter compare-view detail-page">
    <header class="compare-topbar">
      <button class="icon-btn" type="button" data-action="go-back" aria-label="返回上一页">${icon('chevronLeft', 21)}</button>
      <div class="compare-topbar-title"><b>英雄对比</b><small>VERSUS · SET ${esc(state.catalog.setNumber)} · ${esc(snapshot.patch.label)}</small></div>
      <button class="icon-btn" type="button" data-action="open-compare-picker" aria-label="选择对比英雄">${icon('plus', 21)}</button>
    </header>
    <div class="compare-intro">
      <div class="eyebrow">SIDE BY SIDE</div>
      <h1>数据摆在一起，<br><span>强弱一眼看清。</span></h1>
      <p>最多选择 3 位英雄，所有指标跟随下方数据范围同步变化。</p>
    </div>
    ${contextRow()}
    ${snapshotNotice(snapshot)}
    <div class="compare-board">
      ${slotBoard(units)}
      ${units.length >= 2 ? compareTable(units, snapshot) : emptyPrompt(units)}
    </div>
  </div>`;
}

export function mountCompare(root) {
  root.addEventListener('click', (event) => {
    const remove = event.target.closest('[data-compare-remove]');
    if (remove) {
      removeCompare(remove.dataset.compareRemove);
      window.dispatchEvent(new CustomEvent('yishi:rerender', { detail: { preserveScroll: true } }));
      return;
    }
    const quick = event.target.closest('[data-compare-quick]');
    if (quick) {
      const res = toggleCompare(quick.dataset.compareQuick);
      if (res.reason === 'full') showToast('最多同时对比 3 位英雄，先移除一位再添加', { tone: 'warn' });
      else window.dispatchEvent(new CustomEvent('yishi:rerender', { detail: { preserveScroll: true } }));
    }
  });
}

/* ---------------- 对比英雄选择器 ---------------- */

export function openComparePickerSheet() {
  let query = '';
  const selected = () => new Set(state.compare);
  const snapshot = state.snapshot;
  const allHeroes = [...state.catalog.champions].sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name, 'zh-CN'));
  const rowHtml = (meta) => {
    const unit = snapshot.units.find((u) => u.id === meta.id);
    const active = selected().has(meta.id);
    return `<button class="picker-row ${active ? 'is-selected' : ''}" type="button" data-picker-toggle="${esc(meta.id)}" aria-pressed="${active}">
      <span class="picker-avatar cost-ring-${meta.cost}"><img src="${esc(meta.asset)}" width="42" height="42" alt="" loading="lazy" decoding="async"></span>
      <span class="picker-info"><b>${esc(meta.name)}</b><small>${meta.cost} 费 · ${meta.traits.slice(0, 2).map(esc).join(' · ')}</small></span>
      ${unit ? `<span class="picker-stat"><b class="num">${fmtPct(unit.winRate, 1)}</b><small>登顶</small></span>` : ''}
      <span class="picker-check">${active ? icon('check', 16) : icon('plus', 16)}</span>
    </button>`;
  };
  const listHtml = () => {
    const q = query.trim().toLowerCase();
    const list = allHeroes.filter((h) => !q || `${h.name} ${h.traits.join(' ')} ${h.id} ${h.cost}费`.toLowerCase().includes(q));
    if (!list.length) return `<div class="picker-empty">${icon('search', 24)}<p>没有找到“${esc(query)}”相关的英雄</p></div>`;
    return list.map(rowHtml).join('');
  };
  const quickFavs = state.favorites.units.filter((id) => state.championById.has(id));
  openSheet({
    title: '选择对比英雄',
    subtitle: '最多同时对比 3 位 · 点击切换选中状态',
    className: 'compare-picker-sheet',
    html: `
      <div class="picker-top">
        <label class="search-box" for="picker-search">${icon('search', 18)}<input id="picker-search" type="search" placeholder="搜索英雄 / 羁绊" autocomplete="off" aria-label="搜索对比英雄"><button class="search-clear" type="button" data-picker-clear aria-label="清空搜索" hidden>${icon('close', 15)}</button></label>
        ${
          quickFavs.length
            ? `<div class="picker-quick"><span>收藏快速添加</span><div>${quickFavs
                .map((id) => {
                  const m = state.championById.get(id);
                  return `<button type="button" class="quick-fav-chip ${selected().has(id) ? 'is-selected' : ''}" data-picker-toggle="${esc(id)}"><img src="${esc(m.asset)}" width="24" height="24" alt="" loading="lazy" decoding="async">${esc(m.name)}${selected().has(id) ? icon('check', 12) : icon('plus', 12)}</button>`;
                })
                .join('')}</div></div>`
            : ''
        }
        <div class="picker-status"><span id="picker-count"></span><button class="text-link" type="button" data-picker-clear-all>清空已选</button></div>
      </div>
      <div class="picker-list" id="picker-list" aria-live="polite">${listHtml()}</div>
      <div class="picker-footer"><button class="btn btn-primary full-btn" type="button" data-picker-done>完成选择</button></div>`,
    onMount({ body, close }) {
      const listEl = body.querySelector('#picker-list');
      const countEl = body.querySelector('#picker-count');
      const search = body.querySelector('#picker-search');
      const clear = body.querySelector('[data-picker-clear]');
      const syncMeta = () => {
        const n = state.compare.length;
        countEl.textContent = `已选 ${n} / 3 位`;
        body.querySelectorAll('.picker-row').forEach((row) => {
          const active = selected().has(row.dataset.pickerToggle);
          row.classList.toggle('is-selected', active);
          row.setAttribute('aria-pressed', String(active));
          const check = row.querySelector('.picker-check');
          if (check) check.innerHTML = active ? icon('check', 16) : icon('plus', 16);
        });
        body.querySelectorAll('.picker-quick [data-picker-toggle]').forEach((chip) => {
          const active = selected().has(chip.dataset.pickerToggle);
          chip.classList.toggle('is-selected', active);
        });
      };
      const refreshList = () => {
        listEl.innerHTML = listHtml();
        if (clear) clear.hidden = !query;
        syncMeta();
      };
      const toggle = (id) => {
        const res = toggleCompare(id);
        if (res.reason === 'full') {
          showToast('最多同时对比 3 位英雄，先移除一位再添加', { tone: 'warn' });
          return;
        }
        if (state.prefs.haptics) vibrate(6);
        refreshList();
        window.dispatchEvent(new CustomEvent('yishi:rerender', { detail: { preserveScroll: true } }));
      };
      search?.addEventListener('input', () => {
        query = search.value;
        listEl.innerHTML = listHtml();
        if (clear) clear.hidden = !query;
      });
      clear?.addEventListener('click', () => {
        query = '';
        if (search) {
          search.value = '';
          search.focus({ preventScroll: true });
        }
        refreshList();
      });
      body.addEventListener('click', (event) => {
        const toggleBtn = event.target.closest('[data-picker-toggle]');
        if (toggleBtn) {
          toggle(toggleBtn.dataset.pickerToggle);
          return;
        }
        if (event.target.closest('[data-picker-clear-all]')) {
          state.compare = [];
          refreshList();
          window.dispatchEvent(new CustomEvent('yishi:rerender', { detail: { preserveScroll: true } }));
          return;
        }
        if (event.target.closest('[data-picker-done]')) close();
      });
      syncMeta();
    },
  });
}
