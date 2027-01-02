/**
 * 弈势 Android 安装版数据适配层。
 *
 * 与 Web 版的差别：没有常驻的 Node 服务端，所有静态目录与 12 个范围的种子快照都打包在 APK 里；
 * 实时数据由 WebView 中的 JS 直接请求 MetaTFT，经 Android 原生拦截器（见 MainActivity.java）转发并补 CORS 头，
 * 然后复用与 Web 服务端完全相同的 normalize.mjs 进行口径一致的计算。结果缓存在 localStorage，离线时回退到最近快照/种子。
 */
import {
  normalizeSnapshot,
  normalizeUnitDetail,
  buildIndexes,
} from '../../server/normalize.mjs';
import {
  SERVER,
  DAYS_OPTIONS,
  RANK_OPTIONS,
  UPSTREAM,
  filterKey,
  getDaysOption,
  getRankOption,
} from '../../server/config.mjs';

if (typeof window !== 'undefined') window.__YISHI_LOCAL_MODE__ = true;

const TTL_MS = SERVER.refreshTtlMs;
const FORCE_THROTTLE_MS = SERVER.forceThrottleMs;
const CACHE_INDEX_KEY = 'yishi:apk:cache-index';
const SNAPSHOT_PREFIX = 'yishi:apk:snapshot:';
const MAX_CACHED_SNAPSHOTS = 2;
const UPSTREAM_TIMEOUT_MS = 15000;

export class LocalApiError extends Error {
  constructor(message, detail = '') {
    super(message);
    this.name = 'LocalApiError';
    this.detail = detail;
  }
}

let catalogCache = null;
let indexesCache = null;
let catalogPromise = null;
const records = new Map();
const inflight = new Map();
const timers = new Map();
const detailCache = new Map();
const detailInflight = new Map();
let lastSuccessAt = null;
let lastFailureAt = null;
let lastFailure = null;

/* ------------------------------ 基础工具 ------------------------------ */

function readLocal(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function removeLocal(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    /* noop */
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithTimeout(url, { timeoutMs = UPSTREAM_TIMEOUT_MS, headers = null } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { method: 'GET', cache: 'no-store', signal: controller.signal, headers: headers || undefined });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchAssetJson(pathname) {
  const res = await fetch(pathname, { cache: 'no-store' });
  if (!res.ok) throw new LocalApiError(`本地资源不可用（${res.status}）`, pathname);
  return res.json();
}

async function getCatalog() {
  if (catalogCache) return catalogCache;
  if (!catalogPromise) {
    catalogPromise = fetchAssetJson('/apk-data/catalog.json')
      .then((cat) => {
        catalogCache = cat;
        indexesCache = buildIndexes(cat);
        return cat;
      })
      .finally(() => {
        catalogPromise = null;
      });
  }
  return catalogPromise;
}

function assertValidFilter(days, rank) {
  if (!getDaysOption(Number(days)) || !getRankOption(rank)) {
    throw new LocalApiError('筛选参数无效：days 只能为 1 / 3 / 7，rank 只能为 all / platinum / diamond / master');
  }
}

/* ------------------------------ 上游直连 ------------------------------ */

function statQuery(days, rank) {
  const r = getRankOption(rank);
  const params = new URLSearchParams({
    queue: UPSTREAM.queue,
    patch: UPSTREAM.patch,
    days: String(days),
    rank: r.tiers.join(','),
    permit_filter_adjustment: 'true',
  });
  return params.toString();
}

async function fetchUpstreamJson(url) {
  let lastError;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetchWithTimeout(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text.replace(/^\uFEFF/, ''));
      } catch {
        throw new Error('上游返回了非 JSON 内容');
      }
      if (data?.error) throw new Error(String(data.error));
      return data;
    } catch (err) {
      lastError = err;
      if (attempt === 0) await sleep(400);
    }
  }
  throw new LocalApiError(`实时数据源请求失败：${lastError?.message || '网络异常'}`, String(lastError));
}

async function upstreamGet(pathname) {
  let lastError;
  for (const host of UPSTREAM.hosts) {
    try {
      return await fetchUpstreamJson(host + pathname);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new LocalApiError('没有可用的实时数据源主机');
}

/**
 * 与 server/upstream.mjs 的 fetchMetaRaw 等价：先取阵容定义 cluster_id，再取同聚类统计。
 * 不发送自定义 User-Agent/Origin/Referer（浏览器禁止），这些头由 Android 原生拦截器添加。
 */
async function fetchMetaRaw(days, rank) {
  const base = statQuery(days, rank);
  // 随机/固定首选主机；upstreamGet 只对非 units 窗口做主机回退，units 三个窗口也走 upstreamGet 保持简单
  const [units, traits, items, compsData] = await Promise.all([
    upstreamGet(`/tft-stat-api/units?${base}`),
    upstreamGet(`/tft-stat-api/traits?${base}`),
    upstreamGet(`/tft-stat-api/items_matches?${base}`),
    upstreamGet(`/tft-comps-api/comps_data?${base}`),
  ]);
  const clusterId = compsData?.results?.data?.cluster_id ?? null;
  const compsPath = `/tft-comps-api/comps_stats?${base}${clusterId != null && clusterId !== '' ? `&cluster_id=${encodeURIComponent(String(clusterId))}` : ''}`;
  const [compsStats, windowResults, patchRes, unitItemsRes] = await Promise.all([
    upstreamGet(compsPath),
    Promise.all([1, 3, 7].map((d) => (Number(d) === Number(days) ? Promise.resolve(units) : upstreamGet(`/tft-stat-api/units?${statQuery(d, rank)}`).catch(() => null)))),
    upstreamGet('/tft-stat-api/patch').catch(() => null),
    upstreamGet('/tft-comps-api/unit_items_processed').catch(() => null),
  ]);
  const unitWindows = { 1: windowResults[0] || null, 3: windowResults[1] || null, 7: windowResults[2] || null };
  if (!unitWindows[1] || !unitWindows[3] || !unitWindows[7]) unitWindows[Number(days)] = units;
  return {
    days: Number(days),
    rank,
    fetchedAt: Date.now(),
    units,
    traits,
    items,
    compsStats,
    compsData,
    unitWindows,
    patch: patchRes,
    unitItems: unitItemsRes,
    warnings: [],
  };
}

/* ------------------------------ 快照存储 ------------------------------ */

function makeRecord(snapshot, fetchedAt, source, lastAttemptAt = 0) {
  const key = snapshot.filter.key;
  return {
    key,
    snapshot,
    fetchedAt: Number(fetchedAt) || 0,
    source,
    lastAttemptAt,
    lastError: null,
  };
}

function publicSnapshot(record, extra = {}) {
  const t = Date.now();
  const age = Math.max(0, t - (record.fetchedAt || 0));
  const stale = Object.prototype.hasOwnProperty.call(extra, 'stale') ? Boolean(extra.stale) : Boolean(record.lastError) || age >= TTL_MS;
  return {
    ...record.snapshot,
    fetchedAt: record.fetchedAt,
    stale,
    refreshing: inflight.has(record.key),
    lastError: record.lastError || null,
    ageMs: age,
    servedAt: t,
    ...extra,
  };
}

function persistSnapshot(key, record) {
  try {
    let index = readLocal(CACHE_INDEX_KEY, []);
    if (!Array.isArray(index)) index = [];
    index = index.filter((x) => x && x.key !== key);
    index.unshift({ key, savedAt: Date.now() });
    while (index.length > MAX_CACHED_SNAPSHOTS) {
      const dropped = index.pop();
      if (dropped?.key) removeLocal(SNAPSHOT_PREFIX + dropped.key);
    }
    writeLocal(SNAPSHOT_PREFIX + key, { savedAt: Date.now(), fetchedAt: record.fetchedAt, snapshot: record.snapshot });
    writeLocal(CACHE_INDEX_KEY, index);
  } catch {
    /* 配额不足时忽略，内存仍有效 */
  }
}

function loadCachedRecord(key) {
  const cached = readLocal(SNAPSHOT_PREFIX + key, null);
  if (cached?.snapshot && cached.snapshot.filter?.key === key && Array.isArray(cached.snapshot.units)) {
    return makeRecord(cached.snapshot, Number(cached.fetchedAt) || Number(cached.snapshot.fetchedAt) || 0, 'cache');
  }
  return null;
}

async function loadRecord(key) {
  if (records.has(key)) return records.get(key);
  const cached = loadCachedRecord(key);
  if (cached) {
    records.set(key, cached);
    return cached;
  }
  try {
    const seed = await fetchAssetJson(`/apk-data/snapshots/${key}.json`);
    if (seed?.filter?.key === key && Array.isArray(seed.units)) {
      const rec = makeRecord(seed, Number(seed.fetchedAt) || 0, 'seed');
      records.set(key, rec);
      return rec;
    }
  } catch {
    /* 没有该范围的种子：需要第一次在线抓取 */
  }
  return null;
}

function dispatchLocalUpdate(key) {
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new CustomEvent('yishi-local-updated', { detail: { key } }));
  }
}

function scheduleRefresh(key, days, rank, delayMs) {
  if (typeof window === 'undefined') return;
  if (timers.has(key)) clearTimeout(timers.get(key));
  const timer = setTimeout(() => {
    timers.delete(key);
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    refreshKey(days, rank, 'background').catch(() => {});
  }, Math.max(1000, Math.round(delayMs)));
  timers.set(key, timer);
}

function refreshKey(days, rank, reason = 'background') {
  const key = filterKey(Number(days), rank);
  if (inflight.has(key)) return inflight.get(key);
  const previous = records.get(key) || null;
  const promise = (async () => {
    try {
      const [raw, catalog] = await Promise.all([fetchMetaRaw(Number(days), rank), getCatalog()]);
      const upstreamSet = raw.units?.tft_set || raw.units?.tftSet;
      if (upstreamSet && catalog.setCode && upstreamSet !== catalog.setCode) {
        throw new LocalApiError(`上游赛季已从 ${catalog.setCode} 变为 ${upstreamSet}，请更新 APK 的目录数据`);
      }
      const snapshot = normalizeSnapshot(raw, catalog, { days: Number(days), rank, key }, indexesCache);
      if (!snapshot.units.length) throw new LocalApiError('实时数据源没有返回可用的英雄数据');
      if (raw.unitItems == null && previous) {
        snapshot.hotItems = previous.snapshot.hotItems || {};
        snapshot.itemHolders = previous.snapshot.itemHolders || {};
      }
      snapshot.fetchedAt = Number(raw.fetchedAt) || Date.now();
      snapshot.filter.key = key;
      const record = makeRecord(snapshot, snapshot.fetchedAt, 'live', Date.now());
      records.set(key, record);
      lastSuccessAt = Date.now();
      lastFailure = null;
      persistSnapshot(key, record);
      scheduleRefresh(key, Number(days), rank, TTL_MS);
      if (reason === 'background') dispatchLocalUpdate(key);
      return record;
    } catch (err) {
      lastFailureAt = Date.now();
      lastFailure = String(err?.message || err);
      if (previous) previous.lastError = lastFailure;
      // 失败后 60 秒再自动重试；期间用户仍看到旧快照/种子
      scheduleRefresh(key, Number(days), rank, 60000);
      throw err;
    } finally {
      inflight.delete(key);
    }
  })();
  inflight.set(key, promise);
  return promise;
}

/** 模拟服务端 GET /api/meta 的 stale-while-revalidate 行为。 */
async function getMetaLocal(days, rank, { force = false } = {}) {
  assertValidFilter(days, rank);
  const key = filterKey(Number(days), rank);
  let record = await loadRecord(key);
  const online = typeof navigator === 'undefined' ? true : navigator.onLine !== false;

  if (record) {
    const age = Math.max(0, Date.now() - (record.fetchedAt || 0));
    if (!force) {
      if (age < TTL_MS && !record.lastError) {
        // 保持“实时”：到期前自动在后台刷新一次（不阻塞当前展示）
        if (!timers.has(key)) scheduleRefresh(key, Number(days), rank, TTL_MS - age + 200);
        return publicSnapshot(record, { stale: false });
      }
      if (online && !inflight.has(key)) refreshKey(days, rank, 'background').catch(() => {});
      return publicSnapshot(record, { stale: true, refreshing: inflight.has(key) });
    }
    // force
    const lastTouch = Math.max(record.fetchedAt || 0, record.lastAttemptAt || 0);
    if (lastTouch && Date.now() - lastTouch < FORCE_THROTTLE_MS) return publicSnapshot(record, { throttled: true, stale: age >= TTL_MS, refreshing: inflight.has(key) });
    try {
      record = await refreshKey(days, rank, 'manual');
      return publicSnapshot(record, { stale: false, throttled: false });
    } catch (err) {
      record.lastAttemptAt = Date.now();
      return publicSnapshot(record, { stale: true, refreshFailed: true, lastError: String(err?.message || err) });
    }
  }

  if (!online) throw new LocalApiError('当前处于离线状态，而且本机还没有这个范围的缓存');
  record = await refreshKey(days, rank, force ? 'manual' : 'first');
  return publicSnapshot(record, { stale: false });
}

/* ------------------------------ 对外接口（与 public/js/api.js 同名同签名） ------------------------------ */

export async function fetchCatalog() {
  return getCatalog();
}

export async function fetchBootstrap(days, rank) {
  assertValidFilter(days, rank);
  const [catalog, meta] = await Promise.all([getCatalog(), getMetaLocal(days, rank)]);
  return { catalog, status: buildStatus(), meta };
}

export async function fetchStatus() {
  const status = buildStatus();
  // 每次状态校对（页面可见时每分钟）顺带把已过期记录放到后台刷新；完成时会广播 yishi-local-updated
  if (typeof navigator === 'undefined' || navigator.onLine !== false) {
    for (const [key, rec] of records) {
      if (Date.now() - (rec.fetchedAt || 0) >= TTL_MS && !inflight.has(key)) {
        refreshKey(rec.snapshot.filter.days, rec.snapshot.filter.rank, 'background').catch(() => {});
      }
    }
  }
  return status;
}

function buildStatus() {
  const t = Date.now();
  const snapshots = [];
  for (const [key, record] of records) {
    const ageMs = Math.max(0, t - (record.fetchedAt || 0));
    snapshots.push({
      key,
      days: record.snapshot.filter.days,
      rank: record.snapshot.filter.rank,
      updatedAt: record.snapshot.updatedAt,
      fetchedAt: record.fetchedAt,
      ageMs,
      stale: Boolean(record.lastError) || ageMs >= TTL_MS,
      refreshing: inflight.has(key),
      lastError: record.lastError || null,
    });
  }
  return {
    ok: true,
    localMode: true,
    name: '弈势 · Android 安装版',
    appVersion: typeof __YISHI_VERSION__ !== 'undefined' ? __YISHI_VERSION__ : '1.2.7',
    serverTime: t,
    catalog: catalogCache
      ? {
          setNumber: catalogCache.setNumber,
          setCode: catalogCache.setCode,
          setName: catalogCache.setName,
          generatedAt: catalogCache.generatedAt,
          champions: catalogCache.champions.length,
          traits: catalogCache.traits.length,
          items: catalogCache.items.length,
        }
      : null,
    defaults: { days: SERVER.defaultDays, rank: SERVER.defaultRank },
    filters: { days: DAYS_OPTIONS, ranks: RANK_OPTIONS },
    ttlMs: TTL_MS,
    upstream: {
      label: 'MetaTFT 公开聚合数据（手机直连）',
      lastSuccessAt,
      lastFailureAt,
      lastFailure,
      refreshingKeys: [...inflight.keys()],
    },
    snapshots,
  };
}

export async function fetchMeta(days, rank) {
  return getMetaLocal(days, rank);
}

export async function refreshMeta(days, rank) {
  assertValidFilter(days, rank);
  const key = filterKey(Number(days), rank);
  let record = await loadRecord(key);
  if (record) {
    const lastTouch = Math.max(record.fetchedAt || 0, record.lastAttemptAt || 0);
    if (lastTouch && Date.now() - lastTouch < FORCE_THROTTLE_MS) {
      return publicSnapshot(record, { throttled: true, stale: Date.now() - record.fetchedAt >= TTL_MS });
    }
    try {
      record = await refreshKey(days, rank, 'manual');
      return publicSnapshot(record, { stale: false, throttled: false });
    } catch (err) {
      record.lastAttemptAt = Date.now();
      return publicSnapshot(record, { stale: true, refreshFailed: true, lastError: String(err?.message || err) });
    }
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new LocalApiError('当前处于离线状态，无法刷新');
  record = await refreshKey(days, rank, 'manual');
  return publicSnapshot(record, { stale: false, throttled: false });
}

export async function fetchUnitDetail(days, rank, unit) {
  assertValidFilter(days, rank);
  const catalog = await getCatalog();
  if (!catalog.champions.some((c) => c.id === unit)) throw new LocalApiError('未找到这位英雄');
  const key = `${days}-${rank}-${unit}`;
  const cached = detailCache.get(key) || null;
  if (cached && Date.now() - cached.cachedAt < TTL_MS) return { ...cached.data, stale: false };
  if (detailInflight.has(key)) return detailInflight.get(key);
  const promise = (async () => {
    try {
      const r = getRankOption(rank);
      const base = statQuery(days, rank);
      const trendsQuery = new URLSearchParams({
        unit,
        time: 'daily',
        queue: UPSTREAM.queue,
        rank: r.tiers.join(','),
        permit_filter_adjustment: 'true',
      }).toString();
      const [itemsRaw, trendsRaw] = await Promise.all([
        upstreamGet(`/tft-stat-api/unit_detail_items?${base}&unit=${encodeURIComponent(unit)}&num_items=3&artifact_count=0`),
        upstreamGet(`/tft-stat-api/unit_trends?${trendsQuery}`),
      ]);
      const data = normalizeUnitDetail({ items: itemsRaw, trends: trendsRaw, fetchedAt: Date.now() }, unit, catalog, { days: Number(days), rank }, indexesCache);
      data.fetchedAt = Date.now();
      detailCache.set(key, { data, cachedAt: Date.now() });
      if (detailCache.size > 80) detailCache.delete(detailCache.keys().next().value);
      return data;
    } catch (err) {
      if (cached) return { ...cached.data, stale: true, error: String(err?.message || err) };
      throw new LocalApiError(`单英雄增强数据暂时不可用：${err?.message || err}`);
    } finally {
      detailInflight.delete(key);
    }
  })();
  detailInflight.set(key, promise);
  return promise;
}

export async function fetchHistory(days, rank, unit) {
  return { unit, filter: { days: Number(days), rank }, points: [], note: 'Android 安装版使用单英雄实时走势接口，既有日走势见英雄详情。' };
}

export async function fetchNetwork() {
  return {
    localMode: true,
    lanUrls: [],
    currentUrl: '',
    currentHost: 'appassets.androidplatform.net',
    isLocalhost: false,
    currentQrSvg: null,
    publicUrl: null,
  };
}
