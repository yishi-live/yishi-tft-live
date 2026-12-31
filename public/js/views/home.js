import { state } from '../state.js';
import { icon } from '../icons.js';
import { esc, fmtPct, fmtAvg, fmtCompact, fmtClock, fmtSignedPct, fmtSignedNum } from '../util.js';
import { brandBar, livePill, contextRow, snapshotNotice, sectionHead, heroStarCard, compCard, sourceFoot, tierBadge, itemIcon, metaChips } from '../components.js';

function quickTiles(snapshot) {
  const byWin = [...snapshot.units].sort((a, b) => b.winRate - a.winRate || b.score - a.score)[0];
  const byPick = [...snapshot.units].sort((a, b) => b.pickRate - a.pickRate || b.score - a.score)[0];
  const hotComp = [...snapshot.comps].sort((a, b) => b.pickRate - a.pickRate || b.score - a.score)[0];
  const hotUnit = byPick ? state.championById.get(byPick.id) : null;
  const bestItem = snapshot.items.find((it) => it.category === 'completed') || snapshot.items[0];
  const winMeta = byWin ? state.championById.get(byWin.id) : null;
  const bestComp = snapshot.comps[0];
  const itemMeta = bestItem ? state.itemById.get(bestItem.id) : null;
  const compShortTitle = hotComp.featured?.[0] || hotComp.title.split('·').pop().trim() || hotComp.title;
  const compShortTrait = hotComp.traits?.[0]?.name || hotComp.leveling;
  return `
  <div class="quick-grid">
    <a class="quick-tile quick-tile-hero" href="#/hero/${encodeURIComponent(byWin.id)}" aria-label="登顶王 ${esc(winMeta?.name || '')}，${fmtPct(byWin.winRate, 1)} 登顶率">
      <div class="quick-top"><span class="quick-ico">${icon('crown', 14)}</span><span>登顶王</span>${tierBadge(byWin.tier, 'sm')}</div>
      <div class="quick-main"><img src="${esc(winMeta.asset)}" width="42" height="42" alt="" loading="lazy" decoding="async"><span><b>${esc(winMeta.name)}</b><small>${esc(winMeta.traits[0] || '')}</small></span></div>
      <div class="quick-value"><b class="num">${fmtPct(byWin.winRate, 1)}</b><small>登顶率</small></div>
    </a>
    <a class="quick-tile quick-tile-comp" href="#/comp/${encodeURIComponent(hotComp.id)}" aria-label="最热阵容 ${esc(hotComp.title)}，登场率 ${fmtPct(hotComp.pickRate, 2)}">
      <div class="quick-top"><span class="quick-ico">${icon('flame', 14)}</span><span>最热阵容</span></div>
      <div class="quick-main"><img src="${esc(state.championById.get(hotComp.units[0])?.asset || '')}" width="42" height="42" alt="" loading="lazy" decoding="async"><span><b>${esc(compShortTitle)}</b><small>${esc(compShortTrait)}</small></span></div>
      <div class="quick-value"><b class="num">${fmtPct(hotComp.pickRate, 2)}</b><small>登场率</small></div>
    </a>
    <a class="quick-tile quick-tile-item" href="#/items" aria-label="最强成装 ${esc(itemMeta?.name || '')}，前四率 ${fmtPct(bestItem.top4Rate, 1)}">
      <div class="quick-top"><span class="quick-ico">${icon('shield', 14)}</span><span>最强成装</span>${tierBadge(bestItem.tier, 'sm')}</div>
      <div class="quick-main">${itemIcon(bestItem.id, { size: 42 })}<span><b>${esc(itemMeta?.name || '')}</b><small>登场 ${fmtPct(bestItem.pickRate, 1)}</small></span></div>
      <div class="quick-value"><b class="num">${fmtPct(bestItem.top4Rate, 1)}</b><small>前四率</small></div>
    </a>
  </div>`;
}

function risers(snapshot) {
  const sorted = [...snapshot.units].sort((a, b) => {
    const da = a.momentum?.winRateDelta || 0;
    const db = b.momentum?.winRateDelta || 0;
    return db - da || b.score - a.score;
  });
  const positive = sorted.filter((u) => (u.momentum?.winRateDelta || 0) > 0.0002).slice(0, 3);
  const list = positive.length ? positive : sorted.slice(0, 3);
  if (!list.length) return '';
  return `
  <div class="riser-list">
    ${list
      .map((u, i) => {
        const meta = state.championById.get(u.id);
        const w1 = u.windows?.[1]?.winRate;
        const w3 = u.windows?.[3]?.winRate;
        const delta = u.momentum?.winRateDelta || 0;
        return `
        <a class="riser-row" href="#/hero/${encodeURIComponent(u.id)}" aria-label="${esc(meta.name)}，近一日登顶率 ${fmtPct(w1)}，较前三日 ${fmtSignedPct(delta, 2)}">
          <span class="row-rank num">${String(i + 1).padStart(2, '0')}</span>
          <span class="riser-avatar cost-ring-${meta.cost}"><img src="${esc(meta.asset)}" width="44" height="44" alt="" loading="lazy" decoding="async"></span>
          <span class="riser-info"><b>${esc(meta.name)}</b><small>${meta.traits.slice(0, 2).map(esc).join(' · ')}</small></span>
          <span class="riser-values"><span><b class="num">${fmtPct(w1, 1)}</b><small>近 1 日</small></span><span class="riser-vs"><b class="num">${fmtPct(w3, 1)}</b><small>近 3 日</small></span></span>
          ${delta >= 0 ? `<span class="trend-chip up">${icon('trendUp', 12)} ${fmtSignedPct(delta, 2)}</span>` : `<span class="trend-chip down">${icon('trendDown', 12)} ${fmtSignedPct(delta, 2)}</span>`}
        </a>`;
      })
      .join('')}
  </div>`;
}

export function renderHome() {
  const snapshot = state.snapshot;
  const anchor = [...snapshot.units].sort((a, b) => b.score - a.score)[0] || snapshot.units[0];
  const anchorMeta = state.championById.get(anchor.id);
  const topComps = [...snapshot.comps].slice(0, 3);
  const topUnits = [...snapshot.units].slice(0, 5);
  const updated = fmtClock(snapshot.updatedAt);
  return `
  ${brandBar()}
  <div class="view view-enter home-view">
    <section class="hero-panel" style="--hero-art:url('${esc(anchorMeta.splash)}')" aria-labelledby="home-hero-title">
      <div class="hero-panel-art" aria-hidden="true"></div>
      <div class="hero-panel-glow" aria-hidden="true"></div>
      <div class="hero-panel-top">
        <span class="hero-live">${livePill(snapshot)}<span>LIVE</span></span>
        <span class="hero-edition">SET ${esc(state.catalog.setNumber)} <i></i> ${esc(snapshot.patch.label)}</span>
      </div>
      <div class="hero-copy">
        <div class="hero-kicker">云顶之弈 · 实时数据</div>
        <h1 id="home-hero-title">把版本，<br><span>握在手里。</span></h1>
        <p>${snapshot.units.length} 位英雄、${snapshot.comps.length} 套阵容与实时装备数据。<br>今天该玩谁，一屏就有答案。</p>
        <div class="hero-cta">
          <a class="btn btn-primary" href="#/heroes">查看英雄榜 ${icon('arrowRight', 16)}</a>
          <a class="btn btn-glass" href="#/comps">上分阵容</a>
        </div>
      </div>
      <div class="hero-panel-foot">
        <span class="hero-foot-item">${icon('clock', 13)} ${esc(updated)} 更新</span>
        <span class="hero-foot-dot"></span>
        <span class="hero-foot-item">${fmtCompact(snapshot.sample)} 场对局样本</span>
      </div>
      <div class="hero-watermark num" aria-hidden="true">${esc(snapshot.patch.label)}</div>
    </section>

    ${snapshotNotice(snapshot)}
    ${contextRow()}

    <div class="home-meta-row">${metaChips(snapshot)}<span class="home-meta-note">显示范围与下方所有榜单联动</span></div>

    <section class="home-section" aria-labelledby="quick-title">
      ${sectionHead('版本风向', { sub: '当前范围下最值得先看的三个答案' })}
      <h2 id="quick-title" class="sr-only">版本风向</h2>
      ${quickTiles(snapshot)}
    </section>

    <section class="home-section" aria-labelledby="star-title">
      ${sectionHead('版本之子', { link: '#/heroes', linkText: '全部英雄', sub: '综合评级前五 · 登顶率 / 前四率 / 登场率综合计算' })}
      <h2 id="star-title" class="sr-only">版本之子</h2>
      <div class="star-scroller" role="list">${topUnits.map((u, i) => `<div role="listitem">${heroStarCard(u, { rank: i + 1 })}</div>`).join('')}</div>
    </section>

    <section class="home-section" aria-labelledby="comps-title">
      ${sectionHead('上分阵容', { link: '#/comps', linkText: '全部阵容', sub: '按综合强度排序 · 点击查看成员、装备与运营节奏' })}
      <h2 id="comps-title" class="sr-only">上分阵容</h2>
      <div class="comp-list">${topComps.map((c) => compCard(c)).join('')}</div>
    </section>

    <section class="home-section" aria-labelledby="risers-title">
      ${sectionHead('正在升温', { link: '#/heroes', linkText: '完整榜单', sub: '近 1 日登顶率 − 近 3 日登顶率 · 捕捉短期动量' })}
      <h2 id="risers-title" class="sr-only">正在升温</h2>
      ${risers(snapshot)}
    </section>

    <a class="install-inline" href="#/me" aria-label="前往我的页面安装应用到手机">
      <span class="install-inline-ico">${icon('download', 20)}</span>
      <span><b>把弈势装进手机</b><small>添加到主屏幕 · 全屏启动 · 离线也能查看最近快照</small></span>
      ${icon('chevronRight', 18)}
    </a>
    ${sourceFoot(snapshot)}
  </div>`;
}

export function mountHome() {
  /* 首页的交互全部由全局事件委托（筛选 / 刷新 / 搜索）与原生链接完成。 */
}
