import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  computeStats,
  compositeScore,
  rankAndAssignTiers,
  parseTraitKey,
  normalizeSnapshot,
  normalizeUnitDetail,
  buildIndexes,
} from '../server/normalize.mjs';
import { DAYS_OPTIONS, RANK_OPTIONS, parseFilter, filterKey, getRankOption } from '../server/config.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/* ----------------------------- 测试夹具 ----------------------------- */
const catalog = {
  setNumber: '19',
  setCode: 'TFTSet19',
  setName: '测试赛季',
  champions: [
    { id: 'DA_A19', name: '甲', cost: 3, role: 'APCarry', roleLabel: '法系主C', traits: ['法师', '护卫'], traitIds: ['DA_Arc19', 'DA_Guard19'], ability: { name: '测试技能', desc: '' }, stats: {} },
    { id: 'DA_B19', name: '乙', cost: 4, role: 'ADCarry', roleLabel: '物理主C', traits: ['法师'], traitIds: ['DA_Arc19'], ability: { name: '测试技能', desc: '' }, stats: {} },
  ],
  traits: [
    { id: 'DA_Arc19', name: '法师', desc: '测试', tiers: [{ minUnits: 2 }, { minUnits: 4 }], icon: '/assets/traits/da_arc19.webp' },
    { id: 'DA_Guard19', name: '护卫', desc: '测试', tiers: [{ minUnits: 2 }, { minUnits: 4 }], icon: '/assets/traits/da_guard19.webp' },
    { id: 'DA_Uniq19_UniqueTrait', name: '独特', desc: '测试', tiers: [{ minUnits: 1 }], icon: '/assets/traits/da_uniq19.webp' },
  ],
  items: [
    { id: 'DA_Sword', name: '测试之剑', category: 'completed', icon: '/assets/items/da_sword.webp' },
    { id: 'DA_Shield', name: '测试之盾', category: 'completed', icon: '/assets/items/da_shield.webp' },
    { id: 'DA_Rod', name: '测试法杖', category: 'completed', icon: '/assets/items/da_rod.webp' },
    { id: 'DA_Blank', name: '测试布甲', category: 'completed', icon: '/assets/items/da_blank.webp' },
  ],
};

const unitsRaw = {
  tft_set: 'TFTSet19',
  updated: 5000,
  games: [{ count: 1000 }],
  filter_adjustment: { sample_size: 1000 },
  resolved_patch: { patch: '19.2', b_patch_version: 'b' },
  results: [
    { unit: 'DA_A19', places: [100, 100, 100, 100, 100, 100, 100, 100] },
    { unit: 'DA_B19', places: [200, 150, 100, 50, 50, 50, 50, 50] },
    { unit: 'NOT_IN_CATALOG', places: [999, 999, 999, 999, 999, 999, 999, 999] },
  ],
};
const unit1dRaw = {
  updated: 4900,
  games: [{ count: 200 }],
  results: [
    { unit: 'DA_A19', places: [20, 15, 10, 5, 5, 5, 5, 5] },
    { unit: 'DA_B19', places: [10, 10, 10, 10, 10, 10, 10, 10] },
  ],
};
const unit3dRaw = {
  updated: 4950,
  games: [{ count: 700 }],
  results: [
    { unit: 'DA_A19', places: [56, 72, 72, 72, 72, 72, 72, 72] },
    { unit: 'DA_B19', places: [140, 105, 70, 35, 35, 35, 35, 35] },
  ],
};
const unit7dRaw = {
  updated: 4980,
  games: [{ count: 2500 }],
  results: [
    { unit: 'DA_A19', places: [250, 250, 250, 250, 250, 250, 250, 250] },
    { unit: 'DA_B19', places: [500, 375, 250, 125, 125, 125, 125, 125] },
  ],
};
const traitsRaw = {
  updated: 5010,
  games: [{ count: 1000 }],
  results: [
    { trait: 'DA_Arc19_1', places: [600, 400, 300, 200, 100, 50, 50, 50] }, // 1750 场，可靠
    { trait: 'DA_Arc19_2', places: [240, 60, 30, 20, 20, 10, 10, 10] }, // 400 场，高胜率但不可靠，不能成为最佳档位
    { trait: 'DA_Guard19_1', places: [300, 300, 300, 300, 100, 100, 50, 50] },
    { trait: 'DA_Uniq19_UniqueTrait_1', places: [400, 300, 200, 100, 50, 50, 50, 50] },
    { trait: 'DA_Removed19_1', places: [999, 999, 999, 999, 999, 999, 999, 999] },
  ],
};
const itemsRaw = {
  updated: 5020,
  games: [{ count: 1000 }],
  results: [
    { itemName: 'DA_Sword', places: [600, 400, 200, 100, 50, 50, 50, 50] },
    { itemName: 'DA_Shield', places: [300, 300, 300, 300, 100, 100, 50, 50] },
    { itemName: 'DA_Rod', places: [20, 20, 20, 10, 10, 10, 5, 5] }, // 仅 100 场 < 1000 门槛，应被过滤
    { itemName: 'NOT_IN_CATALOG', places: [1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000] },
  ],
};
const compsDataRaw = {
  updated: 5030,
  results: {
    data: {
      cluster_id: 777,
      cluster_details: {
        C1: {
          Cluster: 'C1',
          units_string: 'DA_A19, DA_B19',
          traits_string: 'DA_Arc19_2, DA_Guard19_1',
          name: [
            { type: 'trait', name: 'DA_Arc19' },
            { type: 'unit', name: 'DA_A19' },
            { type: 'unit', name: 'DA_B19' },
          ],
          builds: [{ unit: 'DA_A19', buildName: ['DA_Sword', 'DA_Shield', 'DA_Rod'], count: 120, avg: 3.9, place_change: -0.2, score: 0.45 }],
          top_itemNames: [{ itemNames: 'DA_Sword', count: 100, avg: 4.0, pcnt: 0.6 }],
          trends: [
            { day: '2026-12-30T00:00:00.000Z', count: 100, avg: 4.2, pick: 0.01 },
            { day: '2026-12-31T00:00:00.000Z', count: 110, avg: 4.0, pick: 0.012 },
          ],
          levelling: 'lvl 6',
          difficulty: -0.12,
        },
        C2: {
          Cluster: 'C2',
          units_string: 'DA_A19',
          traits_string: 'DA_Arc19_1',
          name: [
            { type: 'trait', name: 'DA_Arc19' },
            { type: 'unit', name: 'DA_A19' },
          ],
          builds: [],
          top_itemNames: [],
          trends: [],
          levelling: 'Fast 8',
        },
        C3: {
          Cluster: 'C3',
          units_string: 'DA_B19',
          traits_string: 'DA_Arc19_1',
          name: [],
          builds: [],
          top_itemNames: [],
          trends: [],
          levelling: 'Standard',
        },
      },
    },
  },
};
const compsStatsRaw = {
  updated: 5040,
  cluster_id: 777,
  results: [
    { cluster: '', places: [10000] },
    { cluster: 'C1', places: [1200, 900, 700, 500, 300, 200, 100, 50, 3950], count: 3950 },
    { cluster: 'C2', places: [500, 500, 500, 500, 500, 500, 500, 500, 4000], count: 4000 },
    { cluster: 'C3', places: [5, 5, 5, 5, 5, 5, 5, 5, 40], count: 40 }, // 低于样本门槛，应被过滤
  ],
};
const unitItemsRaw = {
  units: {
    DA_A19: { items: [{ itemName: 'DA_Sword' }, { itemName: 'DA_Shield' }, { itemName: 'NOT_IN_CATALOG' }] },
  },
  itemNames: {
    DA_Sword: { units: [{ unit: 'DA_A19' }, { unit: 'NOT_IN_CATALOG' }] },
  },
};
const patchRaw = { patch: '19.2', b_patch_version: 'b', full_padded_patch: '0019.0002b', start: '2026-12-24T00:00:00.155Z' };

function rawBundle() {
  return {
    days: 3,
    rank: 'platinum',
    fetchedAt: 6000,
    units: unitsRaw,
    traits: traitsRaw,
    items: itemsRaw,
    compsStats: compsStatsRaw,
    compsData: compsDataRaw,
    unitWindows: { 1: unit1dRaw, 3: unit3dRaw, 7: unit7dRaw },
    patch: patchRaw,
    unitItems: unitItemsRaw,
    warnings: [],
  };
}

/* ----------------------------- 统计函数 ----------------------------- */
test('computeStats：登顶率 = 第 1 名占比，前四率 = 前 4 名占比，平均名次按人数加权', () => {
  const s = computeStats([5, 3, 1, 1, 0, 0, 0, 0], 100);
  assert.equal(s.total, 10);
  assert.equal(s.winRate, 0.5);
  assert.equal(s.top4Rate, 1);
  assert.equal(s.avgPlace, 1.8);
  assert.equal(s.pickRate, 0.1);
  assert.deepEqual(computeStats([0, 0, 0, 0, 0, 0, 0, 0], 100), { total: 0, winRate: 0, top4Rate: 0, avgPlace: 8, pickRate: 0 });
  const b = computeStats([200, 150, 100, 50, 50, 50, 50, 50], 700);
  assert.equal(b.total, 700);
  assert.equal(b.winRate, 0.285714);
  assert.equal(b.top4Rate, 0.714286);
  assert.equal(b.pickRate, 1);
});

test('compositeScore：在 0–1 之间且更优数据得到更高综合分', () => {
  const good = compositeScore({ winRate: 0.25, top4Rate: 0.65, avgPlace: 3.6 });
  const bad = compositeScore({ winRate: 0.08, top4Rate: 0.42, avgPlace: 4.8 });
  assert.ok(good > bad);
  assert.ok(good <= 1 && good >= 0);
  assert.ok(compositeScore({ winRate: 1, top4Rate: 1, avgPlace: 1 }) <= 1);
  assert.ok(compositeScore({ winRate: 0, top4Rate: 0, avgPlace: 8 }) >= 0);
});

test('rankAndAssignTiers：按分位给出 S / A / B / C / D 相对评级', () => {
  const list = Array.from({ length: 100 }, (_, i) => ({ id: `x${i}`, score: 1 - i / 200, winRate: 1 - i / 100 }));
  rankAndAssignTiers(list);
  const count = (tier) => list.filter((x) => x.tier === tier).length;
  assert.equal(count('S'), 10);
  assert.equal(count('A'), 20);
  assert.equal(count('B'), 30);
  assert.equal(count('C'), 25);
  assert.equal(count('D'), 15);
  assert.equal(list[0].rank, 1);
  assert.equal(list[99].rank, 100);
  const shuffled = [{ id: 'a', score: 0.2 }, { id: 'b', score: 0.9 }, { id: 'c', score: 0.5 }];
  rankAndAssignTiers(shuffled);
  assert.deepEqual(shuffled.map((x) => x.id), ['b', 'c', 'a']);
  assert.deepEqual(shuffled.map((x) => x.tier), ['S', 'B', 'D']);
});

test('parseTraitKey：解析羁绊档位，缺失后缀按第 1 档处理', () => {
  assert.deepEqual(parseTraitKey('DA_Arcanist19_3'), { baseId: 'DA_Arcanist19', tierIndex: 3, raw: 'DA_Arcanist19_3' });
  assert.deepEqual(parseTraitKey('DA_Rakan19_UniqueTrait_1'), { baseId: 'DA_Rakan19_UniqueTrait', tierIndex: 1, raw: 'DA_Rakan19_UniqueTrait_1' });
  assert.deepEqual(parseTraitKey('DA_NoTier'), { baseId: 'DA_NoTier', tierIndex: 1, raw: 'DA_NoTier' });
});

/* ----------------------------- 筛选配置 ----------------------------- */
test('筛选配置：4 个段位预设 × 3 个时间窗口，默认铂金+ / 近 3 天', () => {
  assert.equal(DAYS_OPTIONS.length, 3);
  assert.equal(RANK_OPTIONS.length, 4);
  assert.deepEqual(DAYS_OPTIONS.map((d) => d.id), [1, 3, 7]);
  assert.equal(getRankOption('master').tiers.join(','), 'MASTER,GRANDMASTER,CHALLENGER');
  assert.equal(parseFilter(new URLSearchParams('')).key, filterKey(3, 'platinum'));
  assert.deepEqual(parseFilter(new URLSearchParams('days=7&rank=master')), { days: 7, rank: 'master', key: '7-master' });
  assert.equal(parseFilter(new URLSearchParams('days=2&rank=platinum')), null);
  assert.equal(parseFilter(new URLSearchParams('days=3&rank=king')), null);
});

/* ----------------------------- 快照归一化 ----------------------------- */
test('normalizeSnapshot：英雄统计、动量、评级与排序正确', () => {
  const s = normalizeSnapshot(rawBundle(), catalog, { days: 3, rank: 'platinum' }, buildIndexes(catalog));
  assert.equal(s.filter.key, '3-platinum');
  assert.equal(s.patch.label, '19.2b');
  assert.equal(s.updatedAt, 5040);
  assert.equal(s.sample, 10000);
  assert.equal(s.units.length, 2);
  const a = s.units.find((u) => u.id === 'DA_A19');
  const b = s.units.find((u) => u.id === 'DA_B19');
  assert.equal(a.total, 800);
  assert.equal(a.winRate, 0.125);
  assert.equal(a.top4Rate, 0.5);
  assert.equal(a.avgPlace, 4.5);
  assert.equal(a.pickRate, 0.8);
  assert.ok(a.momentum.winRateDelta > 0); // 近 1 日 22.2% 高于近 3 日 10%
  assert.equal(a.windows[1].winRate, 0.285714);
  assert.equal(a.windows[3].winRate, 0.1);
  assert.equal(a.windows[7].winRate, 0.125);
  assert.equal(b.total, 700);
  assert.equal(b.winRate, 0.285714);
  assert.equal(b.top4Rate, 0.714286);
  assert.ok(b.score > a.score);
  assert.equal(s.units[0].id, 'DA_B19');
  assert.equal(s.units[0].tier, 'S');
  assert.equal(s.units[1].tier, 'D');
  assert.equal(s.units[0].rank, 1);
});

test('normalizeSnapshot：羁绊最佳档位过滤低样本，装备过滤极低登场率', () => {
  const s = normalizeSnapshot(rawBundle(), catalog, { days: 3, rank: 'platinum' }, buildIndexes(catalog));
  const arc = s.traitSummary.find((t) => t.id === 'DA_Arc19');
  assert.ok(arc);
  assert.equal(arc.tierIndex, 1); // 不该选 400 场但胜率 60% 的 4 人档
  assert.equal(arc.units, 2);
  assert.equal(arc.reliable, true);
  assert.equal(arc.allTiers.length, 1);
  assert.ok(s.traitSummary.some((t) => t.id === 'DA_Uniq19_UniqueTrait' && t.isUnique));
  assert.equal(s.traits.filter((t) => t.id === 'DA_Arc19').length, 2);
  const unreliable = s.traits.find((t) => t.id === 'DA_Arc19' && t.tierIndex === 2);
  assert.equal(unreliable.reliable, false);
  // 4 个装备原始条目：Rod 只有 100 场被过滤、未知装备被过滤，只剩 2 个
  assert.deepEqual(s.items.map((i) => i.id).sort(), ['DA_Shield', 'DA_Sword']);
  assert.ok(!s.items.some((i) => i.id === 'DA_Rod'));
  assert.ok(!s.items.some((i) => i.id === 'NOT_IN_CATALOG'));
});

test('normalizeSnapshot：阵容统计使用 comps_stats，过滤小样本，标题唯一且字段完整', () => {
  const s = normalizeSnapshot(rawBundle(), catalog, { days: 3, rank: 'platinum' }, buildIndexes(catalog));
  assert.equal(s.comps.length, 2);
  assert.equal(s.clusterId, '777');
  assert.equal(new Set(s.comps.map((c) => c.title)).size, 2);
  const c1 = s.comps.find((c) => c.id === 'C1');
  assert.ok(c1);
  assert.equal(c1.title, '法师 · 甲');
  assert.deepEqual(c1.units, ['DA_A19', 'DA_B19']);
  assert.equal(c1.total, 3950);
  assert.equal(c1.pickRate, 0.395);
  assert.equal(c1.winRate, 0.303797);
  assert.equal(c1.top4Rate, 0.835443);
  assert.equal(c1.leveling, '6 级追三');
  assert.deepEqual(c1.traits.map((t) => t.name), ['法师', '护卫']);
  assert.deepEqual(c1.builds[0].itemIds, ['DA_Sword', 'DA_Shield', 'DA_Rod']);
  assert.equal(c1.trends.length, 2);
  assert.equal(c1.builds[0].placeChange, -0.2);
  // C2 与 C1 同名 → 自动加变体序号，而不是重复标题
  const c2 = s.comps.find((c) => c.id === 'C2');
  assert.ok(c2);
  assert.notEqual(c2.title, c1.title);
  assert.equal(c2.leveling, '快速上 8');
  assert.ok(!s.comps.some((c) => c.id === 'C3'));
  assert.deepEqual(s.hotItems, { DA_A19: ['DA_Sword', 'DA_Shield'] });
  assert.deepEqual(s.itemHolders, { DA_Sword: ['DA_A19'] });
  assert.equal(s.sample, 10000);
});

test('normalizeSnapshot：拒绝非法筛选组合', () => {
  assert.throws(() => normalizeSnapshot(rawBundle(), catalog, { days: 5, rank: 'platinum' }), /无效的筛选组合/);
  assert.throws(() => normalizeSnapshot(rawBundle(), catalog, { days: 3, rank: 'bronze' }), /无效的筛选组合/);
});

/* ----------------------------- 单英雄详情归一化 ----------------------------- */
test('normalizeUnitDetail：三件套按出现场次排序、低样本过滤、走势计算正确', () => {
  const raw = {
    fetchedAt: 8000,
    items: {
      updated: 8010,
      build_games: [{ count: 100000 }],
      builds: [
        // 150 场高胜率组合低于门槛（max(50, 0.002×100000)=200），不应出现
        { places: [135, 10, 3, 2, 0, 0, 0, 0], total: 150, buildNames: 'DA_Sword|DA_Shield|DA_Rod' },
        { places: [400, 300, 200, 100, 50, 30, 15, 5], total: 1100, buildNames: 'DA_Sword|DA_Shield|DA_Blank' },
        { places: [1200, 1100, 900, 800, 700, 600, 500, 400], total: 6200, buildNames: 'DA_Sword|DA_Rod|DA_Blank' },
        { places: [10, 10, 10, 10, 10, 10, 10, 10], total: 80, buildNames: 'DA_Sword|DA_Shield' }, // 只有 2 件，应过滤
        { places: [500, 400, 300, 200, 100, 50, 25, 10], total: 1585, buildNames: 'DA_Shield|DA_Rod|UNKNOWN' }, // 仅 2 件有效，应过滤
      ],
      items: [
        { itemName: 'DA_Sword-1', places: [5000, 4000, 3000, 2000, 1000, 500, 200, 50] },
        { itemName: 'DA_Shield-2', places: [3000, 2500, 2000, 1500, 1000, 500, 200, 50] },
      ],
    },
    trends: {
      updated: 8020,
      data: [
        { time: '2026-12-30T00:00:00.000Z', count: 1000, units: { DA_A19: { count: 100, sum_placement: 250 } } },
        { time: '2026-12-28T00:00:00.000Z', count: 1000, units: { DA_A19: { count: 80, sum_placement: 220 } } },
        { time: '2026-12-29T00:00:00.000Z', count: 1000, units: { DA_B19: { count: 50, sum_placement: 200 } } },
        { time: '2026-12-31T00:00:00.000Z', count: 800, units: { DA_A19: { count: 0, sum_placement: 0 } } },
      ],
    },
  };
  const detail = normalizeUnitDetail(raw, 'DA_A19', catalog, { days: 3, rank: 'platinum' }, buildIndexes(catalog));
  assert.equal(detail.buildGames, 100000);
  assert.equal(detail.minBuildCount, 200);
  assert.equal(detail.builds.length, 2);
  // 6200 场的热门组合排在 1100 场前面，而不是让 150 场 90% 胜率的小样本排第一
  assert.deepEqual(detail.builds.map((b) => b.itemIds), [
    ['DA_Sword', 'DA_Rod', 'DA_Blank'],
    ['DA_Sword', 'DA_Shield', 'DA_Blank'],
  ]);
  assert.ok(detail.builds[0].total > detail.builds[1].total);
  assert.equal(detail.builds[0].unitId, 'DA_A19');
  assert.equal(detail.topItems.length, 2);
  assert.equal(detail.topItems[0].itemId, 'DA_Sword');
  assert.equal(detail.history.length, 2);
  assert.equal(detail.history[0].t, Date.parse('2026-12-28T00:00:00.000Z'));
  assert.equal(detail.history[0].avgPlace, 2.75);
  assert.equal(detail.history[1].avgPlace, 2.5);
  assert.equal(detail.history[0].pickRate, 0.08);
  assert.equal(detail.updatedAt, 8020);
});

/* ----------------------------- 真实数据与资产完整性 ----------------------------- */
test('真实目录与默认快照：数量、数值边界、ID 映射与唯一标题', () => {
  const realCatalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'catalog.json'), 'utf8'));
  const snapshot = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'snapshots', '3-platinum.json'), 'utf8'));
  assert.equal(realCatalog.setCode, 'TFTSet19');
  assert.equal(realCatalog.champions.length, 94);
  assert.ok(realCatalog.items.length >= 140);
  assert.equal(snapshot.units.length, 94);
  assert.equal(snapshot.filter.key, '3-platinum');
  assert.equal(snapshot.set.code, 'TFTSet19');
  assert.ok(snapshot.patch.label.startsWith('19.'));
  assert.ok(snapshot.sample > 1_000_000);
  const champIds = new Set(realCatalog.champions.map((c) => c.id));
  const itemIds = new Set(realCatalog.items.map((i) => i.id));
  for (const u of snapshot.units) {
    assert.ok(champIds.has(u.id));
    assert.ok(u.winRate >= 0 && u.winRate <= 1, `${u.id} winRate`);
    assert.ok(u.top4Rate >= u.winRate && u.top4Rate <= 1, `${u.id} top4Rate`);
    assert.ok(u.avgPlace >= 1 && u.avgPlace <= 8, `${u.id} avgPlace`);
    assert.ok(['S', 'A', 'B', 'C', 'D'].includes(u.tier));
    assert.ok(u.windows[1] && u.windows[3] && u.windows[7]);
  }
  for (let i = 1; i < snapshot.units.length; i += 1) assert.ok(snapshot.units[i - 1].score >= snapshot.units[i].score);
  assert.equal(new Set(snapshot.comps.map((c) => c.title)).size, snapshot.comps.length);
  assert.ok(snapshot.comps.length >= 40);
  for (const c of snapshot.comps) {
    assert.ok(c.units.length >= 2);
    assert.ok(c.units.every((id) => champIds.has(id)));
    assert.ok(c.winRate >= 0 && c.winRate <= 1);
    assert.ok(c.avgPlace >= 1 && c.avgPlace <= 8);
    for (const b of c.builds) {
      assert.ok(champIds.has(b.unitId));
      assert.ok(b.itemIds.length >= 1 && b.itemIds.every((id) => itemIds.has(id)));
    }
  }
  for (const it of snapshot.items) assert.ok(itemIds.has(it.id));
  assert.ok(snapshot.traitSummary.length >= 35);
  assert.ok(snapshot.items.every((i) => i.pickRate >= 0.0005));
  // 所有目录引用的本地图片必须真实存在
  for (const c of realCatalog.champions) {
    assert.ok(fs.existsSync(path.join(ROOT, 'public', c.asset)), c.asset);
    assert.ok(fs.existsSync(path.join(ROOT, 'public', c.splash)), c.splash);
  }
  for (const t of realCatalog.traits) assert.ok(fs.existsSync(path.join(ROOT, 'public', t.icon)), t.icon);
  for (const it of realCatalog.items) assert.ok(fs.existsSync(path.join(ROOT, 'public', it.icon)), it.icon);
});
