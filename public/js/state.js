/** 纯本地应用状态：没有账号系统，收藏 / 对比 / 偏好都保存在这台手机上。 */
import { readLocal, writeLocal, removeLocal } from './util.js';

const PREFIX = 'yishi:v1:';
const KEYS = {
  prefs: `${PREFIX}prefs`,
  favorites: `${PREFIX}favorites`,
  compare: `${PREFIX}compare`,
  catalog: `${PREFIX}catalog`,
  metaCache: `${PREFIX}meta-cache`,
};

const DEFAULT_PREFS = {
  days: 3,
  rank: 'platinum',
  autoRefresh: true,
  haptics: true,
  heroSort: 'score',
  updateStartupPrompt: true,
};

function cleanPrefs(raw) {
  const p = raw && typeof raw === 'object' ? raw : {};
  return {
    days: [1, 3, 7].includes(Number(p.days)) ? Number(p.days) : DEFAULT_PREFS.days,
    rank: ['all', 'platinum', 'diamond', 'master'].includes(p.rank) ? p.rank : DEFAULT_PREFS.rank,
    autoRefresh: p.autoRefresh !== false,
    haptics: p.haptics !== false,
    heroSort: ['score', 'win', 'top4', 'pick', 'avg', 'rising'].includes(p.heroSort) ? p.heroSort : 'score',
    updateStartupPrompt: p.updateStartupPrompt !== false,
  };
}

function loadFavorites() {
  const raw = readLocal(KEYS.favorites, null);
  return {
    units: Array.isArray(raw?.units) ? [...new Set(raw.units.filter((x) => typeof x === 'string'))] : [],
    comps: Array.isArray(raw?.comps) ? [...new Set(raw.comps.filter((x) => typeof x === 'string'))] : [],
  };
}

function loadCompare() {
  const raw = readLocal(KEYS.compare, []);
  return Array.isArray(raw) ? [...new Set(raw.filter((x) => typeof x === 'string'))].slice(0, 3) : [];
}

export const state = {
  catalog: null,
  championById: new Map(),
  itemById: new Map(),
  traitById: new Map(),
  traitByName: new Map(),
  championsByTrait: new Map(),
  filters: null,
  status: null,
  defaults: { days: 3, rank: 'platinum' },
  filter: { days: 3, rank: 'platinum' },
  snapshot: null,
  metaByKey: new Map(),
  metaAccess: new Map(),
  metaLoading: false,
  metaError: null,
  route: { name: 'home', path: '/home', params: {}, key: 'home' },
  favorites: loadFavorites(),
  compare: loadCompare(),
  prefs: cleanPrefs(readLocal(KEYS.prefs, {})),
  online: typeof navigator === 'undefined' ? true : navigator.onLine !== false,
  sseConnected: false,
  installPrompt: null,
  pendingUpdate: false,
  swReady: false,
  standalone: false,
  catalogSource: 'network',
  ui: {
    heroQuery: '',
    heroCost: 0,
    heroSort: 'score',
    heroLimit: 15,
    compQuery: '',
    compSort: 'score',
    compLimit: 10,
    itemTab: 'items',
    itemQuery: '',
    itemCategory: 'completed',
    itemSort: 'score',
    itemLimit: 12,
    traitQuery: '',
    traitKind: 'regular',
    traitSort: 'score',
    traitLimit: 12,
    meFavTab: 'units',
    comparePickerQuery: '',
    lastListRefresh: 0,
  },
};

state.filter = { days: state.prefs.days, rank: state.prefs.rank };
state.ui.heroSort = state.prefs.heroSort;

export function savePrefs(patch = {}) {
  state.prefs = cleanPrefs({ ...state.prefs, ...patch });
  if (patch.days != null) state.filter.days = state.prefs.days;
  if (patch.rank != null) state.filter.rank = state.prefs.rank;
  writeLocal(KEYS.prefs, state.prefs);
  return state.prefs;
}

export function filterKey(days = state.filter.days, rank = state.filter.rank) {
  return `${days}-${rank}`;
}

export function hydrateCatalog(catalog) {
  state.catalog = catalog;
  state.championById = new Map();
  state.itemById = new Map();
  state.traitById = new Map();
  state.traitByName = new Map();
  state.championsByTrait = new Map();
  for (const c of catalog.champions || []) {
    state.championById.set(c.id, c);
    for (const t of c.traitIds || []) {
      if (!state.championsByTrait.has(t)) state.championsByTrait.set(t, []);
      state.championsByTrait.get(t).push(c.id);
    }
  }
  for (const it of catalog.items || []) state.itemById.set(it.id, it);
  for (const t of catalog.traits || []) {
    state.traitById.set(t.id, t);
    state.traitByName.set(t.name, t);
  }
  // 清理已经不存在的收藏 / 对比
  state.favorites.units = state.favorites.units.filter((id) => state.championById.has(id));
  state.favorites.comps = state.favorites.comps.filter((id) => typeof id === 'string');
  state.compare = state.compare.filter((id) => state.championById.has(id));
  persistFavorites();
  persistCompare();
}

export function loadCachedCatalog() {
  const cached = readLocal(KEYS.catalog, null);
  return cached && Array.isArray(cached.champions) ? cached : null;
}

export function saveCachedCatalog(catalog) {
  writeLocal(KEYS.catalog, catalog);
}

function persistFavorites() {
  writeLocal(KEYS.favorites, state.favorites);
}

function persistCompare() {
  writeLocal(KEYS.compare, state.compare);
}

export function isFavorite(type, id) {
  return Boolean(state.favorites[type]?.includes(id));
}

export function toggleFavorite(type, id) {
  if (!Array.isArray(state.favorites[type])) return false;
  const list = state.favorites[type];
  const i = list.indexOf(id);
  let active;
  if (i >= 0) {
    list.splice(i, 1);
    active = false;
  } else {
    list.unshift(id);
    active = true;
  }
  persistFavorites();
  return active;
}

export function toggleCompare(id) {
  if (!state.championById.has(id)) return { added: false, reason: 'missing' };
  const i = state.compare.indexOf(id);
  if (i >= 0) {
    state.compare.splice(i, 1);
    persistCompare();
    return { added: false, removed: true, count: state.compare.length };
  }
  if (state.compare.length >= 3) return { added: false, reason: 'full', count: state.compare.length };
  state.compare.push(id);
  persistCompare();
  return { added: true, count: state.compare.length };
}

export function removeCompare(id) {
  state.compare = state.compare.filter((x) => x !== id);
  persistCompare();
}

export function clearCompare() {
  state.compare = [];
  persistCompare();
}

function trimMetaCache() {
  const entries = [...state.metaByKey.entries()];
  entries.sort((a, b) => (state.metaAccess.get(b[0]) || 0) - (state.metaAccess.get(a[0]) || 0));
  for (const [key] of entries.slice(3)) {
    state.metaByKey.delete(key);
    state.metaAccess.delete(key);
  }
  return Object.fromEntries(entries.slice(0, 3));
}

export function loadCachedMeta() {
  const cached = readLocal(KEYS.metaCache, null);
  if (!cached || typeof cached !== 'object') return;
  const now = Date.now();
  for (const [key, snapshot] of Object.entries(cached)) {
    if (snapshot && Array.isArray(snapshot.units) && snapshot.filter?.key === key) {
      state.metaByKey.set(key, { ...snapshot, stale: Boolean(snapshot.stale), offlineCache: true });
      state.metaAccess.set(key, now - 1);
    }
  }
}

export function rememberMeta(key) {
  state.metaAccess.set(key, Date.now());
}

export function getCachedMeta(key) {
  const snap = state.metaByKey.get(key) || null;
  if (snap) rememberMeta(key);
  return snap;
}

export function storeSnapshot(snapshot, { persist = true } = {}) {
  if (!snapshot?.filter?.key) return;
  const key = snapshot.filter.key;
  state.metaByKey.set(key, snapshot);
  state.metaAccess.set(key, Date.now());
  if (persist) {
    const trimmed = trimMetaCache();
    writeLocal(KEYS.metaCache, trimmed);
  }
}

export function clearAllLocalData() {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith('yishi:') || key.startsWith('tft-live')) localStorage.removeItem(key);
    }
  } catch {
    /* noop */
  }
  state.favorites = { units: [], comps: [] };
  state.compare = [];
  state.metaByKey.clear();
  state.metaAccess.clear();
  state.prefs = cleanPrefs({});
  state.filter = { days: state.prefs.days, rank: state.prefs.rank };
  state.ui.heroSort = state.prefs.heroSort;
}

export function resetUiFilters() {
  state.ui.heroQuery = '';
  state.ui.heroCost = 0;
  state.ui.heroSort = state.prefs.heroSort;
  state.ui.heroLimit = 15;
  state.ui.compQuery = '';
  state.ui.compSort = 'score';
  state.ui.compLimit = 10;
  state.ui.itemQuery = '';
  state.ui.itemCategory = 'completed';
  state.ui.itemSort = 'score';
  state.ui.itemLimit = 12;
  state.ui.traitQuery = '';
  state.ui.traitKind = 'regular';
  state.ui.traitSort = 'score';
  state.ui.traitLimit = 12;
}

export function currentFilterLabel() {
  const s = state.snapshot;
  if (s?.filter && s.filter.days === state.filter.days && s.filter.rank === state.filter.rank) {
    return { days: s.filter.daysLabel, rank: s.filter.rankLabel, text: `${s.filter.rankLabel} · ${s.filter.daysLabel}` };
  }
  const d = state.filters?.days?.find((x) => x.id === state.filter.days);
  const r = state.filters?.ranks?.find((x) => x.id === state.filter.rank);
  return { days: d?.label || `近 ${state.filter.days} 天`, rank: r?.label || state.filter.rank, text: `${r?.label || state.filter.rank} · ${d?.label || `近 ${state.filter.days} 天`}` };
}

export function getRouteMeta() {
  const idToName = { '': 'home', home: 'home', heroes: 'heroes', comps: 'comps', items: 'items', me: 'me', compare: 'compare', planner: 'planner' };
  const parts = state.route.path.split('/').filter(Boolean);
  const first = parts[0] || '';
  let name = idToName[first] || 'home';
  let params = {};
  let key = name;
  if (first === 'hero' && parts[1]) {
    name = 'hero';
    params = { id: decodeURIComponent(parts[1]) };
    key = `hero:${params.id}`;
  } else if (first === 'comp' && parts[1]) {
    name = 'comp';
    params = { id: decodeURIComponent(parts[1]) };
    key = `comp:${params.id}`;
  } else if (first === 'planner' && parts[1] === 'comp' && parts[2]) {
    name = 'planner';
    params = { compId: decodeURIComponent(parts[2]) };
    key = `planner:comp:${params.compId}`;
  } else if (first === 'planner' && parts[1] === 'code' && parts[2]) {
    name = 'planner';
    params = { code: decodeURIComponent(parts.slice(2).join('/')) };
    key = `planner:code:${params.code.slice(0, 64)}`;
  } else if (!idToName[first]) {
    name = 'home';
    key = 'home';
  }
  return { name, params, key };
}
