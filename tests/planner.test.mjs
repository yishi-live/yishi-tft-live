import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BOARD_CELLS,
  MAX_UNITS,
  encodeBoard,
  decodeBoard,
  sanitizeBoard,
  autoCells,
  boardFromComp,
  addUnitToBoard,
  moveUnit,
  computeTraits,
  traitSuggestions,
  emblemTraitId,
  matchComps,
  boardSummary,
  tierName,
  loadPlannerStore,
  savePlannerDraft,
  savedPlannerBoards,
  saveBoardToStore,
  deleteBoardFromStore,
  __resetMemoryPlannerStore,
  fnv1a,
} from '../public/js/planner-core.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'catalog.json'), 'utf8'));
const snapshot = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'snapshots', '1-all.json'), 'utf8'));
const catalogs = {
  championById: new Map(catalog.champions.map((x) => [x.id, x])),
  itemById: new Map(catalog.items.map((x) => [x.id, x])),
  traitById: new Map(catalog.traits.map((x) => [x.id, x])),
};

const champions = [
  { id: 'a', name: '甲', cost: 1, roleLabel: '坦克', stats: { range: 1 }, traitIds: ['t1', 't2'], asset: '' },
  { id: 'b', name: '乙', cost: 2, roleLabel: '射手', stats: { range: 4 }, traitIds: ['t1'], asset: '' },
  { id: 'c', name: '丙', cost: 3, roleLabel: '法师', stats: { range: 4 }, traitIds: ['t2'], asset: '' },
  { id: 'd', name: '丁', cost: 4, roleLabel: '战士', stats: { range: 1 }, traitIds: ['t1'], asset: '' },
  { id: 'e', name: '戊', cost: 5, roleLabel: '刺客', stats: { range: 1 }, traitIds: ['t3'], asset: '' },
];
const traits = [
  { id: 't1', name: '测试羁绊一', desc: '', tiers: [{ minUnits: 2, style: 1 }, { minUnits: 4, style: 3 }], icon: '' },
  { id: 't2', name: '测试羁绊二', desc: '', tiers: [{ minUnits: 2, style: 1 }, { minUnits: 3, style: 5 }], icon: '' },
  { id: 't3', name: '测试独特', desc: '', tiers: [{ minUnits: 1, style: 4 }], icon: '' },
];
const items = [
  { id: 'emb1', name: '测试羁绊一纹章', category: 'emblem', tags: ['Item.Emblemed'], composition: [], icon: '' },
  { id: 'x1', name: '测试装备一', category: 'completed', tags: [], composition: [], icon: '' },
  { id: 'x2', name: '测试装备二', category: 'completed', tags: [], composition: [], icon: '' },
];
const fake = {
  championById: new Map(champions.map((x) => [x.id, x])),
  itemById: new Map(items.map((x) => [x.id, x])),
  traitById: new Map(traits.map((x) => [x.id, x])),
};

test('站位码：中文名称与装备可往返，篡改/截断/未知英雄会被拒绝', () => {
  const board = {
    name: '测试阵容 · 德莱文',
    units: [
      { id: 'a', cell: 3, star: 3, items: ['x1', 'emb1'] },
      { id: 'b', cell: 24, star: 2, items: ['x2'] },
    ],
  };
  const code = encodeBoard(board);
  assert.match(code, /^YS1-[0-9a-f]{8}-[A-Za-z0-9_-]+$/);
  const back = decodeBoard(code, fake);
  assert.equal(back.name, board.name);
  assert.deepEqual(back.units, [
    { id: 'a', cell: 3, star: 3, items: ['x1', 'emb1'] },
    { id: 'b', cell: 24, star: 2, items: ['x2'] },
  ]);
  assert.throws(() => decodeBoard(`${code.slice(0, -2)}AA`, fake), /校验失败|格式不正确/);
  assert.throws(() => decodeBoard('YS1-bad', fake), /格式不正确/);
  assert.throws(() => decodeBoard('YS1-00000000-AAAA', fake), /校验失败/);
  assert.throws(() => decodeBoard(`YS1-${'0'.repeat(8)}-${'A'.repeat(6001)}`, fake), /过长/);
  // 所有英雄都不在当前赛季：拒绝
  const encodedUnknown = encodeBoard({ name: '旧赛季', units: [{ id: 'old-unit', cell: 0, star: 2, items: [] }] });
  assert.throws(() => decodeBoard(encodedUnknown, fake), /没有当前赛季可用/);
  // 不传 catalog 也可以往返
  assert.equal(decodeBoard(code).name, board.name);
});

test('站位码校验位稳定且可区分空格/非法输入', () => {
  assert.equal(fnv1a('hello'), '4f9f2cab');
  assert.notEqual(fnv1a('hello'), fnv1a('hellO'));
  assert.equal(encodeBoard({ name: 'x', units: 'bad' }).startsWith('YS1-'), true);
});

test('sanitizeBoard：最多 10 人口、唯一英雄、唯一格子、装备最多 3 件且过滤无效项', () => {
  const many = Array.from({ length: 12 }, (_, i) => ({ id: `c${i}`, name: `丙${i}`, cost: 1, stats: { range: 3 }, traitIds: [], asset: '' }));
  const manyMaps = { championById: new Map(many.map((x) => [x.id, x])), itemById: fake.itemById, traitById: fake.traitById };
  const input = {
    name: '  名  '.repeat(20),
    units: [
      ...many.map((c, i) => ({ id: c.id, cell: i, star: 9, items: ['x1', 'x1', 'x2', 'emb1', 'bogus'] })),
      { id: 'a', cell: 0, star: 1, items: [] },
    ],
  };
  const clean = sanitizeBoard(input, manyMaps);
  assert.equal(clean.units.length, MAX_UNITS);
  assert.ok(clean.name.length <= 30);
  assert.equal(new Set(clean.units.map((u) => u.id)).size, clean.units.length);
  assert.equal(new Set(clean.units.map((u) => u.cell)).size, clean.units.length);
  for (const u of clean.units) {
    assert.equal(u.star, 3);
    assert.ok(u.items.length <= 3);
    assert.equal(new Set(u.items).size, u.items.length);
    assert.ok(!u.items.includes('bogus'));
    assert.ok(u.cell >= 0 && u.cell < BOARD_CELLS);
  }
  // 重复格子自动重排到空位
  const moved = sanitizeBoard({ name: '重复格', units: [{ id: 'a', cell: 5, star: 2, items: [] }, { id: 'b', cell: 5, star: 2, items: [] }] }, fake);
  assert.equal(new Set(moved.units.map((u) => u.cell)).size, 2);
  // 未知英雄全部丢弃
  assert.equal(sanitizeBoard({ units: [{ id: 'nope', cell: 0, star: 2, items: [] }] }, fake).units.length, 0);
});

test('addUnitToBoard / moveUnit：重复、满员、移动与交换', () => {
  let board = { name: '空板', units: [] };
  let res = addUnitToBoard(board, 'a', fake);
  assert.equal(res.added, true);
  board = res.board;
  assert.equal(addUnitToBoard(board, 'a', fake).reason, 'duplicate');
  res = addUnitToBoard(board, 'b', fake);
  board = res.board;
  const bCell = board.units.find((u) => u.id === 'b').cell;
  const aCell = board.units.find((u) => u.id === 'a').cell;
  const swapped = moveUnit(board, 'b', aCell);
  assert.equal(swapped.units.find((u) => u.id === 'b').cell, aCell);
  assert.equal(swapped.units.find((u) => u.id === 'a').cell, bCell);
  const empty = moveUnit(swapped, 'b', 27);
  assert.equal(empty.units.find((u) => u.id === 'b').cell, 27);
  assert.equal(empty.units.length, 2);
  for (const id of ['c', 'd', 'e']) board = addUnitToBoard(board, id, fake).board;
  assert.equal(board.units.length, 5);
});

test('autoCells：近战优先前排、远程优先后排、互不重叠', () => {
  const cells = autoCells(['a', 'b', 'c', 'd', 'e'], fake.championById);
  assert.equal(new Set(cells.values()).size, 5);
  assert.ok(cells.get('a') < 14, '近战前排');
  assert.ok(cells.get('d') < 14, '近战前排');
  assert.ok(cells.get('b') >= 14, '远程后排');
  assert.ok(cells.get('c') >= 14, '远程后排');
});

test('computeTraits：英雄 + 纹章计数、激活档位、下一档缺口与独特羁绊', () => {
  const board = {
    units: [
      { id: 'a', cell: 3, star: 2, items: ['emb1'] },
      { id: 'b', cell: 24, star: 2, items: ['x1'] },
    ],
  };
  const results = computeTraits(board, fake);
  const t1 = results.find((t) => t.id === 't1');
  assert.equal(t1.count, 3, 'a + b + 纹章');
  assert.equal(t1.activeStyle, 1);
  assert.equal(t1.activeMin, 2);
  assert.equal(t1.nextMin, 4);
  assert.equal(t1.missing, 1);
  assert.equal(t1.emblems.length, 1);
  const t2 = results.find((t) => t.id === 't2');
  assert.equal(t2.count, 1);
  assert.equal(t2.activeStyle, 0);
  assert.equal(t2.nextMin, 2);
  const uniq = computeTraits({ units: [{ id: 'e', cell: 0, star: 2, items: [] }] }, fake).find((t) => t.id === 't3');
  assert.equal(uniq.isUnique, true);
  assert.equal(uniq.activeStyle, 4);
  // 纹章识别
  assert.equal(emblemTraitId(items[0], fake.traitById), 't1');
  assert.equal(emblemTraitId(items[1], fake.traitById), null);
  assert.equal(emblemTraitId(null, fake.traitById), null);
  // 未知英雄/装备不报错
  assert.deepEqual(computeTraits({ units: [{ id: 'nope', cell: 0, star: 2, items: ['nope'] }] }, fake), []);
});

test('traitSuggestions：只建议离下一档 1–3 人且不在场上的候选', () => {
  const board = { units: [{ id: 'a', cell: 3, star: 2, items: ['emb1'] }, { id: 'b', cell: 24, star: 2, items: [] }] };
  const tr = computeTraits(board, fake);
  const sug = traitSuggestions(tr, board, fake);
  const t1 = sug.find((s) => s.trait.id === 't1');
  assert.ok(t1);
  assert.equal(t1.missing, 1);
  assert.deepEqual(t1.candidates.map((c) => c.id), ['d']);
  const t2 = sug.find((s) => s.trait.id === 't2');
  assert.equal(t2.missing, 1);
  assert.deepEqual(t2.candidates.map((c) => c.id), ['c']);
  assert.ok(!sug.some((s) => s.candidates.some((c) => board.units.some((u) => u.id === c.id))));
});

test('matchComps：按覆盖/保留/共同羁绊排序，空板返回空', () => {
  const comps = [
    { id: 'A', title: '甲阵容', units: ['a', 'b', 'c'], traits: [{ id: 't1' }, { id: 't2' }], tier: 'S', top4Rate: 0.6 },
    { id: 'B', title: '乙阵容', units: ['a', 'd', 'e'], traits: [{ id: 't3' }], tier: 'A', top4Rate: 0.55 },
    { id: 'C', title: '无关阵容', units: ['c', 'd', 'e'], traits: [{ id: 't2' }], tier: 'B', top4Rate: 0.5 },
  ];
  const board = { units: [{ id: 'a', cell: 3, star: 2, items: [] }, { id: 'b', cell: 24, star: 2, items: [] }] };
  const matches = matchComps(board, { comps }, fake);
  assert.deepEqual(matches.map((m) => m.comp.id), ['A', 'B']);
  assert.equal(matches[0].overlap, 2);
  assert.deepEqual(matches[0].missing, ['c']);
  assert.ok(matches[0].score > matches[1].score);
  assert.ok(matches[0].score <= 1);
  assert.deepEqual(matchComps({ units: [] }, { comps }, fake), []);
});

test('real catalog：真实阵容快照可生成棋盘、纹章可映射、匹配有结果', () => {
  assert.equal(catalogs.championById.size >= 90, true);
  assert.equal(emblemTraitId(catalogs.itemById.get('DA_IllBeats19_Emblem'), catalogs.traitById), 'DA_Illbeats19');
  const comp = snapshot.comps[0];
  const board = boardFromComp(comp, catalogs);
  assert.equal(board.name, comp.title);
  assert.equal(board.units.length, Math.min(10, comp.units.length));
  assert.equal(new Set(board.units.map((u) => u.cell)).size, board.units.length);
  for (const unitId of comp.avgStars || []) {
    const u = board.units.find((x) => x.id === unitId);
    if (u) assert.equal(u.star, 3);
  }
  const built = comp.builds?.[0];
  if (built) assert.deepEqual(board.units.find((u) => u.id === built.unitId)?.items, built.itemIds.slice(0, 3));
  const traits = computeTraits(board, catalogs);
  assert.ok(traits.some((t) => t.activeStyle > 0));
  assert.ok(traitSuggestions(traits, board, catalogs).length > 0);
  assert.equal(matchComps(board, snapshot, catalogs, 3)[0].comp.id, comp.id);
  const summary = boardSummary(board, catalogs);
  assert.match(summary, /弈势 · 阵容工坊/);
  assert.match(summary, /站位码：YS1-/);
  assert.match(summary, /英雄：/);
  assert.match(summary, /羁绊：/);
  const decoded = decodeBoard(encodeBoard(board), catalogs);
  assert.equal(decoded.units.length, board.units.length);
});

test('羁绊档位：style 6=棱彩、style 4=独特，真实目录与摘要/UI 文案一致', () => {
  assert.equal(tierName(1), '铜');
  assert.equal(tierName(3), '银');
  assert.equal(tierName(5), '金');
  assert.equal(tierName(6), '棱彩');
  assert.equal(tierName(4), '独特');
  assert.equal(tierName(99), '');
  const style6Trait = [...catalogs.traitById.values()].find((t) => (t.tiers || []).some((x) => Number(x.style) === 6));
  assert.ok(style6Trait, '真实目录应存在 style=6 的棱彩羁绊');
  const prismaticTiers = style6Trait.tiers.filter((x) => Number(x.style) === 6);
  const need = Math.max(...prismaticTiers.map((x) => Number(x.minUnits)));
  const ids = catalog.champions.filter((c) => (c.traitIds || []).includes(style6Trait.id)).slice(0, need).map((c) => c.id);
  assert.ok(ids.length >= need, `${style6Trait.name} 需要 ${need} 人，目录只有 ${ids.length} 位英雄`);
  const board = { name: '棱彩测试', units: ids.map((id, i) => ({ id, cell: i, star: 2, items: [] })) };
  const active = computeTraits(board, catalogs).find((t) => t.id === style6Trait.id);
  assert.equal(active.activeStyle, 6);
  assert.equal(active.isUnique, false);
  assert.equal(tierName(active.activeStyle), '棱彩');
  assert.match(boardSummary(board, catalogs), /棱彩/);
  const uniqueTrait = [...catalogs.traitById.values()].find((t) => /_UniqueTrait$/i.test(t.id));
  assert.ok(uniqueTrait, '真实目录应存在独特羁绊');
  const unit = catalog.champions.find((c) => (c.traitIds || []).includes(uniqueTrait.id));
  assert.ok(unit);
  const uniqueState = computeTraits({ name: '独特测试', units: [{ id: unit.id, cell: 0, star: 2, items: [] }] }, catalogs).find((t) => t.id === uniqueTrait.id);
  assert.equal(uniqueState.activeStyle, 4);
  assert.equal(uniqueState.isUnique, true);
  assert.equal(tierName(uniqueState.activeStyle), '独特');
});

test('本机保存：草稿、保存/更新/删除、最多 20 套', () => {
  __resetMemoryPlannerStore();
  let store = loadPlannerStore();
  assert.deepEqual(store.boards, []);
  const board = { name: '本机测试', units: [{ id: 'a', cell: 3, star: 2, items: ['x1'] }] };
  savePlannerDraft(board);
  store = loadPlannerStore();
  assert.equal(store.draft.name, '本机测试');
  savePlannerDraft(board, 'planner:comp:432006');
  assert.equal(loadPlannerStore().sourceKey, 'planner:comp:432006');
  savePlannerDraft({ ...board, name: '保留来源标记' });
  assert.equal(loadPlannerStore().sourceKey, 'planner:comp:432006', '普通编辑保存草稿不应清除来源标记');
  assert.equal(savedPlannerBoards().length, 0);
  const saved = saveBoardToStore(board);
  assert.ok(saved.id);
  assert.equal(savedPlannerBoards().length, 1);
  const updated = saveBoardToStore({ ...saved, name: '更新后的名字' });
  assert.equal(updated.id, saved.id);
  assert.equal(savedPlannerBoards().length, 1);
  assert.equal(savedPlannerBoards()[0].name, '更新后的名字');
  for (let i = 0; i < 25; i += 1) saveBoardToStore({ name: `批量 ${i}`, units: [{ id: 'a', cell: 3, star: 2, items: [] }] });
  assert.equal(savedPlannerBoards().length, 20);
  const target = savedPlannerBoards()[0];
  deleteBoardFromStore(target.id);
  assert.equal(savedPlannerBoards().length, 19);
  __resetMemoryPlannerStore();
});
