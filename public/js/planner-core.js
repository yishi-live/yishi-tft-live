/**
 * 阵容工坊 · 纯逻辑（无 DOM / 无网络）
 * - 棋盘与站位、阵容生成、羁绊/纹章计算、补羁绊建议、手牌匹配
 * - 中文站位码（YS1-校验位-base64url）与本机保存
 * 所有判断只依赖当前 catalog / snapshot，不调用任何外部 AI 或服务。
 */

export const BOARD_COLS = 7;
export const BOARD_ROWS = 4;
export const BOARD_CELLS = BOARD_COLS * BOARD_ROWS;
export const MAX_UNITS = 10;
export const MAX_ITEMS = 3;
export const PLANNER_STORAGE_KEY = 'yishi:v1:planner';
export const PLANNER_CODE_VERSION = 1;
const CODE_RE = /^YS1-([0-9a-f]{8})-([A-Za-z0-9_-]+)$/;

const FRONT_COLS = [3, 2, 4, 1, 5, 0, 6];
const FRONT_CELL_ORDER = [
  ...FRONT_COLS.map((c) => c),
  ...FRONT_COLS.map((c) => BOARD_COLS + c),
];
const BACK_CELL_ORDER = [
  ...FRONT_COLS.map((c) => 3 * BOARD_COLS + c),
  ...FRONT_COLS.map((c) => 2 * BOARD_COLS + c),
];
const CELL_ORDER = [...FRONT_CELL_ORDER, ...BACK_CELL_ORDER];

const memoryStore = { value: null };

function mapValues(map) {
  if (!map) return [];
  if (map instanceof Map) return [...map.values()];
  return Object.values(map);
}
function mapHas(map, key) {
  if (!map) return true;
  if (map instanceof Map) return map.has(key);
  return Object.prototype.hasOwnProperty.call(map, key);
}
function mapGet(map, key) {
  if (!map) return undefined;
  if (map instanceof Map) return map.get(key);
  return map[key];
}

/* ------------------------------- 编解码 ------------------------------- */

export function fnv1a(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function utf8ToBase64Url(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToUtf8(text) {
  const padded = text.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (text.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** 将阵容板编码为中文注释的 YS1 站位码：YS1-<8位校验>-<base64url> */
export function encodeBoard(board) {
  const clean = sanitizeBoard(board);
  const payload = {
    v: PLANNER_CODE_VERSION,
    n: clean.name,
    c: clean.sourceCompId || undefined,
    u: clean.units.map((u) => [u.id, u.cell, u.star, u.items]),
  };
  const b64 = utf8ToBase64Url(JSON.stringify(payload));
  return `YS1-${fnv1a(b64)}-${b64}`;
}

/**
 * 解码站位码。catalogs 可传 { championById, itemById, traitById }；传入时会丢弃当前赛季不存在的英雄/装备。
 * 任何格式、校验、版本或“没有任何可用英雄”的问题都会抛出中文 Error。
 */
export function decodeBoard(code, catalogs = null) {
  const text = String(code || '').trim();
  if (text.length > 6000) throw new Error('站位码过长，可能不是弈势站位码');
  const match = text.match(CODE_RE);
  if (!match) throw new Error('站位码格式不正确，应以 YS1- 开头并包含完整校验段');
  const [, check, b64] = match;
  if (fnv1a(b64) !== check) throw new Error('站位码校验失败，可能复制不完整或被修改');
  let data;
  try {
    data = JSON.parse(base64UrlToUtf8(b64));
  } catch {
    throw new Error('站位码内容无法解码，请确认复制完整');
  }
  if (!data || data.v !== PLANNER_CODE_VERSION || !Array.isArray(data.u)) {
    throw new Error('不支持的站位码版本或内容');
  }
  const raw = {
    name: data.n || '导入的阵容',
    sourceCompId: data.c || null,
    units: data.u.map((row) =>
      Array.isArray(row)
        ? { id: String(row[0] || ''), cell: Number(row[1]), star: Number(row[2] || 2), items: Array.isArray(row[3]) ? row[3].map(String) : [] }
        : row,
    ),
  };
  const board = sanitizeBoard(raw, catalogs);
  if (!board.units.length) throw new Error('站位码里没有当前赛季可用的英雄');
  return board;
}

/* ------------------------------- 棋盘数据 ------------------------------- */

export function emptyBoard(name = '我的阵容') {
  return { id: null, name, units: [], sourceCompId: null, updatedAt: Date.now() };
}

export function cloneBoard(board) {
  return {
    id: board?.id || null,
    name: board?.name || '我的阵容',
    sourceCompId: board?.sourceCompId || null,
    updatedAt: board?.updatedAt || Date.now(),
    units: (board?.units || []).map((u) => ({ id: u.id, cell: u.cell, star: u.star, items: [...(u.items || [])] })),
  };
}

function isFrontline(champion) {
  if (!champion) return false;
  const range = Number(champion.stats?.range);
  if (Number.isFinite(range) && range <= 1) return true;
  const role = `${champion.role || ''} ${champion.roleLabel || ''}`.toLowerCase();
  return /tank|fighter|bruiser|juggernaut|guardian|warden|sentinel|vanguard|protector|前排|坦克|战士|护卫|格斗|主宰/.test(role);
}

function freeCellForChampion(champion, used) {
  const order = isFrontline(champion) ? FRONT_CELL_ORDER.concat(BACK_CELL_ORDER) : BACK_CELL_ORDER.concat(FRONT_CELL_ORDER);
  return order.find((cell) => !used.has(cell));
}

/** 自动把英雄按近战/远程分到前排与后排，中心优先，不覆盖已占用格。 */
export function autoCells(unitIds, championById) {
  const cells = new Map();
  const used = new Set();
  for (const id of unitIds) {
    const champion = mapGet(championById, id);
    const cell = freeCellForChampion(champion, used);
    if (cell === undefined) break;
    used.add(cell);
    cells.set(id, cell);
  }
  return cells;
}

/**
 * sanitizeBoard：限制 10 人口、每英雄唯一、1–3 星、最多 3 件装备、格子在 4×7 内。
 * 非法/重复格子自动放到下一个空位；超限全部丢弃；缺省时按原顺序保留。
 */
export function sanitizeBoard(input, catalogs = null) {
  const championById = catalogs?.championById || null;
  const itemById = catalogs?.itemById || null;
  const name = String(input?.name || '我的阵容').trim().slice(0, 30) || '我的阵容';
  const units = [];
  const usedCells = new Set();
  const usedChamps = new Set();
  let overflowCell = null;
  const findNextCell = () => CELL_ORDER.find((cell) => !usedCells.has(cell));
  for (const raw of Array.isArray(input?.units) ? input.units : []) {
    const id = String(raw?.id || '');
    if (!id || usedChamps.has(id) || !mapHas(championById, id)) continue;
    if (units.length >= MAX_UNITS) break;
    let cell = Number(raw?.cell);
    if (!Number.isInteger(cell) || cell < 0 || cell >= BOARD_CELLS || usedCells.has(cell)) {
      cell = findNextCell();
      if (cell === undefined) break;
    }
    const star = Math.min(3, Math.max(1, Math.round(Number(raw?.star) || 2)));
    const items = [];
    for (const rawItem of Array.isArray(raw?.items) ? raw.items : []) {
      const iid = String(rawItem);
      if (!iid || items.includes(iid) || !mapHas(itemById, iid)) continue;
      items.push(iid);
      if (items.length >= MAX_ITEMS) break;
    }
    usedCells.add(cell);
    usedChamps.add(id);
    units.push({ id, cell, star, items });
  }
  units.sort((a, b) => a.cell - b.cell);
  return {
    id: typeof input?.id === 'string' ? input.id.slice(0, 60) : null,
    name,
    units,
    sourceCompId: typeof input?.sourceCompId === 'string' ? input.sourceCompId.slice(0, 40) : null,
    updatedAt: Number.isFinite(input?.updatedAt) ? input.updatedAt : Date.now(),
  };
}

/** 由 MetaTFT 阵容快照生成可编辑的棋盘：自动前后排、avgStars 记 3 星、builds 记核心装备。 */
export function boardFromComp(comp, catalogs) {
  const championById = catalogs?.championById || null;
  const itemById = catalogs?.itemById || null;
  const ids = (comp?.units || []).filter((id) => mapHas(championById, id)).slice(0, MAX_UNITS);
  const cells = autoCells(ids, championById);
  const builds = new Map();
  for (const build of comp?.builds || []) {
    if (!build?.unitId || builds.has(build.unitId)) continue;
    const items = (build.itemIds || []).filter((id) => mapHas(itemById, id)).slice(0, MAX_ITEMS);
    builds.set(build.unitId, items);
  }
  const threeStars = new Set(Array.isArray(comp?.avgStars) ? comp.avgStars : []);
  return sanitizeBoard(
    {
      name: comp?.title || '来自阵容雷达',
      sourceCompId: comp?.id || null,
      units: ids.map((id) => ({
        id,
        cell: cells.get(id),
        star: threeStars.has(id) ? 3 : 2,
        items: builds.get(id) || [],
      })),
    },
    catalogs,
  );
}

/** 在第一个空位加入英雄；重复英雄或满 10 人时不加入。 */
export function addUnitToBoard(board, championId, catalogs) {
  const clean = cloneBoard(board);
  if (clean.units.length >= MAX_UNITS) return { board: clean, added: false, reason: 'full' };
  if (clean.units.some((u) => u.id === championId)) return { board: clean, added: false, reason: 'duplicate' };
  const champion = mapGet(catalogs?.championById, championId);
  if (!champion) return { board: clean, added: false, reason: 'missing' };
  const used = new Set(clean.units.map((u) => u.cell));
  const cell = freeCellForChampion(champion, used);
  if (cell === undefined) return { board: clean, added: false, reason: 'full' };
  clean.units.push({ id: championId, cell, star: 2, items: [] });
  clean.updatedAt = Date.now();
  return { board: sanitizeBoard(clean, catalogs), added: true, cell };
}

/** 把某个英雄移到目标格；若目标格已有别的英雄则交换站位。 */
export function moveUnit(board, unitId, targetCell) {
  const clean = cloneBoard(board);
  if (!Number.isInteger(targetCell) || targetCell < 0 || targetCell >= BOARD_CELLS) return clean;
  const moving = clean.units.find((u) => u.id === unitId);
  if (!moving) return clean;
  const displaced = clean.units.find((u) => u.cell === targetCell);
  if (displaced && displaced.id !== unitId) displaced.cell = moving.cell;
  moving.cell = targetCell;
  clean.updatedAt = Date.now();
  return clean;
}

/* ------------------------------- 羁绊计算 ------------------------------- */

/** 识别纹章及其对应羁绊 id（先按中文名匹配，再按 id 去 _Emblem 忽略大小写匹配）。 */
export function emblemTraitId(item, traitById) {
  if (!item) return null;
  const isEmblem = item.category === 'emblem' || /Emblem/i.test(item.id || '') || (item.tags || []).some((t) => /Emblem/i.test(t));
  if (!isEmblem) return null;
  const baseName = String(item.name || '').replace(/\s*(纹章|徽章|之徽|之冕)\s*$/, '').trim();
  for (const trait of mapValues(traitById)) {
    if (trait?.id && (trait.name === baseName || trait.name === item.name)) return trait.id;
  }
  const stripped = String(item.id || '').replace(/_Emblem$/i, '').toLowerCase();
  for (const trait of mapValues(traitById)) {
    if (trait?.id && trait.id.toLowerCase() === stripped) return trait.id;
  }
  return null;
}

/**
 * 实时羁绊：英雄自身羁绊 + 其装备的纹章（每枚纹章 +1）。
 * 返回按“已激活且高阶级优先、再按人数”排序的数组。
 */
export function computeTraits(board, catalogs) {
  const championById = catalogs?.championById || null;
  const itemById = catalogs?.itemById || null;
  const traitById = catalogs?.traitById || null;
  const entries = new Map();
  const add = (traitId, unitId, viaEmblem) => {
    if (!traitId || !mapHas(traitById, traitId)) return;
    let entry = entries.get(traitId);
    if (!entry) {
      entry = { id: traitId, count: 0, units: [], emblems: [] };
      entries.set(traitId, entry);
    }
    entry.count += 1;
    if (viaEmblem) entry.emblems.push(unitId);
    else entry.units.push(unitId);
  };
  for (const unit of board?.units || []) {
    const champion = mapGet(championById, unit.id);
    if (!champion) continue;
    for (const tid of champion.traitIds || []) add(tid, unit.id, false);
    for (const iid of unit.items || []) add(emblemTraitId(mapGet(itemById, iid), traitById), unit.id, true);
  }
  const result = [...entries.values()].map((entry) => {
    const meta = mapGet(traitById, entry.id) || { id: entry.id, name: entry.id, tiers: [] };
    const tiers = [...(meta.tiers || [])].sort((a, b) => Number(a.minUnits) - Number(b.minUnits));
    let activeIdx = -1;
    for (let i = 0; i < tiers.length; i += 1) {
      if (entry.count >= Number(tiers[i].minUnits)) activeIdx = i;
    }
    const active = activeIdx >= 0 ? tiers[activeIdx] : null;
    const next = activeIdx + 1 < tiers.length ? tiers[activeIdx + 1] : null;
    const isUnique = Boolean(meta.id && /_UniqueTrait/i.test(meta.id)) || (tiers.length === 1 && Number(tiers[0].minUnits) === 1);
    return {
      id: entry.id,
      name: meta.name || entry.id,
      icon: meta.icon || '',
      count: entry.count,
      units: entry.units,
      emblems: entry.emblems,
      tiers: tiers.map((t, i) => ({ minUnits: Number(t.minUnits), style: Number(t.style) || 1, active: i === activeIdx })),
      activeStyle: active ? Number(active.style) || 1 : 0,
      activeMin: active ? Number(active.minUnits) : 0,
      nextMin: next ? Number(next.minUnits) : null,
      nextStyle: next ? Number(next.style) || 1 : null,
      missing: next ? Math.max(0, Number(next.minUnits) - entry.count) : null,
      isUnique,
    };
  });
  const rank = (t) => {
    if (!t.activeStyle) return t.count > 0 ? 1 : 0;
    if (t.isUnique) return 7;
    return { 5: 6, 3: 5, 1: 4, 4: 6 }[t.activeStyle] || 4;
  };
  return result.sort((a, b) => rank(b) - rank(a) || b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));
}

/** 距离下一档只差 1–3 人的羁绊，给出尚未上阵的候选英雄。 */
export function traitSuggestions(traits, board, catalogs, limit = 4) {
  const championById = catalogs?.championById || null;
  const traitById = catalogs?.traitById || null;
  const onBoard = new Set((board?.units || []).map((u) => u.id));
  const out = [];
  for (const trait of traits || []) {
    if (trait.isUnique || !trait.nextMin || !trait.missing || trait.missing < 1 || trait.missing > 3) continue;
    const meta = mapGet(traitById, trait.id);
    const candidates = mapValues(championById)
      .filter((c) => c && !onBoard.has(c.id) && (c.traitIds || []).includes(trait.id))
      .sort((a, b) => (Number(a.cost) || 0) - (Number(b.cost) || 0) || String(a.name).localeCompare(String(b.name), 'zh-CN'))
      .slice(0, 4);
    if (!candidates.length) continue;
    out.push({ trait, missing: trait.missing, candidates });
  }
  return out.sort((a, b) => a.missing - b.missing || (Number(a.trait.nextMin) || 0) - (Number(b.trait.nextMin) || 0)).slice(0, limit);
}

/* ------------------------------- 手牌匹配 ------------------------------- */

/**
 * 根据当前上阵英雄与当前快照中的 MetaTFT 阵容，返回前 N 个最契合的候选。
 * 权重：覆盖当前阵容的 55% + 保留手牌的 30% + 共同羁绊 15%。只做本地计算。
 */
export function matchComps(board, snapshot, catalogs, limit = 3) {
  const boardUnits = (board?.units || []).map((u) => u.id);
  const boardSet = new Set(boardUnits);
  if (!boardSet.size) return [];
  const boardTraits = new Set(
    computeTraits(board, catalogs)
      .filter((t) => t.activeStyle > 0)
      .map((t) => t.id),
  );
  const out = [];
  for (const comp of snapshot?.comps || []) {
    const compIds = (comp.units || []).filter((id) => mapHas(catalogs?.championById, id));
    if (!compIds.length) continue;
    const overlap = compIds.filter((id) => boardSet.has(id)).length;
    if (!overlap) continue;
    const coverage = overlap / compIds.length;
    const retention = overlap / boardSet.size;
    const compTraitIds = new Set((comp.traits || []).map((t) => t.id));
    const sharedTraitIds = [...compTraitIds].filter((id) => boardTraits.has(id));
    const traitCoverage = compTraitIds.size ? sharedTraitIds.length / compTraitIds.size : 0;
    const score = 0.55 * coverage + 0.3 * retention + 0.15 * traitCoverage;
    out.push({
      comp,
      score,
      overlap,
      coverage,
      retention,
      sharedTraitIds,
      missing: compIds.filter((id) => !boardSet.has(id)),
      extra: boardUnits.filter((id) => !compIds.includes(id)),
    });
  }
  return out.sort((a, b) => b.score - a.score || (b.comp.top4Rate || 0) - (a.comp.top4Rate || 0)).slice(0, limit);
}

/* ------------------------------- 文本摘要 ------------------------------- */

/** 生成可直接粘贴到微信/QQ的中文摘要（包含站位码）。 */
export function boardSummary(board, catalogs) {
  const clean = sanitizeBoard(board, catalogs);
  const lines = [`弈势 · 阵容工坊｜${clean.name}`, `人口：${clean.units.length}/${MAX_UNITS}`];
  const unitLines = clean.units
    .slice()
    .sort((a, b) => a.cell - b.cell)
    .map((u) => {
      const champion = mapGet(catalogs?.championById, u.id);
      const itemNames = (u.items || []).map((id) => mapGet(catalogs?.itemById, id)?.name || id).join('、');
      return `· ${'★'.repeat(u.star)} ${champion?.name || u.id}${itemNames ? `｜${itemNames}` : ''}`;
    });
  if (unitLines.length) lines.push('英雄：', ...unitLines);
  const active = computeTraits(clean, catalogs).filter((t) => t.activeStyle > 0);
  if (active.length) {
    lines.push(
      '羁绊：',
      ...active.map((t) => `· ${t.name} ${t.count}（${t.isUnique ? '独特' : `${t.nextMin ? `${t.activeMin}/${t.nextMin} · ` : ''}${tierName(t.activeStyle)}`}）`),
    );
  }
  lines.push(`站位码：${encodeBoard(clean)}`);
  return lines.join('\n');
}

export function tierName(style) {
  // CommunityDragon 的 TFT trait style：1=铜、3=银、5=金、6=棱彩、4=独特
  return { 1: '铜', 3: '银', 5: '金', 6: '棱彩', 4: '独特' }[Number(style)] || '';
}

/* ------------------------------- 本机保存 ------------------------------- */

function storageGet() {
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    /* 隐私模式等 */
  }
  return null;
}

function readRawStore() {
  const storage = storageGet();
  let raw = memoryStore.value;
  if (storage) {
    try {
      raw = storage.getItem(PLANNER_STORAGE_KEY);
    } catch {
      raw = memoryStore.value;
    }
  }
  if (!raw) return { version: 1, draft: null, boards: [], sourceKey: null };
  try {
    const parsed = JSON.parse(raw);
    return {
      version: 1,
      draft: parsed?.draft && typeof parsed.draft === 'object' ? parsed.draft : null,
      boards: Array.isArray(parsed?.boards) ? parsed.boards.filter((b) => b && typeof b === 'object').slice(0, 20) : [],
      sourceKey: typeof parsed?.sourceKey === 'string' ? parsed.sourceKey.slice(0, 520) : null,
    };
  } catch {
    return { version: 1, draft: null, boards: [], sourceKey: null };
  }
}

function writeRawStore(store) {
  const clean = {
    version: 1,
    draft: store.draft || null,
    boards: Array.isArray(store.boards) ? store.boards.slice(0, 20) : [],
    sourceKey: typeof store.sourceKey === 'string' ? store.sourceKey.slice(0, 520) : null,
  };
  memoryStore.value = JSON.stringify(clean);
  const storage = storageGet();
  if (!storage) return clean;
  try {
    storage.setItem(PLANNER_STORAGE_KEY, memoryStore.value);
  } catch {
    /* 存储满 / 被禁用时仍保留内存态，不阻塞编辑 */
  }
  return clean;
}

/** 读取原始存储；UI 会再用当前 catalog 做 sanitize，避免赛季切换后的失效 id。 */
export function loadPlannerStore() {
  return readRawStore();
}

/** 保存草稿；sourceKey 记录“这份草稿来自哪个 URL 入口”，传入时更新，不传时保留。 */
export function savePlannerDraft(board, sourceKey = undefined) {
  const store = readRawStore();
  store.draft = cloneBoard(board);
  if (sourceKey !== undefined) store.sourceKey = sourceKey ? String(sourceKey).slice(0, 250) : null;
  const saved = writeRawStore(store);
  return saved.draft;
}

export function savedPlannerBoards() {
  return readRawStore().boards.map((b) => cloneBoard(b));
}

/** 保存/更新一套阵容板，最多保留 20 套；返回带 id 的副本。 */
export function saveBoardToStore(board) {
  const store = readRawStore();
  const clean = cloneBoard(board);
  if (!clean.id) clean.id = `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  clean.updatedAt = Date.now();
  const index = store.boards.findIndex((b) => b.id === clean.id);
  if (index >= 0) store.boards.splice(index, 1);
  store.boards.unshift(clean);
  store.boards = store.boards.slice(0, 20);
  store.draft = cloneBoard(clean);
  writeRawStore(store);
  return cloneBoard(clean);
}

export function deleteBoardFromStore(id) {
  const store = readRawStore();
  store.boards = store.boards.filter((b) => b.id !== id);
  writeRawStore(store);
  return store.boards.map((b) => cloneBoard(b));
}

/** 测试用：不触碰真实浏览器 localStorage 时重置内存存储。 */
export function __resetMemoryPlannerStore() {
  memoryStore.value = null;
}
