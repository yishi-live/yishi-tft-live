/** 把 MetaTFT 原始分布数据转换成弈势统一、可缓存、带评级的数据快照。 */
import { getDaysOption, getRankOption } from './config.mjs';

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const round = (n, digits = 5) => {
  if (!Number.isFinite(n)) return 0;
  const m = 10 ** digits;
  return Math.round(n * m) / m;
};

const LEVELING_LABELS = {
  'Fast 8': '快速上 8',
  'Fast 9': '快速上 9',
  'Fast 7': '快速上 7',
  'lvl 5': '5 级追三',
  'lvl 6': '6 级追三',
  'lvl 7': '7 级追三',
  'lvl 8': '8 级运营',
  'lvl 9': '9 级大成',
  'Slow Roll': '慢 D 追三',
  'Standard': '常规运营',
  'Standard 8': '常规上 8',
  'Standard 7': '常规上 7',
  'Level 7 Roll': '7 级 D 牌',
  'Level 6 Roll': '6 级 D 牌',
  'Level 8 Roll': '8 级 D 牌',
  'Level 9 Roll': '9 级 D 牌',
  'Standard 6': '常规上 6',
};

export function buildIndexes(catalog) {
  const championById = new Map(catalog.champions.map((c) => [c.id, c]));
  const traitById = new Map(catalog.traits.map((t) => [t.id, t]));
  const itemById = new Map(catalog.items.map((it) => [it.id, it]));
  const championsByTrait = new Map();
  for (const c of catalog.champions) {
    for (const trait of c.traitIds || []) {
      if (!championsByTrait.has(trait)) championsByTrait.set(trait, []);
      championsByTrait.get(trait).push(c.id);
    }
  }
  return { championById, traitById, itemById, championsByTrait };
}

export function sum(values) {
  let total = 0;
  for (const v of values) total += Number(v) || 0;
  return total;
}

/** 由 8 个名次的人数分布计算 登顶率 / 前四率 / 平均名次 / 登场率。 */
export function computeStats(placesInput, denominator = 0) {
  const places = (Array.isArray(placesInput) ? placesInput : []).slice(0, 8).map((n) => Number(n) || 0);
  const total = sum(places);
  if (total <= 0) {
    return { total: 0, winRate: 0, top4Rate: 0, avgPlace: 8, pickRate: 0 };
  }
  let weighted = 0;
  for (let i = 0; i < places.length; i += 1) weighted += (i + 1) * places[i];
  const denom = Number(denominator) > 0 ? Number(denominator) : total;
  return {
    total,
    winRate: round(places[0] / total, 6),
    top4Rate: round(sum(places.slice(0, 4)) / total, 6),
    avgPlace: round(weighted / total, 4),
    pickRate: round(total / denom, 6),
  };
}

export function compositeScore(stats) {
  const avgPlaceScore = clamp((8 - stats.avgPlace) / 7, 0, 1);
  return round(0.45 * stats.winRate + 0.35 * stats.top4Rate + 0.2 * avgPlaceScore, 6);
}

/** 综合分降序排列，并按分位给出 S / A / B / C / D 相对评级。 */
export function rankAndAssignTiers(list) {
  list.sort((a, b) => b.score - a.score || b.winRate - a.winRate || String(a.id ?? a.cluster ?? '').localeCompare(String(b.id ?? b.cluster ?? '')));
  const n = list.length;
  list.forEach((item, i) => {
    const p = n <= 1 ? 0 : i / (n - 1);
    item.rank = i + 1;
    item.tier = p < 0.1 ? 'S' : p < 0.3 ? 'A' : p < 0.6 ? 'B' : p < 0.85 ? 'C' : 'D';
  });
  return list;
}

function gamesDenominator(rawData) {
  if (!rawData) return 0;
  if (Array.isArray(rawData.games)) {
    const total = sum(rawData.games.map((g) => (typeof g === 'object' ? g.count : g)));
    if (total > 0) return total;
  }
  if (Number.isFinite(Number(rawData.games))) return Number(rawData.games);
  return Number(rawData.filter_adjustment?.sample_size) || 0;
}

export function parseTraitKey(key) {
  const raw = String(key || '');
  const match = /^(.*)_(\d+)$/.exec(raw);
  if (!match) return { baseId: raw, tierIndex: 1, raw };
  return { baseId: match[1], tierIndex: Number(match[2]), raw };
}

function maxUpdated(values, fallback) {
  const nums = values.map((v) => Number(v)).filter((n) => Number.isFinite(n) && n > 0);
  return nums.length ? Math.max(...nums) : fallback;
}

function resolvePatch(raw) {
  const resolved = raw.units?.resolved_patch || raw.traits?.resolved_patch || raw.compsStats?.resolved_patch || null;
  const patchRaw = raw.patch || {};
  const patch = String(resolved?.patch || patchRaw.patch || '').trim();
  const suffix = String(resolved?.b_patch_version ?? patchRaw.b_patch_version ?? '').trim();
  const label = patch ? `${patch}${suffix}` : '当前版本';
  return {
    patch,
    suffix,
    label,
    full: patchRaw.full_padded_patch || null,
    startedAt: patchRaw.start || null,
  };
}

function windowStats(rawWindow) {
  if (!rawWindow?.results) return new Map();
  const games = gamesDenominator(rawWindow);
  const map = new Map();
  for (const row of rawWindow.results) {
    const stats = computeStats(row.places, games);
    if (stats.total > 0) map.set(row.unit, stats);
  }
  return map;
}

function normalizeUnits(raw, filter, indexes, unitItems) {
  const games = gamesDenominator(raw.units);
  const windows = {
    1: windowStats(raw.unitWindows?.[1]),
    3: windowStats(raw.unitWindows?.[3]),
    7: windowStats(raw.unitWindows?.[7]),
  };
  const units = [];
  for (const row of raw.units?.results || []) {
    const meta = indexes.championById.get(row.unit);
    if (!meta) continue;
    const stats = computeStats(row.places, games);
    if (stats.total <= 0) continue;
    const w1 = windows[1].get(row.unit) || null;
    const w3 = windows[3].get(row.unit) || null;
    const w7 = windows[7].get(row.unit) || null;
    const momentum = {
      winRateDelta: w1 && w3 ? round(w1.winRate - w3.winRate, 6) : 0,
      top4RateDelta: w1 && w3 ? round(w1.top4Rate - w3.top4Rate, 6) : 0,
      avgPlaceDelta: w1 && w3 ? round(w1.avgPlace - w3.avgPlace, 4) : 0,
    };
    units.push({
      id: row.unit,
      ...stats,
      score: compositeScore(stats),
      momentum,
      windows: {
        1: w1 ? { winRate: w1.winRate, top4Rate: w1.top4Rate, avgPlace: w1.avgPlace } : null,
        3: w3 ? { winRate: w3.winRate, top4Rate: w3.top4Rate, avgPlace: w3.avgPlace } : null,
        7: w7 ? { winRate: w7.winRate, top4Rate: w7.top4Rate, avgPlace: w7.avgPlace } : null,
      },
    });
  }
  rankAndAssignTiers(units);
  return { units, games };
}

function normalizeTraits(raw, indexes) {
  const games = gamesDenominator(raw.traits);
  // 稀有档位（如 21 人口的 K/DA、10 人口的离子火花）样本很少，胜率会极端失真。
  // 只把登场率不低于 0.1% 的档位纳入“最佳档位”候选；更小的样本仍保留在全部档位里并标注。
  const summaryThreshold = Math.max(1000, Math.round(games * 0.001));
  const tiers = [];
  for (const row of raw.traits?.results || []) {
    const parsed = parseTraitKey(row.trait);
    const base = indexes.traitById.get(parsed.baseId);
    if (!base) continue;
    const stats = computeStats(row.places, games);
    if (stats.total <= 0) continue;
    const effect = base.tiers?.[parsed.tierIndex - 1];
    const fallbackUnits = indexes.championsByTrait.get(base.id)?.length || null;
    const isUnique = /UniqueTrait/i.test(parsed.baseId) || (base.tiers?.length || 0) === 0;
    tiers.push({
      id: base.id,
      tierKey: parsed.raw,
      tierIndex: parsed.tierIndex,
      units: effect?.minUnits ?? fallbackUnits,
      isUnique,
      ...stats,
      score: compositeScore(stats),
      reliable: stats.total >= summaryThreshold,
    });
  }
  rankAndAssignTiers(tiers);

  const grouped = new Map();
  for (const tier of tiers) {
    if (!tier.reliable) continue;
    if (!grouped.has(tier.id)) grouped.set(tier.id, []);
    grouped.get(tier.id).push(tier);
  }
  const summary = [];
  for (const [baseId, candidates] of grouped) {
    const best = [...candidates].sort((a, b) => b.score - a.score || b.total - a.total)[0];
    summary.push({ ...best, allTiers: candidates.slice().sort((a, b) => a.tierIndex - b.tierIndex) });
  }
  rankAndAssignTiers(summary);
  return { traits: tiers, traitSummary: summary, games };
}

function normalizeItems(raw, indexes) {
  const games = gamesDenominator(raw.items);
  // 登场率低于 0.05% 的装备样本极少，容易靠个别对局刷出虚高胜率，不纳入榜单。
  const minTotal = Math.max(1000, Math.round(games * 0.0005));
  const items = [];
  for (const row of raw.items?.results || []) {
    const meta = indexes.itemById.get(row.itemName);
    if (!meta) continue;
    const stats = computeStats(row.places, games);
    if (stats.total < minTotal) continue;
    items.push({
      id: row.itemName,
      category: meta.category,
      ...stats,
      score: compositeScore(stats),
    });
  }
  rankAndAssignTiers(items);
  return { items, games };
}

function traitListFromString(traitsString, indexes) {
  const seen = new Map();
  for (const rawKey of String(traitsString || '').split(',').map((s) => s.trim()).filter(Boolean)) {
    const parsed = parseTraitKey(rawKey);
    const base = indexes.traitById.get(parsed.baseId);
    if (!base) continue;
    const effect = base.tiers?.[parsed.tierIndex - 1];
    const entry = {
      id: base.id,
      name: base.name,
      tierIndex: parsed.tierIndex,
      units: effect?.minUnits ?? indexes.championsByTrait.get(base.id)?.length ?? null,
      isUnique: /UniqueTrait/i.test(parsed.baseId) || (base.tiers?.length || 0) === 0,
    };
    if (!seen.has(base.id) || seen.get(base.id).tierIndex < entry.tierIndex) seen.set(base.id, entry);
  }
  return [...seen.values()].sort((a, b) => (b.units || 0) - (a.units || 0) || a.name.localeCompare(b.name, 'zh-CN'));
}

function levelingLabel(value) {
  const raw = String(value || '').trim();
  return LEVELING_LABELS[raw] || raw || '灵活运营';
}

function buildCompTitle(detail, units, traits, indexes) {
  const nameEntries = Array.isArray(detail.name) ? detail.name : [];
  const traitEntry = nameEntries.find((n) => n?.type === 'trait' && indexes.traitById.has(n.name));
  const unitEntry = nameEntries.find((n) => n?.type === 'unit' && indexes.championById.has(n.name));
  const primaryTrait = traitEntry ? indexes.traitById.get(traitEntry.name) : traits.find((t) => !t.isUnique) || traits[0] || null;
  const primaryUnitId = unitEntry?.name || units[0] || null;
  const primaryUnit = primaryUnitId ? indexes.championById.get(primaryUnitId) : null;
  const title = primaryTrait && primaryUnit ? `${primaryTrait.name} · ${primaryUnit.name}` : primaryUnit ? `${primaryUnit.name} 主 C` : `阵容 ${detail.Cluster}`;
  const featured = nameEntries
    .filter((n) => n?.name && indexes.championById.has(n.name))
    .map((n) => indexes.championById.get(n.name).name)
    .filter((name, i, arr) => arr.indexOf(name) === i);
  return { title, featured };
}

function normalizeComps(raw, indexes) {
  const details = raw.compsData?.results?.data?.cluster_details || {};
  const clusterId = raw.compsData?.results?.data?.cluster_id ?? raw.compsStats?.cluster_id ?? null;
  const statsRows = raw.compsStats?.results || [];
  const sampleSize = Number(statsRows.find((r) => r.cluster === '' || r.cluster == null)?.places?.[0]) || Number(raw.compsStats?.filter_adjustment?.sample_size) || 0;
  const statsByCluster = new Map(statsRows.filter((r) => r.cluster !== '' && r.cluster != null).map((r) => [String(r.cluster), r]));
  const threshold = Math.max(200, Math.round(sampleSize * 0.00005));
  const comps = [];

  for (const [key, detail] of Object.entries(details)) {
    const stat = statsByCluster.get(String(detail.Cluster ?? key));
    if (!stat) continue;
    const places = Array.isArray(stat.places) ? stat.places.slice(0, 8) : [];
    const total = sum(places);
    if (total < threshold) continue;
    const stats = computeStats(places, sampleSize);
    if (stats.total <= 0) continue;
    const units = String(detail.units_string || '').split(',').map((s) => s.trim()).filter((id) => indexes.championById.has(id));
    const traits = traitListFromString(detail.traits_string, indexes);
    const { title, featured } = buildCompTitle(detail, units, traits, indexes);

    const builds = (detail.builds || [])
      .slice(0, 6)
      .map((b) => {
        const unit = indexes.championById.get(b.unit);
        if (!unit) return null;
        const buildItems = (b.buildName || []).map((itemId) => indexes.itemById.get(itemId)).filter(Boolean);
        if (!buildItems.length) return null;
        return {
          unitId: unit.id,
          itemIds: buildItems.map((it) => it.id),
          count: Number(b.count) || 0,
          avgPlace: round(Number(b.avg) || 0, 3),
          placeChange: round(Number(b.place_change) || 0, 3),
          score: round(Number(b.score) || 0, 4),
        };
      })
      .filter(Boolean);

    const topItems = (detail.top_itemNames || [])
      .slice(0, 6)
      .map((it) => {
        const meta = indexes.itemById.get(it.itemNames);
        if (!meta) return null;
        return {
          id: meta.id,
          count: Number(it.count) || 0,
          avgPlace: round(Number(it.avg) || 0, 3),
          pcnt: round(Number(it.pcnt) || 0, 4),
        };
      })
      .filter(Boolean);

    const trends = (detail.trends || [])
      .map((t) => ({ t: Date.parse(t.day), avgPlace: round(Number(t.avg) || 0, 3), pickRate: round(Number(t.pick) || 0, 5) }))
      .filter((t) => Number.isFinite(t.t) && t.avgPlace > 0)
      .sort((a, b) => a.t - b.t);

    comps.push({
      id: String(detail.Cluster ?? key),
      clusterId: String(clusterId ?? ''),
      title,
      featured,
      units,
      traits,
      ...stats,
      score: compositeScore(stats),
      leveling: levelingLabel(detail.levelling),
      levelingRaw: detail.levelling || null,
      builds,
      topItems,
      trends,
      difficulty: Number.isFinite(Number(detail.difficulty)) ? round(Number(detail.difficulty), 3) : null,
      avgStars: detail.stars?.slice?.(0, 3) || [],
    });
  }

  // 保证标题唯一：极少数相同“主羁绊 + 主 C”的变体用副 C 或序号区分
  const byTitle = new Map();
  for (const c of comps) {
    if (!byTitle.has(c.title)) byTitle.set(c.title, []);
    byTitle.get(c.title).push(c);
  }
  for (const group of byTitle.values()) {
    if (group.length <= 1) continue;
    group.sort((a, b) => b.score - a.score);
    group.forEach((c, i) => {
      if (i === 0) return;
      const suffix =
        c.featured.find((name) => !c.title.endsWith(name) && !c.title.includes(`· ${name}`)) ||
        c.units
          .map((id) => indexes.championById.get(id)?.name)
          .find((name) => name && !c.title.endsWith(name) && !c.title.includes(`· ${name}`));
      c.title = `${c.title} · ${suffix || `变体 ${i + 1}`}`;
    });
  }
  // 仍有重复时追加稳定序号
  const seenTitles = new Map();
  for (const c of comps) {
    const count = (seenTitles.get(c.title) || 0) + 1;
    seenTitles.set(c.title, count);
    if (count > 1) c.title = `${c.title} ${count}`;
  }

  rankAndAssignTiers(comps);
  return { comps, sampleSize, clusterId: clusterId == null ? null : String(clusterId) };
}

function normalizeSupport(unitItems, indexes) {
  const hotItems = {};
  const itemHolders = {};
  if (!unitItems) return { hotItems, itemHolders };
  for (const [unitId, row] of Object.entries(unitItems.units || {})) {
    if (!indexes.championById.has(unitId)) continue;
    hotItems[unitId] = (row.items || [])
      .map((it) => it.itemName)
      .filter((id) => indexes.itemById.has(id))
      .slice(0, 8);
  }
  for (const [itemId, row] of Object.entries(unitItems.itemNames || {})) {
    if (!indexes.itemById.has(itemId)) continue;
    itemHolders[itemId] = (row.units || [])
      .map((u) => u.unit)
      .filter((id) => indexes.championById.has(id))
      .slice(0, 6);
  }
  return { hotItems, itemHolders };
}

/** 主归一化入口。 */
export function normalizeSnapshot(raw, catalog, filter, indexes = buildIndexes(catalog)) {
  const daysOption = getDaysOption(filter.days);
  const rankOption = getRankOption(filter.rank);
  if (!daysOption || !rankOption) throw new Error('无效的筛选组合');

  const { units, games: unitsGames } = normalizeUnits(raw, filter, indexes, raw.unitItems);
  const { traits, traitSummary, games: traitsGames } = normalizeTraits(raw, indexes);
  const { items, games: itemsGames } = normalizeItems(raw, indexes);
  const { comps, sampleSize, clusterId } = normalizeComps(raw, indexes);
  const { hotItems, itemHolders } = normalizeSupport(raw.unitItems, indexes);
  const patch = resolvePatch(raw);
  const fetchedAt = Number(raw.fetchedAt) || Date.now();
  const updatedAt = maxUpdated(
    [raw.units?.updated, raw.traits?.updated, raw.items?.updated, raw.compsStats?.updated, raw.compsData?.updated],
    fetchedAt,
  );
  const sample = sampleSize || Number(raw.units?.filter_adjustment?.sample_size) || unitsGames || 0;

  return {
    schema: 1,
    filter: {
      days: filter.days,
      rank: filter.rank,
      key: `${filter.days}-${filter.rank}`,
      daysLabel: daysOption.label,
      rankLabel: rankOption.label,
      rankHint: rankOption.hint,
    },
    set: { number: catalog.setNumber, code: catalog.setCode, name: catalog.setName },
    patch,
    updatedAt,
    fetchedAt,
    source: 'metatft',
    sourceLabel: 'MetaTFT 公开聚合数据',
    stale: false,
    warnings: raw.warnings || [],
    sample,
    samples: {
      units: unitsGames,
      traits: traitsGames,
      items: itemsGames,
      comps: sampleSize,
      filterAdjusted: raw.units?.filter_adjustment || null,
      tierAdjustment: raw.compsStats?.filter_adjustment || null,
    },
    clusterId,
    units,
    traits,
    traitSummary,
    items,
    comps,
    hotItems,
    itemHolders,
    tiers: {
      champion: 'S 前 10% · A 前 30% · B 前 60% · C 前 85%',
      method: '综合分 = 45% 登顶率 + 35% 前四率 + 20% 平均名次分；评级为同组相对分位，不等于绝对胜率。',
    },
  };
}

/**
 * 归一化单英雄增强数据，供英雄详情页按需加载。
 * 注意：unit_trends 的 rank 生效、days 被上游忽略，因此这里返回最近 14 个有该英雄数据的自然日，
 * 由前端只取最近 7 天展示；平均名次由 sum_placement / count 计算。
 */
export function normalizeUnitDetail(raw, unitId, catalog, filter, indexes = buildIndexes(catalog)) {
  const itemsRaw = raw.items || {};
  const trendsRaw = raw.trends || {};
  const daysOption = getDaysOption(filter.days);
  const rankOption = getRankOption(filter.rank);
  const buildGames = sum((itemsRaw.build_games || []).map((g) => Number(g.count) || 0)) || 0;
  const minBuildCount = Math.max(50, Math.round(buildGames * 0.002));
  const builds = [];
  for (const b of itemsRaw.builds || []) {
    const itemIds = String(b.buildNames || '')
      .split('|')
      .map((s) => s.trim().replace(/-\d+$/, ''))
      .filter((id) => indexes.itemById.has(id));
    if (itemIds.length < 3) continue;
    const stats = computeStats(b.places, buildGames || b.total);
    if (stats.total < minBuildCount || stats.total <= 0) continue;
    builds.push({
      unitId,
      itemIds: itemIds.slice(0, 3),
      ...stats,
      score: compositeScore(stats),
    });
  }
  // “热门三件套”按实际出现场次排序，避免几十场的小样本组合靠极端胜率排到前面
  builds.sort((a, b) => b.total - a.total || a.avgPlace - b.avgPlace || b.top4Rate - a.top4Rate);

  const topItems = (itemsRaw.items || [])
    .map((row) => {
      const itemId = String(row.itemName || '').replace(/-\d+$/, '');
      if (!indexes.itemById.has(itemId)) return null;
      const stats = computeStats(row.places, buildGames);
      return stats.total > 0 ? { itemId, ...stats } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || b.total - a.total)
    .slice(0, 6);

  const history = [];
  for (const row of trendsRaw.data || []) {
    const u = row?.units?.[unitId];
    if (!u || !(Number(u.count) > 0)) continue;
    const t = Date.parse(row.time);
    if (!Number.isFinite(t)) continue;
    history.push({
      t,
      count: Number(u.count) || 0,
      sample: Number(row.count) || 0,
      avgPlace: round((Number(u.sum_placement) || 0) / Number(u.count), 4),
      pickRate: Number(row.count) > 0 ? round(Number(u.count) / Number(row.count), 5) : 0,
    });
  }
  history.sort((a, b) => a.t - b.t);

  return {
    unitId,
    filter: {
      days: Number(filter.days),
      rank: filter.rank,
      key: `${filter.days}-${filter.rank}`,
      daysLabel: daysOption?.label || '',
      rankLabel: rankOption?.label || '',
    },
    updatedAt: maxUpdated([itemsRaw.updated, trendsRaw.updated], Number(raw.fetchedAt) || Date.now()),
    fetchedAt: Number(raw.fetchedAt) || Date.now(),
    stale: false,
    buildGames,
    minBuildCount,
    builds: builds.slice(0, 6),
    topItems,
    history: history.slice(-14),
    note: '三件套组合来自单英雄详情管线（受段位/时间筛选影响）；走势为 unit_trends 每日数据（仅段位筛选生效），平均名次越低越好。',
  };
}
