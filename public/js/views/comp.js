import { state, isFavorite } from '../state.js';
import { icon, iconFilled } from '../icons.js';
import { esc, fmtPct, fmtAvg, fmtCompact, fmtClock, fmtSignedNum, clamp } from '../util.js';
import { snapshotNotice, tierBadge, traitPill, itemIcon, compTrendChart, emptyState, livePill } from '../components.js';

function compKpis(comp) {
  const cards = [
    { label: '前四率', value: fmtPct(comp.top4Rate, 1), hint: '稳定吃分能力', color: 'cyan', width: clamp(comp.top4Rate * 100, 4, 100), featured: true },
    { label: '登顶率', value: fmtPct(comp.winRate, 1), hint: '第 1 名占比', color: 'lime', width: clamp(comp.winRate * 100 * 2.4, 4, 100) },
    { label: '登场率', value: fmtPct(comp.pickRate, 2), hint: '占全部统计对局', color: 'violet', width: clamp(comp.pickRate * 100 * 10, 4, 100) },
    { label: '平均名次', value: fmtAvg(comp.avgPlace, 2), hint: '数值越低越好', color: 'amber', width: clamp(((8 - comp.avgPlace) / 7) * 100, 4, 100) },
  ];
  return cards
    .map(
      (c) => `
    <div class="kpi-card kpi-${c.color} ${c.featured ? 'kpi-featured' : ''}">
      <div class="kpi-head"><span>${c.label}</span><i class="kpi-dot"></i></div>
      <b class="kpi-value num">${c.value}</b><small>${c.hint}</small>
      <span class="signal-bar"><i style="width:${c.width.toFixed(1)}%"></i></span>
    </div>`,
    )
    .join('');
}

function memberGrid(comp) {
  return `<div class="member-grid">${comp.units
    .map((id) => {
      const meta = state.championById.get(id);
      if (!meta) return '';
      const core = comp.builds?.some((b) => b.unitId === id);
      return `<a class="member-card ${core ? 'is-core' : ''}" href="#/hero/${encodeURIComponent(id)}" aria-label="${esc(meta.name)}，${meta.cost} 费${core ? '，核心携带' : ''}">
        <span class="member-avatar cost-ring-${meta.cost}"><img src="${esc(meta.asset)}" width="54" height="54" alt="" loading="lazy" decoding="async">${core ? '<i class="core-dot" title="核心携带"></i>' : ''}</span>
        <b>${esc(meta.name)}</b><small class="num">${meta.cost} 费</small>
      </a>`;
    })
    .join('')}</div>`;
}

function buildCards(comp) {
  if (!comp.builds?.length) return `<p class="panel-empty">这套阵容暂无稳定的三件套样本，可以按主 C 定位灵活分配装备。</p>`;
  return `<div class="build-list">${comp.builds
    .slice(0, 4)
    .map((b) => {
      const meta = state.championById.get(b.unitId);
      if (!meta) return '';
      return `
      <div class="build-card">
        <div class="build-head">
          <a class="build-unit" href="#/hero/${encodeURIComponent(meta.id)}">
            <span class="build-avatar cost-ring-${meta.cost}"><img src="${esc(meta.asset)}" width="44" height="44" alt="${esc(meta.name)}" loading="lazy" decoding="async"></span>
            <span><b>${esc(meta.name)}</b><small>${fmtCompact(b.count)} 场 · 平均名次 <em class="num">${fmtAvg(b.avgPlace, 2)}</em></small></span>
          </a>
          ${b.placeChange < -0.02 ? `<span class="build-delta up">${fmtSignedNum(b.placeChange, 2)} 名次</span>` : ''}
        </div>
        <div class="build-items">
          ${b.itemIds
            .map((itemId) => {
              const item = state.itemById.get(itemId);
              return `<button class="build-item" type="button" data-action="open-item" data-item-id="${esc(itemId)}" aria-label="查看装备 ${esc(item?.name || '')}">
                ${itemIcon(itemId, { size: 34 })}<span>${esc(item?.name || '')}</span>
              </button>`;
            })
            .join('')}
        </div>
      </div>`;
    })
    .join('')}</div>`;
}

function topItems(comp) {
  const list = comp.topItems || [];
  if (!list.length) return `<p class="panel-empty">暂无热门装备数据。</p>`;
  return `<div class="top-items-list">${list
    .slice(0, 5)
    .map(
      (it) => `
    <button class="top-item-row" type="button" data-action="open-item" data-item-id="${esc(it.id)}" aria-label="查看装备 ${esc(state.itemById.get(it.id)?.name || '')}">
      ${itemIcon(it.id, { size: 32 })}
      <span class="top-item-name">${esc(state.itemById.get(it.id)?.name || '')}</span>
      <span class="top-item-stat"><small>均名</small><b class="num">${fmtAvg(it.avgPlace, 2)}</b></span>
      ${icon('chevronRight', 14, 'muted-ico')}
    </button>`,
    )
    .join('')}</div>`;
}

function traitGrid(comp) {
  return `<div class="trait-grid">${comp.traits
    .map((t) => {
      const meta = state.traitById.get(t.id);
      if (!meta) return '';
      return `<div class="trait-row-card ${t.isUnique ? 'is-unique' : ''}">
        <span class="trait-row-icon"><img src="${esc(meta.icon)}" width="28" height="28" alt="" loading="lazy" decoding="async"></span>
        <span class="trait-row-text"><b>${esc(meta.name)}</b><small>${t.isUnique ? '独特羁绊' : t.units ? `${t.units} 人激活` : '已激活'}</small></span>
        ${t.units ? `<span class="trait-count-badge num">${t.units}</span>` : ''}
      </div>`;
    })
    .join('')}</div>`;
}

function summaryCard(comp) {
  const carryId = comp.builds?.[0]?.unitId || comp.units[0];
  const carry = state.championById.get(carryId);
  const carryBuild = comp.builds?.find((b) => b.unitId === carryId) || comp.builds?.[0];
  const itemsText = carryBuild ? carryBuild.itemIds.map((id) => state.itemById.get(id)?.name).filter(Boolean).join(' + ') : '';
  const mainTrait = comp.traits.find((t) => !t.isUnique && t.units) || comp.traits[0];
  return `
  <div class="summary-card">
    <div class="summary-card-title">${icon('book', 15)} 一眼看懂这套阵容</div>
    <ul>
      <li>${icon('target', 14)}<span><b>核心：</b>${esc(carry?.name || '主 C')}${itemsText ? `，热门三件套为 ${esc(itemsText)}` : '，按对局装备灵活选择'}。</span></li>
      <li>${icon('users', 14)}<span><b>成型：</b>${comp.units.length} 人口${mainTrait ? `，核心羁绊 ${esc(mainTrait.name)}${mainTrait.units ? `（${mainTrait.units} 人）` : ''}` : ''}，平均名次 <b class="num">${fmtAvg(comp.avgPlace, 2)}</b>。</span></li>
      <li>${icon('clock', 14)}<span><b>节奏：</b>${esc(comp.leveling)}；当前范围登场率 <b class="num">${fmtPct(comp.pickRate, 2)}</b>，前四率 <b class="num">${fmtPct(comp.top4Rate, 1)}</b>。</span></li>
    </ul>
  </div>`;
}

function actionBar(comp) {
  const fav = isFavorite('comps', comp.id);
  const shareAttrs = `data-action="share" data-share-path="/comp/${encodeURIComponent(comp.id)}" data-share-title="${esc(comp.title)}" data-share-text="${esc(`${comp.title}：前四率 ${fmtPct(comp.top4Rate, 1)}，登顶率 ${fmtPct(comp.winRate, 1)}，平均名次 ${fmtAvg(comp.avgPlace, 2)}。来自弈势的云顶阵容雷达。`)}"`;
  return `
  <div class="detail-action-bar">
    <button class="bar-btn ${fav ? 'is-active' : ''}" type="button" data-action="toggle-fav" data-fav-type="comps" data-fav-id="${esc(comp.id)}" aria-label="${fav ? '取消收藏阵容' : '收藏阵容'}" aria-pressed="${fav}">
      ${fav ? iconFilled('star', 20) : icon('star', 20)}<span>${fav ? '已收藏' : '收藏'}</span>
    </button>
    <a class="btn btn-primary bar-main" href="#/comps">${icon('comps', 18)} 全部阵容</a>
    <button class="bar-btn" type="button" ${shareAttrs} aria-label="分享这套阵容">${icon('share', 20)}<span>分享</span></button>
  </div>`;
}

function plannerCta(comp) {
  return `<section class="planner-cta" aria-label="在阵容工坊中调整这套阵容">
    <span class="planner-cta-icon">${icon('layers', 22)}</span>
    <div class="planner-cta-text"><b>把这套阵容带进阵容工坊</b><p>自动放入 ${comp.units.length} 名英雄、核心装备与推荐星级；可自行改站位、换装备，实时看羁绊与手牌匹配。</p></div>
    <a class="btn btn-primary btn-sm planner-cta-btn" href="#/planner/comp/${encodeURIComponent(comp.id)}">调整站位 ${icon('arrowRight', 14)}</a>
  </section>`;
}

export function renderComp(route) {
  const comp = state.snapshot?.comps.find((c) => c.id === route.params.id);
  if (!comp) {
    return `
      <div class="view detail-missing">
        <div class="detail-topbar detail-topbar-plain"><a class="icon-btn glass" href="#/comps" aria-label="返回阵容雷达">${icon('chevronLeft', 20)}</a></div>
        ${emptyState({ iconName: 'comps', title: '没有找到这套阵容', text: '阵容聚类会随版本和筛选范围变化，去阵容雷达看看当前的成型阵容。', actionHtml: `<a class="btn btn-primary" href="#/comps">返回阵容雷达</a>` })}
      </div>`;
  }
  const snapshot = state.snapshot;
  const carryId = comp.builds?.[0]?.unitId || comp.units[0];
  const carry = state.championById.get(carryId) || state.championById.get(comp.units[0]);
  const trendFirst = comp.trends?.[0]?.avgPlace;
  const trendLast = comp.trends?.[comp.trends.length - 1]?.avgPlace;
  const trendText = trendFirst != null && trendLast != null ? `${fmtAvg(trendFirst, 2)} → ${fmtAvg(trendLast, 2)}` : '';
  const improved = trendFirst != null && trendLast != null && trendLast <= trendFirst;
  return `
  <div class="view detail-page comp-detail">
    <section class="comp-hero" style="--comp-art:url('${esc(carry?.splash || '')}')" aria-labelledby="comp-title">
      <span class="comp-hero-art" aria-hidden="true"></span>
      <span class="comp-hero-shade" aria-hidden="true"></span>
      <div class="detail-topbar">
        <a class="icon-btn glass" href="#/comps" aria-label="返回阵容雷达">${icon('chevronLeft', 20)}</a>
        <button class="icon-btn glass" type="button" data-action="share" data-share-path="/comp/${encodeURIComponent(comp.id)}" data-share-title="${esc(comp.title)}" data-share-text="${esc(`${comp.title}：前四率 ${fmtPct(comp.top4Rate, 1)}，登顶率 ${fmtPct(comp.winRate, 1)}。`)}" aria-label="分享阵容">${icon('share', 19)}</button>
      </div>
      <div class="comp-hero-content">
        <div class="unit-kicker"><span>阵容雷达</span><span class="unit-kicker-sep"></span><span>第 ${comp.rank} 名 / ${snapshot.comps.length} 套</span><span class="unit-kicker-sep"></span><span>${esc(snapshot.patch.label)}</span></div>
        <div class="comp-title-line"><h1 id="comp-title">${esc(comp.title)}</h1>${tierBadge(comp.tier, 'lg')}</div>
        <div class="comp-subline">${esc(comp.featured?.length ? `核心 ${comp.featured.join(' · ')}` : '成型阵容')}<span>·</span>${comp.units.length} 人口<span>·</span>${esc(comp.leveling)}</div>
        <div class="unit-traits">${comp.traits.slice(0, 4).map((t) => traitPill(t)).join('')}</div>
      </div>
    </section>

    <div class="detail-body">
      ${snapshotNotice(snapshot)}
      <div class="detail-context">
        <button class="filter-trigger" type="button" data-action="open-filter">${icon('sliders', 15)}<span>${esc(snapshot.filter.rankLabel)} · ${esc(snapshot.filter.daysLabel)}</span>${icon('chevronDown', 13)}</button>
        <button class="update-pill" type="button" data-action="open-info">${livePill(snapshot)}<span class="update-time">${esc(fmtClock(snapshot.updatedAt))} 更新</span>${icon('info', 13)}</button>
      </div>

      <section class="kpi-grid" aria-label="阵容核心指标">${compKpis(comp)}</section>
      ${summaryCard(comp)}
      ${plannerCta(comp)}

      <section class="panel members-panel" aria-labelledby="members-heading">
        <div class="panel-head">
          <div><h2 id="members-heading">阵容成员</h2><p>${comp.units.length} 人成型 · 带光点的为核心装备携带者，点击可查看英雄</p></div>
        </div>
        ${memberGrid(comp)}
      </section>

      <section class="panel builds-panel" aria-labelledby="builds-heading">
        <div class="panel-head">
          <div><h2 id="builds-heading">核心出装</h2><p>这套阵容中实际出现最多的三件套</p></div>
          <span class="panel-note">按场次排序</span>
        </div>
        ${buildCards(comp)}
      </section>

      <div class="comp-detail-grid">
        <section class="panel top-items-panel" aria-labelledby="top-items-heading">
          <div class="panel-head"><div><h2 id="top-items-heading">热门装备</h2><p>阵容内携带最多的装备</p></div></div>
          ${topItems(comp)}
        </section>
        <section class="panel traits-panel" aria-labelledby="comp-traits-heading">
          <div class="panel-head"><div><h2 id="comp-traits-heading">羁绊构成</h2><p>已激活的羁绊与独特羁绊</p></div></div>
          ${traitGrid(comp)}
        </section>
      </div>

      ${
        comp.trends?.length >= 2
          ? `<section class="panel trend-panel" aria-labelledby="comp-trend-heading">
        <div class="panel-head">
          <div><h2 id="comp-trend-heading">近 ${comp.trends.length} 日走势</h2><p>平均名次 · 数值越低越好，曲线向上代表走强</p></div>
          <span class="mood-chip ${improved ? 'mood-up' : 'mood-down'}">${trendText}</span>
        </div>
        ${compTrendChart(comp.trends)}
      </section>`
          : ''
      }

      <p class="detail-footnote">阵容由 MetaTFT 对真实对局进行聚类得到，成员、装备和羁绊均可能在实战中灵活调整；平均名次与胜率仅反映当前筛选范围内的历史表现。</p>
    </div>
    ${actionBar(comp)}
  </div>`;
}

export function mountComp() {
  /* 全部交互由全局事件委托与链接完成。 */
}
