import { state, isFavorite } from '../state.js';
import { icon, iconFilled } from '../icons.js';
import { esc, fmtPct, fmtAvg, fmtCompact, fmtClock, fmtSignedPct, fmtSignedNum, clamp } from '../util.js';
import { fetchUnitDetail } from '../api.js';
import { snapshotNotice, tierBadge, traitPill, trendChip, itemIcon, sectionHead, emptyState, livePill } from '../components.js';

function traitObjects(meta) {
  return (meta.traits || [])
    .map((name) => {
      const t = state.traitByName.get(name);
      return t ? { id: t.id, name: t.name } : null;
    })
    .filter(Boolean);
}

function kpiCards(unit) {
  const cards = [
    {
      label: '登顶率',
      value: fmtPct(unit.winRate, 1),
      hint: '第 1 名占比',
      color: 'lime',
      width: clamp(unit.winRate * 100 * 2.2, 4, 100),
      aria: `登顶率 ${fmtPct(unit.winRate, 1)}`,
      featured: true,
    },
    { label: '前四率', value: fmtPct(unit.top4Rate, 1), hint: '进入前四 · 吃分率', color: 'cyan', width: clamp(unit.top4Rate * 100, 4, 100), aria: `前四率 ${fmtPct(unit.top4Rate, 1)}` },
    { label: '登场率', value: fmtPct(unit.pickRate, 1), hint: '该范围每局出现', color: 'violet', width: clamp(unit.pickRate * 100 * 5, 4, 100), aria: `登场率 ${fmtPct(unit.pickRate, 1)}` },
    { label: '平均名次', value: fmtAvg(unit.avgPlace, 2), hint: '数值越低越好', color: 'amber', width: clamp(((8 - unit.avgPlace) / 7) * 100, 4, 100), aria: `平均名次 ${fmtAvg(unit.avgPlace, 2)}` },
  ];
  return cards
    .map(
      (c) => `
    <div class="kpi-card kpi-${c.color} ${c.featured ? 'kpi-featured' : ''}">
      <div class="kpi-head"><span>${c.label}</span><i class="kpi-dot"></i></div>
      <b class="kpi-value num">${c.value}</b>
      <small>${c.hint}</small>
      <span class="signal-bar" role="img" aria-label="${esc(c.aria)}"><i style="width:${c.width.toFixed(1)}%"></i></span>
    </div>`,
    )
    .join('');
}

function windowsPanel(unit, snapshot) {
  const windows = [1, 3, 7].map((d) => ({
    d,
    label: d === 1 ? '近 1 天' : `近 ${d} 天`,
    selected: Number(snapshot.filter.days) === d,
    data: unit.windows?.[d] || null,
  }));
  const maxWin = Math.max(...windows.map((w) => w.data?.winRate || 0), 0.01);
  const delta = unit.momentum?.winRateDelta || 0;
  const top4Delta = unit.momentum?.top4RateDelta || 0;
  const avgDelta = unit.momentum?.avgPlaceDelta || 0;
  const mood = delta > 0.002 ? '短期升温' : delta < -0.002 ? '短期降温' : '保持稳定';
  const moodClass = delta > 0.002 ? 'up' : delta < -0.002 ? 'down' : 'flat';
  return `
  <section class="panel performance-panel" aria-labelledby="perf-heading">
    <div class="panel-head">
      <div><h2 id="perf-heading">近期表现</h2><p>不同时间窗口的登顶率，看清短期势头</p></div>
      <span class="mood-chip mood-${moodClass}">${mood}</span>
    </div>
    <div class="window-grid">
      ${windows
        .map((w) => {
          const win = w.data?.winRate ?? null;
          const top4 = w.data?.top4Rate;
          const avg = w.data?.avgPlace;
          return `
          <div class="window-col ${w.selected ? 'is-selected' : ''}">
            <span class="window-label">${w.label}${w.selected ? '<i>当前</i>' : ''}</span>
            <b class="window-value num">${win != null ? fmtPct(win, 1) : '—'}</b>
            <span class="window-bar"><i style="width:${win != null ? clamp((win / maxWin) * 100, 4, 100).toFixed(1) : 0}%"></i></span>
            <span class="window-sub">前四 ${top4 != null ? fmtPct(top4, 1) : '—'} · 均名 ${avg != null ? fmtAvg(avg, 2) : '—'}</span>
          </div>`;
        })
        .join('')}
    </div>
    <div class="momentum-card">
      <div class="momentum-main">
        <span class="momentum-title">${icon('bolt', 14)} 短期动量</span>
        <span class="momentum-desc">近 1 日对比近 3 日</span>
      </div>
      <div class="momentum-values">
        <span><small>登顶率</small><b class="num ${Math.abs(delta) < 0.00005 ? '' : delta >= 0 ? 'positive' : 'negative'}">${Math.abs(delta) < 0.00005 ? '0.00%' : fmtSignedPct(delta, 2)}</b></span>
        <span><small>前四率</small><b class="num ${Math.abs(top4Delta) < 0.00005 ? '' : top4Delta >= 0 ? 'positive' : 'negative'}">${Math.abs(top4Delta) < 0.00005 ? '0.00%' : fmtSignedPct(top4Delta, 2)}</b></span>
        <span><small>平均名次</small><b class="num ${Math.abs(avgDelta) < 0.005 ? '' : avgDelta <= 0 ? 'positive' : 'negative'}">${Math.abs(avgDelta) < 0.005 ? '0.00' : fmtSignedNum(avgDelta, 2)}</b></span>
      </div>
    </div>
    <div id="unit-history-wrap" class="history-wrap" aria-live="polite"><div class="history-empty"><span class="spinner small"></span><span>正在读取近 7 日平均名次走势…</span></div></div>
  </section>`;
}

function hotItemsPanel(unitId, snapshot) {
  const ids = snapshot.hotItems?.[unitId] || [];
  if (!ids.length) {
    return `<section class="panel"><h2 class="panel-title">推荐出装</h2><p class="panel-empty">当前数据源暂未提供这位英雄的热门装备。</p></section>`;
  }
  const shown = ids.slice(0, 6);
  const isDefaultScope = snapshot.filter?.rank === 'platinum' && Number(snapshot.filter?.days) === 3;
  return `
  <section class="panel items-panel" aria-labelledby="items-heading">
    <div class="panel-head">
      <div><h2 id="items-heading">推荐出装</h2><p>${isDefaultScope ? '按玩家携带率排序的热门装备，点击查看装备详情' : '全站默认口径（铂金+ · 近 3 天）的热门装备，点击查看详情'}</p></div>
      <span class="panel-note">TOP ${shown.length}</span>
    </div>
    <div class="hot-items-grid">
      ${shown
        .map((id, i) => {
          const meta = state.itemById.get(id);
          if (!meta) return '';
          return `<button class="hot-item" type="button" data-action="open-item" data-item-id="${esc(id)}" aria-label="查看装备 ${esc(meta.name)} 的详情">
            <span class="hot-item-rank num">${String(i + 1).padStart(2, '0')}</span>
            ${itemIcon(id, { size: 44 })}
            <span class="hot-item-name">${esc(meta.name)}</span>
          </button>`;
        })
        .join('')}
    </div>
    <div id="unit-builds-wrap" class="unit-builds-wrap" aria-live="polite"><div class="history-empty"><span class="spinner small"></span><span>正在读取热门三件套组合…</span></div></div>
    <p class="panel-footnote">数据口径：热门单件为全站默认口径（铂金+ · 近 3 天）；三件套与近 7 日走势来自单英雄详情管线，跟随当前段位与时间筛选。装备选择请结合来牌与对手阵容灵活调整。</p>
  </section>`;
}

function unitCompRow(comp) {
  return `
  <a class="unit-comp-row" href="#/comp/${encodeURIComponent(comp.id)}" aria-label="${esc(comp.title)}，前四率 ${fmtPct(comp.top4Rate, 1)}">
    <span class="unit-comp-main">
      <span class="unit-comp-title">${tierBadge(comp.tier, 'sm')}<b>${esc(comp.title)}</b></span>
      <small>${esc(comp.leveling)} · ${comp.units.length} 人成型</small>
    </span>
    <span class="unit-comp-stats"><span><small>前四</small><b class="num">${fmtPct(comp.top4Rate, 1)}</b></span><span><small>均名</small><b class="num">${fmtAvg(comp.avgPlace, 2)}</b></span></span>
    ${icon('chevronRight', 16, 'muted-ico')}
  </a>`;
}

function statsGrid(meta) {
  const s = meta.stats || {};
  const val = (v, digits = 0) => (v == null ? '—' : Number(v).toFixed(digits));
  const items = [
    ['生命值', val(s.hp)],
    ['法力值', s.mana != null ? `${val(s.initialMana)} / ${val(s.mana)}` : '—'],
    ['护甲', val(s.armor)],
    ['魔抗', val(s.magicResist)],
    ['攻击力', val(s.attackDamage)],
    ['攻速', val(s.attackSpeed, 2)],
    ['攻击距离', s.range != null ? `${val(s.range)} 格` : '—'],
    ['定位', meta.roleLabel || '—'],
  ];
  return `<div class="stats-grid">${items.map(([k, v]) => `<div><span>${esc(k)}</span><b class="num">${esc(v)}</b></div>`).join('')}</div>`;
}

function trendDate(t) {
  const d = new Date(t);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function unitTrendChart(points) {
  const valid = (points || []).filter((p) => Number.isFinite(p.avgPlace) && p.avgPlace > 0);
  const shown = valid.slice(-7);
  if (shown.length < 2) {
    return `<div class="history-empty">${icon('clock', 14)}<span>数据源暂时只返回了 ${valid.length} 个历史数据点，不足以绘制走势图；上方滚动窗口仍然有效。</span></div>`;
  }
  const W = 340;
  const H = 104;
  const padX = 10;
  const padY = 14;
  const vals = shown.map((p) => p.avgPlace);
  let min = Math.min(...vals);
  let max = Math.max(...vals);
  const span = Math.max(0.12, max - min);
  min -= span * 0.18;
  max += span * 0.18;
  const stepX = (W - padX * 2) / (shown.length - 1);
  // 平均名次越低越好：min 放在画布上方，因此曲线向上代表走强
  const xy = shown.map((p, i) => [padX + i * stepX, padY + ((p.avgPlace - min) / (max - min)) * (H - padY * 2)]);
  const line = xy.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L${xy[xy.length - 1][0].toFixed(1)} ${H - 4} L${xy[0][0].toFixed(1)} ${H - 4} Z`;
  const first = shown[0].avgPlace;
  const last = shown[shown.length - 1].avgPlace;
  const diff = last - first;
  const improved = diff <= 0;
  const color = improved ? '#D5FF52' : '#FF8C9E';
  return `
  <div class="history-chart">
    <div class="history-chart-head">
      <div><b>${icon('trendUp', 13)} 近 ${shown.length} 日平均名次</b><span>按当前段位筛选 · 曲线向上 = 名次变好</span></div>
      <span class="mood-chip ${improved ? 'mood-up' : 'mood-down'}">${fmtAvg(first, 2)} → ${fmtAvg(last, 2)}（${fmtSignedNum(diff, 2)}）</span>
    </div>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="近 ${shown.length} 日平均名次走势，从 ${fmtAvg(first, 2)} 到 ${fmtAvg(last, 2)}">
      <defs><linearGradient id="unitHistoryFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".22"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
      <line x1="${padX}" y1="${H - 4}" x2="${W - padX}" y2="${H - 4}" stroke="rgba(255,255,255,.08)" stroke-dasharray="2 4"/>
      <path d="${area}" fill="url(#unitHistoryFill)"/>
      <path d="${line}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      ${xy.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i === xy.length - 1 ? 3.4 : 2.2}" fill="${i === xy.length - 1 ? color : '#0D1420'}" stroke="${color}" stroke-width="1.6"/>`).join('')}
    </svg>
    <div class="trend-axis"><span>${esc(trendDate(shown[0].t))} · ${fmtAvg(shown[0].avgPlace, 2)}</span><span>${esc(trendDate(shown[shown.length - 1].t))} · ${fmtAvg(shown[shown.length - 1].avgPlace, 2)}</span></div>
    <p class="chart-note">数据来自 MetaTFT unit_trends 每日数据；该接口仅响应段位筛选，时间窗口固定看最近 ${shown.length} 个自然日。</p>
  </div>`;
}

function buildCombosHtml(data) {
  const builds = data.builds || [];
  if (!builds.length) {
    return `<div class="history-empty">${icon('info', 14)}<span>这个筛选范围下三件套样本不足，暂不展示组合排名；可参考上方热门单件。</span></div>`;
  }
  return `
  <div class="combo-panel">
    <div class="combo-head"><b>${icon('layers', 14)} 热门三件套</b><span>单英雄管线 · 按出现场次排序 · 样本 ≥ ${fmtCompact(data.minBuildCount)} 场</span></div>
    <div class="combo-list">
      ${builds
        .slice(0, 4)
        .map(
          (b) => `<div class="combo-row">
            <div class="combo-icons">${b.itemIds
              .map((id) => `<button type="button" class="combo-icon" data-action="open-item" data-item-id="${esc(id)}" aria-label="查看装备 ${esc(state.itemById.get(id)?.name || '')}">${itemIcon(id, { size: 32 })}</button>`)
              .join('')}</div>
            <div class="combo-info"><b>${b.itemIds.map((id) => esc(state.itemById.get(id)?.name || '')).join(' + ')}</b><small>${fmtCompact(b.total)} 场 · 前四 ${fmtPct(b.top4Rate, 1)} · 登场 ${fmtPct(b.pickRate, 1)}</small></div>
            <div class="combo-avg"><b class="num">${fmtAvg(b.avgPlace, 2)}</b><small>均名</small></div>
          </div>`,
        )
        .join('')}
    </div>
  </div>`;
}

function actionBar(meta, unit) {
  const id = unit.id;
  const fav = isFavorite('units', id);
  const inCompare = state.compare.includes(id);
  const shareAttrs = `data-action="share" data-share-path="/hero/${encodeURIComponent(id)}" data-share-title="${esc(`${meta.name} · 英雄强度`)}" data-share-text="${esc(`${meta.name}：登顶率 ${fmtPct(unit.winRate, 1)}，前四率 ${fmtPct(unit.top4Rate, 1)}，平均名次 ${fmtAvg(unit.avgPlace, 2)}。来自弈势的实时云顶数据。`)}"`;
  return `
  <div class="detail-action-bar">
    <button class="bar-btn ${fav ? 'is-active' : ''}" type="button" data-action="toggle-fav" data-fav-type="units" data-fav-id="${esc(id)}" aria-label="${fav ? '取消收藏英雄' : '收藏英雄'}" aria-pressed="${fav}">
      ${fav ? iconFilled('star', 20) : icon('star', 20)}<span>${fav ? '已收藏' : '收藏'}</span>
    </button>
    ${
      inCompare
        ? `<a class="btn btn-primary bar-main" href="#/compare">${icon('compare', 18)} 查看对比 <span class="num">(${state.compare.length})</span></a>`
        : `<button class="btn btn-primary bar-main" type="button" data-action="toggle-compare" data-unit-id="${esc(id)}">${icon('plus', 18)} 加入对比</button>`
    }
    <button class="bar-btn" type="button" ${shareAttrs} aria-label="分享这位英雄的数据">${icon('share', 20)}<span>分享</span></button>
  </div>`;
}

export function renderHero(route) {
  const id = route.params.id;
  const meta = state.championById.get(id);
  const unit = state.snapshot?.units.find((u) => u.id === id);
  if (!meta || !unit) {
    return `
      ${''}
      <div class="view detail-missing">
        <div class="detail-topbar detail-topbar-plain"><a class="icon-btn glass" href="#/heroes" aria-label="返回英雄榜">${icon('chevronLeft', 20)}</a></div>
        ${emptyState({ iconName: 'search', title: '没有找到这位英雄', text: '数据版本可能已更新，去英雄榜看看当前赛季的英雄。', actionHtml: `<a class="btn btn-primary" href="#/heroes">返回英雄榜</a>` })}
      </div>`;
  }
  const snapshot = state.snapshot;
  const traits = traitObjects(meta);
  const comps = snapshot.comps.filter((c) => c.units.includes(id)).sort((a, b) => b.score - a.score).slice(0, 3);
  const topCompCount = snapshot.comps.filter((c) => c.units.includes(id)).length;
  return `
  <div class="view detail-page hero-detail">
    <section class="unit-hero" aria-labelledby="unit-name">
      <img class="unit-hero-art" src="${esc(meta.splash)}" width="720" height="405" alt="" fetchpriority="high" decoding="async">
      <div class="unit-hero-shade"></div>
      <div class="detail-topbar">
        <a class="icon-btn glass" href="#/heroes" aria-label="返回英雄榜">${icon('chevronLeft', 20)}</a>
        <button class="icon-btn glass" type="button" data-action="share" data-share-path="/hero/${encodeURIComponent(id)}" data-share-title="${esc(`${meta.name} · 英雄强度`)}" data-share-text="${esc(`${meta.name}：登顶率 ${fmtPct(unit.winRate, 1)}，前四率 ${fmtPct(unit.top4Rate, 1)}。来自弈势的实时云顶数据。`)}" aria-label="分享">${icon('share', 19)}</button>
      </div>
      <div class="unit-hero-content">
        <div class="unit-kicker"><span class="cost-text cost-text-${meta.cost}">${meta.cost} 费</span><span>${esc(meta.roleLabel)}</span><span class="unit-kicker-sep"></span><span>${esc(snapshot.patch.label)} · ${esc(snapshot.filter.rankLabel)}</span></div>
        <div class="unit-title-line"><h1 id="unit-name">${esc(meta.name)}</h1>${tierBadge(unit.tier, 'lg')}</div>
        <div class="unit-traits">${traits.map((t) => traitPill(t, { showCount: false })).join('')}</div>
      </div>
    </section>

    <div class="detail-body">
      ${snapshotNotice(snapshot)}
      <div class="detail-context">
        <button class="filter-trigger" type="button" data-action="open-filter">${icon('sliders', 15)}<span>${esc(snapshot.filter.rankLabel)} · ${esc(snapshot.filter.daysLabel)}</span>${icon('chevronDown', 13)}</button>
        <button class="update-pill" type="button" data-action="open-info">${livePill(snapshot)}<span class="update-time">${esc(fmtClock(snapshot.updatedAt))} 更新</span>${icon('info', 13)}</button>
      </div>

      <section class="kpi-grid" aria-label="核心指标">
        ${kpiCards(unit)}
      </section>
      <div class="rank-line">
        <span class="rank-line-block">${icon('trophy', 14)} 综合评级 <b>${unit.tier}</b> 级</span>
        <span>全英雄 <b class="num">#${unit.rank}</b> / ${snapshot.units.length}</span>
        <button class="text-link" type="button" data-action="open-info">评级说明</button>
      </div>

      ${windowsPanel(unit, snapshot)}
      ${hotItemsPanel(id, snapshot)}

      <section class="panel adapt-panel" aria-labelledby="adapt-heading">
        <div class="panel-head">
          <div><h2 id="adapt-heading">适配阵容</h2><p>${topCompCount ? `当前范围共有 ${topCompCount} 套高胜率阵容携带 ${esc(meta.name)}` : `当前范围暂无携带 ${esc(meta.name)} 的成型阵容`}</p></div>
        </div>
        ${comps.length ? `<div class="unit-comp-list">${comps.map(unitCompRow).join('')}</div>` : `<p class="panel-empty">当前范围的成型阵容聚类里没有固定携带这位英雄的配方。高费英雄常作为后期拼图灵活上场，可以先参考上方出装，或调整段位 / 时间范围再看看。</p>`}
      </section>

      <section class="panel ability-panel" aria-labelledby="ability-heading">
        <div class="panel-head">
          <div><h2 id="ability-heading">英雄技能</h2><p>${esc(meta.ability.name || '技能详情')} · 基础属性一览</p></div>
        </div>
        ${meta.ability.desc ? `<p class="ability-desc">${esc(meta.ability.desc)}</p><p class="panel-footnote">技能文案为数据源的中文简介，具体数值与加成以游戏内为准。</p>` : ''}
        ${statsGrid(meta)}
      </section>

      <p class="detail-footnote">评级与强度分为弈势对当前范围数据的二次计算，不代表绝对胜率；数据每 5 分钟从 MetaTFT 公开接口同步。</p>
    </div>
    ${actionBar(meta, unit)}
  </div>`;
}

export function mountHero(root, route) {
  const id = route.params.id;
  const historyWrap = root.querySelector('#unit-history-wrap');
  const buildsWrap = root.querySelector('#unit-builds-wrap');
  if (!historyWrap && !buildsWrap) return;
  let disposed = false;
  const observer = new MutationObserver(() => {
    if ((!historyWrap || !historyWrap.isConnected) && (!buildsWrap || !buildsWrap.isConnected)) {
      disposed = true;
      observer.disconnect();
    }
  });
  observer.observe(root, { childList: true, subtree: true });
  fetchUnitDetail(state.filter.days, state.filter.rank, id)
    .then((data) => {
      if (disposed) return;
      if (historyWrap?.isConnected) historyWrap.innerHTML = unitTrendChart(data.history || []);
      if (buildsWrap?.isConnected) buildsWrap.innerHTML = buildCombosHtml(data);
    })
    .catch((err) => {
      console.warn('[unit-detail]', err?.message || err);
      if (disposed) return;
      if (historyWrap?.isConnected) historyWrap.innerHTML = `<div class="history-empty">${icon('clock', 14)}<span>近 7 日走势暂时不可用，不影响上方实时数据。</span></div>`;
      if (buildsWrap?.isConnected) buildsWrap.innerHTML = `<div class="history-empty">${icon('info', 14)}<span>三件套组合暂时不可用，可参考上方热门单件。</span></div>`;
    });
}
